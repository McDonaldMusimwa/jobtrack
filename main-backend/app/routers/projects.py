import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db import get_db
from app.models.project import Project, ProjectMember
from app.schemas.project import ProjectCreate, ProjectMemberAdd, ProjectResponse, ProjectUpdate

router = APIRouter(prefix="/projects", tags=["projects"])


def _project_query():
    return select(Project).options(selectinload(Project.members))


@router.get("/", response_model=list[ProjectResponse])
async def list_projects(
    organisation_id: uuid.UUID | None = None,
    db: AsyncSession = Depends(get_db),
):
    q = _project_query().order_by(Project.created_at.desc())
    if organisation_id:
        q = q.where(Project.organisation_id == organisation_id)
    result = await db.execute(q)
    return result.scalars().all()


@router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(body: ProjectCreate, db: AsyncSession = Depends(get_db)):
    project = Project(**body.model_dump())
    db.add(project)
    await db.flush()

    result = await db.execute(
        _project_query().where(Project.id == project.id)
    )
    return result.scalar_one()


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(_project_query().where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.patch("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: uuid.UUID, body: ProjectUpdate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(_project_query().where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(project, field, value)

    await db.flush()
    result = await db.execute(_project_query().where(Project.id == project_id))
    return result.scalar_one()


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(project_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    await db.delete(project)


# ── Members ───────────────────────────────────────────────────────────────────

@router.post(
    "/{project_id}/members",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_member(
    project_id: uuid.UUID, body: ProjectMemberAdd, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(_project_query().where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    already = any(m.user_id == body.user_id for m in project.members)
    if already:
        raise HTTPException(status_code=409, detail="User is already a member")

    db.add(ProjectMember(project_id=project_id, user_id=body.user_id))
    await db.flush()

    result = await db.execute(_project_query().where(Project.id == project_id))
    return result.scalar_one()


@router.delete("/{project_id}/members/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_member(
    project_id: uuid.UUID, user_id: str, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(ProjectMember).where(
            ProjectMember.project_id == project_id,
            ProjectMember.user_id == user_id,
        )
    )
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    await db.delete(member)
