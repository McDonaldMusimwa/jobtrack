import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class OrganisationCreate(BaseModel):
    name: str
    description: str | None = None
    logo: str | None = None


class OrganisationUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    logo: str | None = None


class OrganisationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    description: str | None
    logo: str | None
    created_at: datetime
