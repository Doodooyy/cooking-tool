from fastapi import APIRouter, HTTPException
from datetime import datetime, timezone

from app.database import users_collection
from app.models import UserCreate, UserResponse

router = APIRouter(
    prefix="/api/users",
    tags=["users"]
)


@router.post("", response_model=UserResponse)
async def upsert_user(user: UserCreate):
    existing = await users_collection.find_one({
        "email": user.email
    })

    if existing:
        return UserResponse(
            id=str(existing["_id"]),
            name=existing.get("name", ""),
            email=existing["email"],
            image=existing.get("image"),
            provider=existing.get("provider", "google"),
            created_at=existing.get("created_at", "")
        )

    user_doc = {
        "name": user.name,
        "email": user.email,
        "image": user.image,
        "provider": user.provider,
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    result = await users_collection.insert_one(user_doc)

    return UserResponse(
        id=str(result.inserted_id),
        name=user_doc["name"],
        email=user_doc["email"],
        image=user_doc["image"],
        provider=user_doc["provider"],
        created_at=user_doc["created_at"]
    )


@router.get("/{email}", response_model=UserResponse)
async def get_user(email: str):
    user = await users_collection.find_one({
        "email": email
    })

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return UserResponse(
        id=str(user["_id"]),
        name=user.get("name", ""),
        email=user["email"],
        image=user.get("image"),
        provider=user.get("provider", "google"),
        created_at=user.get("created_at", "")
    )