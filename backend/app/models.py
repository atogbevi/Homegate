from datetime import datetime, timezone
from sqlalchemy import String, Text, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class Visit(Base):
    __tablename__ = "visits"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    visitor_name: Mapped[str | None] = mapped_column(String(100), nullable=True)

    target_resident: Mapped[str | None] = mapped_column(String(100), nullable=True)

    visit_reason: Mapped[str | None] = mapped_column(Text, nullable=True)

    message: Mapped[str | None] = mapped_column(Text, nullable=True)

    transcript: Mapped[str] = mapped_column(Text, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )