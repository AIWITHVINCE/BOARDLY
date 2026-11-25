from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import AuthenticatedUser, get_authenticated_user
from app.db.models import (
    AccountClosureRequest,
    Owner,
    StayRequest,
    Subscription,
    SubscriptionPlan,
    VerificationCase,
)
from app.db.session import get_db


router = APIRouter(prefix="/api/v1/account", tags=["account and privacy"])


def _timestamp(value: datetime | None) -> str | None:
    return value.isoformat() if value is not None else None


@router.get("/export")
def export_account_data(
    authenticated: AuthenticatedUser = Depends(get_authenticated_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Export the account holder's own account, profile, and renter request data."""
    user = authenticated.user
    result: dict[str, Any] = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "scope": "Account identity, account timestamps, owner profile metadata, and renter stay requests submitted by this account.",
        "not_included": [
            "Owner-managed tenant records and property or financial records",
            "Uploaded verification document contents",
        ],
        "account": {
            "email": user.email,
            "platform_role": user.platform_role,
            "created_at": _timestamp(user.created_at),
            "updated_at": _timestamp(user.updated_at),
            "account_state": user.account_state,
        },
        "owner_profile": None,
        "verification": None,
        "subscription": None,
        "stay_requests": [],
    }

    owner = db.scalar(select(Owner).where(Owner.user_id == user.id))
    if owner is not None:
        result["owner_profile"] = {
            "phone_number": owner.phone_number,
            "phone_public": owner.phone_public,
            "verification_status": owner.verification_status,
        }
        case = db.scalar(select(VerificationCase).where(VerificationCase.owner_id == owner.id))
        if case is not None:
            result["verification"] = {
                "status": case.status,
                "submitted_at": _timestamp(case.submitted_at),
                "finalized_at": _timestamp(case.finalized_at),
                "retention_until": _timestamp(case.retention_until),
            }
        subscription = db.execute(
            select(Subscription, SubscriptionPlan)
            .join(SubscriptionPlan, SubscriptionPlan.id == Subscription.plan_id)
            .where(Subscription.owner_id == owner.id)
            .order_by(Subscription.started_at.desc())
        ).first()
        if subscription is not None:
            record, plan = subscription
            result["subscription"] = {
                "status": record.status,
                "plan_code": plan.code,
                "started_at": _timestamp(record.started_at),
                "current_period_start": _timestamp(record.current_period_start),
                "current_period_end": _timestamp(record.current_period_end),
            }

    requests = db.scalars(
        select(StayRequest)
        .where(StayRequest.renter_user_id == user.id)
        .order_by(StayRequest.created_at)
    ).all()
    result["stay_requests"] = [
        {
            "property_id": str(item.property_id),
            "room_id": str(item.room_id),
            "renter_name": item.renter_name,
            "renter_phone": item.renter_phone,
            "message": item.message,
            "status": item.status,
            "owner_response": item.owner_response,
            "created_at": _timestamp(item.created_at),
            "updated_at": _timestamp(item.updated_at),
        }
        for item in requests
    ]
    return result


def _closure_payload(record: AccountClosureRequest) -> dict[str, str | None]:
    return {
        "status": record.status,
        "requested_at": record.created_at.isoformat(),
        "reviewed_at": _timestamp(record.reviewed_at),
    }


@router.get("/closure-request")
def get_closure_request(
    authenticated: AuthenticatedUser = Depends(get_authenticated_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    record = db.scalar(
        select(AccountClosureRequest)
        .where(AccountClosureRequest.user_id == authenticated.user.id)
        .order_by(AccountClosureRequest.created_at.desc())
        .limit(1)
    )
    return {"request": _closure_payload(record) if record is not None else None}


@router.post("/closure-request", status_code=201)
def request_account_closure(
    authenticated: AuthenticatedUser = Depends(get_authenticated_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    existing = db.scalar(
        select(AccountClosureRequest).where(
            AccountClosureRequest.user_id == authenticated.user.id,
            AccountClosureRequest.status == "pending",
        )
    )
    if existing is not None:
        return {"request": _closure_payload(existing)}
    record = AccountClosureRequest(user_id=authenticated.user.id)
    db.add(record)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        record = db.scalar(
            select(AccountClosureRequest).where(
                AccountClosureRequest.user_id == authenticated.user.id,
                AccountClosureRequest.status == "pending",
            )
        )
        if record is None:
            raise HTTPException(status_code=409, detail="Could not submit the closure request. Please try again.") from None
        return {"request": _closure_payload(record)}
    db.refresh(record)
    return {"request": _closure_payload(record)}


@router.post("/closure-request/cancel")
def cancel_account_closure_request(
    authenticated: AuthenticatedUser = Depends(get_authenticated_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    record = db.scalar(
        select(AccountClosureRequest)
        .where(
            AccountClosureRequest.user_id == authenticated.user.id,
            AccountClosureRequest.status == "pending",
        )
        .with_for_update()
    )
    if record is None:
        raise HTTPException(status_code=404, detail="No pending account closure request was found.")
    record.status = "withdrawn"
    record.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(record)
    return {"request": _closure_payload(record)}
