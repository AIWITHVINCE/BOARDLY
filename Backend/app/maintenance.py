from __future__ import annotations

import argparse
import logging
import re
import secrets
from datetime import timedelta
from datetime import datetime, timezone

from sqlalchemy import delete, func, or_
from sqlalchemy import select

from app.core.rate_limit import cleanup_login_attempts
from app.core.security import token_digest, utc_now
from app.db.models import (
    BoardlySession,
    OwnerInvitation,
    PasswordResetToken,
    VerificationCase,
    VerificationDocument,
)
from app.db.session import get_session_factory


logger = logging.getLogger("boardly.maintenance")


def cleanup_expired_security_records() -> tuple[int, int]:
    now = datetime.now(timezone.utc)
    with get_session_factory()() as db:
        deleted_limits = cleanup_login_attempts(db, now)
        deleted_sessions = db.execute(
            delete(BoardlySession).where(
                or_(
                    BoardlySession.idle_expires_at <= now,
                    BoardlySession.absolute_expires_at <= now,
                    BoardlySession.revoked_at.is_not(None),
                )
            )
        ).rowcount or 0
        deleted_reset_tokens = db.execute(
            delete(PasswordResetToken).where(PasswordResetToken.expires_at <= now)
        ).rowcount or 0
        db.commit()
    logger.info(
        "security_record_cleanup",
        extra={
            "event_category": "maintenance",
            "outcome": "success",
            "expired_limit_records": deleted_limits,
            "expired_sessions": deleted_sessions,
            "expired_password_reset_tokens": deleted_reset_tokens,
        },
    )
    return deleted_limits, deleted_sessions


def issue_owner_invitation(email: str) -> str:
    normalized = email.strip().lower()
    if len(normalized) > 320 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", normalized):
        raise ValueError("Provide a valid owner email address.")
    raw_token = secrets.token_urlsafe(32)
    now = utc_now()
    invitation = OwnerInvitation(
        email=normalized,
        token_hash=token_digest(raw_token),
        created_at=now,
        expires_at=now + timedelta(hours=24),
    )
    with get_session_factory()() as db:
        db.add(invitation)
        db.commit()
    # The raw value exists only for this return and one-time CLI display.
    return raw_token


def revoke_owner_invitations(email: str) -> int:
    normalized = email.strip().lower()
    now = utc_now()
    with get_session_factory()() as db:
        rows = db.scalars(
            select(OwnerInvitation).where(
                OwnerInvitation.email == normalized,
                OwnerInvitation.consumed_at.is_(None),
                OwnerInvitation.revoked_at.is_(None),
                OwnerInvitation.expires_at > now,
            ).with_for_update()
        ).all()
        for row in rows:
            row.revoked_at = now
        db.commit()
        return len(rows)


def cleanup_owner_invitations(now: datetime | None = None) -> int:
    current_time = now or utc_now()
    cutoff = current_time - timedelta(days=90)
    with get_session_factory()() as db:
        result = db.execute(
            delete(OwnerInvitation).where(
                func.coalesce(
                    OwnerInvitation.consumed_at,
                    OwnerInvitation.revoked_at,
                    OwnerInvitation.expires_at,
                ) <= cutoff
            )
        )
        db.commit()
        return result.rowcount or 0


def cleanup_expired_verification_documents(now: datetime | None = None) -> int:
    current_time = now or utc_now()
    with get_session_factory()() as db:
        cases = db.scalars(
            select(VerificationCase)
            .where(
                VerificationCase.retention_until.is_not(None),
                VerificationCase.retention_until <= current_time,
            )
            .with_for_update()
        ).all()
        storage_keys = [
            document.storage_key
            for case in cases
            for document in db.scalars(
                select(VerificationDocument).where(VerificationDocument.case_id == case.id)
            ).all()
        ]
        for case in cases:
            db.delete(case)
        db.commit()
    from app.core.verification_storage import delete_document

    for storage_key in storage_keys:
        delete_document(storage_key)
    return len(storage_keys)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Boardly security-record maintenance")
    parser.add_argument(
        "command",
        choices=[
            "cleanup-security-records",
            "issue-owner-invitation",
            "revoke-owner-invitations",
            "cleanup-owner-invitations",
            "cleanup-verification-documents",
        ],
    )
    parser.add_argument("--email")
    args = parser.parse_args()
    if args.command == "cleanup-security-records":
        cleanup_expired_security_records()
    elif args.command == "issue-owner-invitation":
        if not args.email:
            parser.error("--email is required")
        print(issue_owner_invitation(args.email))
    elif args.command == "revoke-owner-invitations":
        if not args.email:
            parser.error("--email is required")
        print(revoke_owner_invitations(args.email))
    else:
        if args.command == "cleanup-owner-invitations":
            print(cleanup_owner_invitations())
        else:
            print(cleanup_expired_verification_documents())
