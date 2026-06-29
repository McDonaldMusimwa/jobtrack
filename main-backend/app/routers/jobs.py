import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db import get_db
from app.models.job import Attachment, Comment, Job
from app.schemas.job import (
    AttachmentCreate,
    AttachmentResponse,
    CommentCreate,
    CommentResponse,
    JobCreate,
    JobResponse,
    JobUpdate,
)

router = APIRouter(prefix="/jobs", tags=["jobs"])


def _job_query_full():
    """Eagerly loads comments and attachments — use for single-job fetches."""
    return select(Job).options(
        selectinload(Job.comments),
        selectinload(Job.attachments),
    )


def _job_query_list():
    """Lightweight query — no nested collections — use for list endpoints."""
    return select(Job)


# ── Jobs ──────────────────────────────────────────────────────────────────────

@router.get("/", response_model=list[JobResponse])
async def list_jobs(
    project_id: uuid.UUID | None = None,
    status: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    q = _job_query_list().order_by(Job.created_at.desc())
    if project_id:
        q = q.where(Job.project_id == project_id)
    if status:
        q = q.where(Job.status == status)
    result = await db.execute(q)
    return result.scalars().all()


@router.post("/", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
async def create_job(body: JobCreate, db: AsyncSession = Depends(get_db)):
    job = Job(**body.model_dump())
    db.add(job)
    await db.flush()

    result = await db.execute(_job_query_full().where(Job.id == job.id))
    return result.scalar_one()


@router.get("/{job_id}", response_model=JobResponse)
async def get_job(job_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(_job_query_full().where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.patch("/{job_id}", response_model=JobResponse)
async def update_job(
    job_id: uuid.UUID, body: JobUpdate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(_job_query_full().where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(job, field, value)

    await db.flush()
    result = await db.execute(_job_query_full().where(Job.id == job_id))
    return result.scalar_one()


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_job(job_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    await db.delete(job)


# ── Comments ──────────────────────────────────────────────────────────────────

@router.get("/{job_id}/comments", response_model=list[CommentResponse])
async def list_comments(job_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Comment)
        .where(Comment.job_id == job_id)
        .order_by(Comment.created_at)
    )
    return result.scalars().all()


@router.post(
    "/{job_id}/comments",
    response_model=CommentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_comment(
    job_id: uuid.UUID, body: CommentCreate, db: AsyncSession = Depends(get_db)
):
    job_exists = await db.execute(select(Job.id).where(Job.id == job_id))
    if not job_exists.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Job not found")

    comment = Comment(job_id=job_id, **body.model_dump())
    db.add(comment)
    await db.flush()
    await db.refresh(comment)
    return comment


@router.delete("/{job_id}/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_comment(
    job_id: uuid.UUID, comment_id: uuid.UUID, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Comment).where(Comment.id == comment_id, Comment.job_id == job_id)
    )
    comment = result.scalar_one_or_none()
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    await db.delete(comment)


# ── Attachments ───────────────────────────────────────────────────────────────

@router.get("/{job_id}/attachments", response_model=list[AttachmentResponse])
async def list_attachments(job_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Attachment).where(Attachment.job_id == job_id)
    )
    return result.scalars().all()


@router.post(
    "/{job_id}/attachments",
    response_model=AttachmentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_attachment(
    job_id: uuid.UUID, body: AttachmentCreate, db: AsyncSession = Depends(get_db)
):
    job_exists = await db.execute(select(Job.id).where(Job.id == job_id))
    if not job_exists.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Job not found")

    attachment = Attachment(job_id=job_id, **body.model_dump())
    db.add(attachment)
    await db.flush()
    await db.refresh(attachment)
    return attachment


@router.delete(
    "/{job_id}/attachments/{attachment_id}", status_code=status.HTTP_204_NO_CONTENT
)
async def delete_attachment(
    job_id: uuid.UUID, attachment_id: uuid.UUID, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Attachment).where(
            Attachment.id == attachment_id, Attachment.job_id == job_id
        )
    )
    attachment = result.scalar_one_or_none()
    if not attachment:
        raise HTTPException(status_code=404, detail="Attachment not found")
    await db.delete(attachment)
