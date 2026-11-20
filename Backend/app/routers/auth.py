from __future__ import annotations

import re
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, ConfigDict, Field, field_validator
from pwdlib import exceptions as pwd_exceptions
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import (
    AuthenticatedOwner,
    AuthenticatedUser,
    clear_session_cookie,
    create_session,
    get_authenticated_owner,
    get_authenticated_user,
    password_hash,
    require_trusted_origin,
    revoke_user_sessions,
    set_session_cookie,
    token_digest,
    utc_now,
)
from app.core.rate_limit import (
    account_key,
    check_login_allowed,
    clear_account_failures,
    record_login_failure,
    source_key,
    registration_account_key,
    registration_source_key,
)
from app.db.models import (
    BoardlySession,
    Owner,
    OwnerInvitation,
    Subscription,
    SubscriptionPlan,
    User,
)
from app.db.session import get_db


router = APIRouter(prefix="/api/v1/auth", tags=["authentication"])
dummy_password_hash = password_hash.hash("Boardly invalid-account timing placeholder")
Email = Annotated[str, Field(min_length=3, max_length=320)]
Password = Annotated[str, Field(min_length=12, max_length=128)]


class Credentials(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: Email
    password: Password

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        normalized = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", normalized):
            raise ValueError("Enter a valid email address.")
        return normalized


class RegistrationCredentials(Credentials):
    invitation_token: Annotated[
        str, Field(min_length=20, max_length=128, pattern=r"^[A-Za-z0-9_-]+$")
    ]


class RenterRegistrationCredentials(Credentials):
    pass


class PasswordChange(BaseModel):
    current_password: Annotated[str, Field(min_length=1, max_length=128)]
    new_password: Password


class SessionResponse(BaseModel):
    email: str
    csrf_token: str
    platform_role: str
    verification_status: str
    is_verified: bool


def _safe_credential_failure() -> HTTPException:
    return HTTPException(status_code=401, detail="Email or password is incorrect.")


def _session_response(db: Session, user: User, response: Response) -> SessionResponse:
    session_record, raw_session, raw_csrf = create_session(db, user)
    set_session_cookie(response, raw_session)
    owner = db.scalar(select(Owner).where(Owner.user_id == user.id))
    return SessionResponse(
        email=user.email,
        csrf_token=raw_csrf,
        platform_role=user.platform_role,
        verification_status=owner.verification_status if owner else ("renter" if user.platform_role == "renter" else "staff"),
        is_verified=owner is not None and owner.verification_status == "verified",
    )


@router.post("/register", status_code=201, response_model=SessionResponse)
def register(
    credentials: RegistrationCredentials,
    response: Response,
    request: Request,
    db: Session = Depends(get_db),
) -> SessionResponse:
    request.state.event_category = "registration"
    require_trusted_origin(request)
    account_digest = registration_account_key(credentials.email)
    source = request.client.host if request.client is not None else "unknown"
    source_digest = registration_source_key(source)
    now = utc_now()
    try:
        check_login_allowed(db, account_digest, source_digest, now, registration=True)
        # Count every syntactically valid attempt, successful or not, independently
        # from the login limiter. The counter commits before invitation redemption.
        record_login_failure(
            db, account_digest, source_digest, now, registration=True
        )
        db.commit()
    except HTTPException:
        db.rollback()
        raise

    invitation = db.scalar(
        select(OwnerInvitation)
        .where(OwnerInvitation.token_hash == token_digest(credentials.invitation_token))
        .with_for_update()
    )
    if (
        invitation is None
        or invitation.email != credentials.email
        or invitation.expires_at <= now
        or invitation.revoked_at is not None
        or invitation.consumed_at is not None
    ):
        db.rollback()
        request.state.outcome = "failure"
        raise HTTPException(status_code=400, detail="Invitation is invalid or unavailable.")

    user = User(email=credentials.email, password_hash=password_hash.hash(credentials.password))
    db.add(user)
    try:
        db.flush()
        owner = Owner(user_id=user.id)
        db.add(owner)
        db.flush()
        free_plan = db.scalar(
            select(SubscriptionPlan).where(
                SubscriptionPlan.code == "free",
                SubscriptionPlan.is_active.is_(True),
            )
        )
        if free_plan is None:
            db.rollback()
            raise HTTPException(status_code=503, detail="Owner plans are unavailable.")
        db.add(Subscription(owner_id=owner.id, plan_id=free_plan.id, status="active"))
        invitation.consumed_at = now
        invitation.consumed_by_user_id = user.id
        result = _session_response(db, user, response)
        db.commit()
    except IntegrityError:
        db.rollback()
        request.state.outcome = "failure"
        raise HTTPException(
            status_code=409,
            detail="Unable to create an account with these details. Try logging in.",
        ) from None
    request.state.outcome = "success"
    return result


@router.post("/renter/register", status_code=201, response_model=SessionResponse)
def register_renter(
    credentials: RenterRegistrationCredentials,
    response: Response,
    request: Request,
    db: Session = Depends(get_db),
) -> SessionResponse:
    request.state.event_category = "renter_registration"
    require_trusted_origin(request)
    account_digest = registration_account_key(credentials.email)
    source = request.client.host if request.client is not None else "unknown"
    source_digest = registration_source_key(source)
    now = utc_now()
    try:
        check_login_allowed(db, account_digest, source_digest, now, registration=True)
        record_login_failure(db, account_digest, source_digest, now, registration=True)
        db.commit()
    except HTTPException:
        db.rollback()
        raise

    user = User(
        email=credentials.email,
        password_hash=password_hash.hash(credentials.password),
        platform_role="renter",
    )
    db.add(user)
    try:
        db.flush()
        result = _session_response(db, user, response)
        db.commit()
    except IntegrityError:
        db.rollback()
        request.state.outcome = "failure"
        raise HTTPException(
            status_code=409,
            detail="Unable to create an account with these details. Try logging in.",
        ) from None
    request.state.outcome = "success"
    return result


@router.post("/login", response_model=SessionResponse)
def login(
    credentials: Credentials,
    response: Response,
    request: Request,
    db: Session = Depends(get_db),
) -> SessionResponse:
    request.state.event_category = "login"
    require_trusted_origin(request)
    account_digest = account_key(credentials.email)
    source = request.client.host if request.client is not None else "unknown"
    source_digest = source_key(source)
    now = utc_now()
    check_login_allowed(db, account_digest, source_digest, now)
    user = db.scalar(select(User).where(User.email == credentials.email))
    stored_hash = user.password_hash if user is not None else dummy_password_hash
    try:
        valid = password_hash.verify(credentials.password, stored_hash)
    except (pwd_exceptions.UnknownHashError, ValueError):
        valid = False
    if user is None or user.account_state != "active":
        valid = False
    if not valid:
        record_login_failure(db, account_digest, source_digest, now)
        db.commit()
        request.state.outcome = "failure"
        raise _safe_credential_failure()

    # A new authentication boundary always replaces any prior browser session.
    from app.core.settings import get_settings

    raw_existing = request.cookies.get(get_settings().session_cookie_name)
    if raw_existing:
        old_session = db.scalar(
            select(BoardlySession).where(BoardlySession.token_hash == token_digest(raw_existing))
        )
        if old_session is not None and old_session.revoked_at is None:
            old_session.revoked_at = utc_now()
    result = _session_response(db, user, response)
    clear_account_failures(db, account_digest)
    db.commit()
    request.state.outcome = "success"
    return result


@router.get("/session", response_model=SessionResponse)
def current_session(
    request: Request,
    authenticated: AuthenticatedUser = Depends(get_authenticated_user),
    db: Session = Depends(get_db),
) -> SessionResponse:
    request.state.event_category = "session"
    request.state.outcome = "success"
    # Rotate the CSRF secret on bootstrap; only its digest remains in the database.
    import secrets

    raw_csrf = secrets.token_urlsafe(32)
    authenticated.session.csrf_token_hash = token_digest(raw_csrf)
    db.commit()
    owner = db.scalar(select(Owner).where(Owner.user_id == authenticated.user.id))
    return SessionResponse(
        email=authenticated.user.email,
        csrf_token=raw_csrf,
        platform_role=authenticated.user.platform_role,
        verification_status=owner.verification_status if owner else ("renter" if authenticated.user.platform_role == "renter" else "staff"),
        is_verified=owner is not None and owner.verification_status == "verified",
    )


@router.get("/csrf")
def refresh_csrf(
    request: Request,
    authenticated: AuthenticatedOwner = Depends(get_authenticated_owner),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    request.state.event_category = "csrf_refresh"
    request.state.outcome = "success"
    import secrets

    raw_csrf = secrets.token_urlsafe(32)
    authenticated.session.csrf_token_hash = token_digest(raw_csrf)
    db.commit()
    return {"csrf_token": raw_csrf}


@router.post("/logout", status_code=204)
def logout(
    request: Request,
    response: Response,
    authenticated: AuthenticatedUser = Depends(get_authenticated_user),
    db: Session = Depends(get_db),
) -> Response:
    request.state.event_category = "logout"
    request.state.outcome = "success"
    authenticated.session.revoked_at = utc_now()
    db.commit()
    clear_session_cookie(response)
    response.status_code = 204
    return response


@router.post("/password", status_code=204)
def change_password(
    payload: PasswordChange,
    response: Response,
    request: Request,
    authenticated: AuthenticatedOwner = Depends(get_authenticated_owner),
    db: Session = Depends(get_db),
) -> Response:
    request.state.event_category = "password_change"
    try:
        valid = password_hash.verify(payload.current_password, authenticated.user.password_hash)
    except (pwd_exceptions.UnknownHashError, ValueError):
        valid = False
    if not valid:
        request.state.outcome = "failure"
        raise _safe_credential_failure()
    authenticated.user.password_hash = password_hash.hash(payload.new_password)
    revoke_user_sessions(db, authenticated.user.id)
    db.commit()
    clear_session_cookie(response)
    response.status_code = 204
    request.state.outcome = "success"
    return response
