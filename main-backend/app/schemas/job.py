import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models.enums import ImpactLevel, JobStatus, JobType, PriorityLevel


# ── Comment ───────────────────────────────────────────────────────────────────

class CommentCreate(BaseModel):
    author: str
    message: str


class CommentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    job_id: uuid.UUID
    author: str
    message: str
    created_at: datetime


# ── Attachment ────────────────────────────────────────────────────────────────

class AttachmentCreate(BaseModel):
    name: str
    url: str


class AttachmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    job_id: uuid.UUID
    name: str
    url: str


# ── Job ───────────────────────────────────────────────────────────────────────

class JobCreate(BaseModel):
    title: str
    description: str = ""
    type: JobType
    status: JobStatus = JobStatus.BACKLOG
    priority: PriorityLevel = PriorityLevel.MEDIUM
    impact: ImpactLevel = ImpactLevel.MEDIUM
    author: str
    assigned_to: str | None = None
    image: str | None = None
    links: list[str] = []
    tags: list[str] = []
    project_id: uuid.UUID
    due_date: datetime | None = None
    estimated_hours: float | None = None
    actual_hours: float | None = None


class JobUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    type: JobType | None = None
    status: JobStatus | None = None
    priority: PriorityLevel | None = None
    impact: ImpactLevel | None = None
    assigned_to: str | None = None
    image: str | None = None
    links: list[str] | None = None
    tags: list[str] | None = None
    due_date: datetime | None = None
    estimated_hours: float | None = None
    actual_hours: float | None = None


class JobResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str
    type: JobType
    status: JobStatus
    priority: PriorityLevel
    impact: ImpactLevel
    author: str
    assigned_to: str | None
    image: str | None
    links: list[str]
    tags: list[str]
    project_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    due_date: datetime | None
    estimated_hours: float | None
    actual_hours: float | None
    comments: list[CommentResponse] = []
    attachments: list[AttachmentResponse] = []
