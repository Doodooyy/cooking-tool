from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    image: Optional[str] = None
    provider: str = "google"
    provider_account_id: str


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    image: Optional[str] = None
    provider: str
    provider_account_id: str
    created_at: str
