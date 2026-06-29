from __future__ import annotations

import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Enum as SAEnum, Float, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import ARRAY, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.models.base import Base
from app.models.enums import ImpactLevel, JobStatus, JobType, PriorityLevel

if TYPE_CHECKING:
    from app.models.project import Project


class Job(Base):
    __tablename__ = "jobs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")

    type: Mapped[JobType] = mapped_column(
        SAEnum(JobType, name="job_type_enum", create_type=True), nullable=False
    )
    status: Mapped[JobStatus] = mapped_column(
        SAEnum(JobStatus, name="job_status_enum", create_type=True),
        nullable=False,
        default=JobStatus.BACKLOG,
    )
    priority: Mapped[PriorityLevel] = mapped_column(
        SAEnum(PriorityLevel, name="priority_level_enum", create_type=True),
        nullable=False,
        default=PriorityLevel.MEDIUM,
    )
    impact: Mapped[ImpactLevel] = mapped_column(
        SAEnum(ImpactLevel, name="impact_level_enum", create_type=True),
        nullable=False,
        default=ImpactLevel.MEDIUM,
    )

    # User IDs from the auth-backend (no cross-DB FK constraint)
    author: Mapped[str] = mapped_column(String(255), nullable=False)
    assigned_to: Mapped[str | None] = mapped_column(String(255), nullable=True)

    image: Mapped[str | None] = mapped_column(String(500), nullable=True)

    links: Mapped[list] = mapped_column(
        ARRAY(Text), nullable=False, default=list, server_default="{}"
    )
    tags: Mapped[list] = mapped_column(
        ARRAY(Text), nullable=False, default=list, server_default="{}"
    )

    project_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
    due_date: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    estimated_hours: Mapped[float | None] = mapped_column(Float, nullable=True)
    actual_hours: Mapped[float | None] = mapped_column(Float, nullable=True)

    project: Mapped[Project] = relationship("Project", back_populates="jobs")
    comments: Mapped[list[Comment]] = relationship(
        "Comment",
        back_populates="job",
        cascade="all, delete-orphan",
        order_by="Comment.created_at",
    )
    attachments: Mapped[list[Attachment]] = relationship(
        "Attachment",
        back_populates="job",
        cascade="all, delete-orphan",
    )


class Comment(Base):
    __tablename__ = "job_comments"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    job_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("jobs.id", ondelete="CASCADE"),
        nullable=False,
    )
    # Can be a user ID or display name resolved by the caller
    author: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    job: Mapped[Job] = relationship("Job", back_populates="comments")


class Attachment(Base):
    __tablename__ = "job_attachments"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    job_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("jobs.id", ondelete="CASCADE"),
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    url: Mapped[str] = mapped_column(String(1000), nullable=False)

    job: Mapped[Job] = relationship("Job", back_populates="attachments")
