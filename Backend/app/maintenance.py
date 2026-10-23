from __future__ import annotations

import argparse
import logging
from datetime import datetime, timezone

from sqlalchemy import delete, or_

from app.core.rate_limit import cleanup_login_attempts
from app.db.models import BoardlySession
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
        db.commit()
    logger.info(
        "security_record_cleanup",
        extra={
            "event_category": "maintenance",
            "outcome": "success",
            "expired_limit_records": deleted_limits,
            "expired_sessions": deleted_sessions,
        },
    )
    return deleted_limits, deleted_sessions


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Boardly security-record maintenance")
    parser.add_argument("command", choices=["cleanup-security-records"])
    parser.parse_args()
    cleanup_expired_security_records()
