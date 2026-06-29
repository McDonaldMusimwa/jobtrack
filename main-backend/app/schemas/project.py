import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_validator


class ProjectCreate(BaseModel):
    name: str
    description: str = ""
    scope: str = ""
    owner: str  # user ID from auth-backend
    organisation_id: uuid.UUID


class ProjectUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    scope: str | None = None
    owner: str | None = None


class ProjectMemberAdd(BaseModel):
    user_id: str


class ProjectResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    description: str
    scope: str
    owner: str
    organisation_id: uuid.UUID
    members: list[str]
    created_at: datetime
    updated_at: datetime

    @field_validator("members", mode="before")
    @classmethod
    def extract_user_ids(cls, v: list) -> list[str]:
        if v and hasattr(v[0], "user_id"):
            return [m.user_id for m in v]
        return v
