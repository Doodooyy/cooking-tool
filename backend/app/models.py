from pydantic import BaseModel, EmailStr, Field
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

class PreferencesUpsert(BaseModel):
    provider: str
    provider_account_id: str

    diet: str
    allergies: list[str] = Field(default_factory=list)
    cuisines: list[str] = Field(default_factory=list)

    spice_level: int = Field(ge=1, le=5)
    skill_level: str

    max_cooking_time: int = Field(gt=0)
    budget_per_meal: float = Field(ge=0)

    equipment: list[str] = Field(default_factory=list)
    disliked_ingredients: list[str] = Field(default_factory=list)


class PreferencesResponse(BaseModel):
    id: str
    user_id: str

    diet: str
    allergies: list[str]
    cuisines: list[str]

    spice_level: int
    skill_level: str

    max_cooking_time: int
    budget_per_meal: float

    equipment: list[str]
    disliked_ingredients: list[str]

    created_at: str
    updated_at: str


class PantryCreate(BaseModel):
    name: str
    quantity: float
    unit: str
    expires_at: Optional[str] = None


class PantryUpdate(BaseModel):
    name: Optional[str] = None
    quantity: Optional[float] = None
    unit: Optional[str] = None
    expires_at: Optional[str] = None


class PantryResponse(BaseModel):
    id: str
    user_id: str
    name: str
    quantity: float
    unit: str
    expires_at: Optional[str] = None
    created_at: str
    updated_at: str