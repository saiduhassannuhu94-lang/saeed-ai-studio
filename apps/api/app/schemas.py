from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ProjectCreate(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=5000)
    project_type: str = Field(default="general", min_length=1, max_length=40)


class ProjectUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=5000)
    project_type: str | None = Field(default=None, min_length=1, max_length=40)
    status: str | None = Field(default=None, pattern="^(draft|in_progress|completed|archived)$")


class ProjectRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    description: str | None
    project_type: str
    status: str
    created_at: datetime
    updated_at: datetime
