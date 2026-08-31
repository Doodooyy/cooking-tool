from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

from app.database import users_collection
from app.models import UserCreate, UserResponse

router = APIRouter(
    prefix="/api/users",
    tags=["users"]
)


@router.post("", response_model=UserResponse)
async def upsert_user(user: UserCreate):
    # Identify the application user using the OAuth provider
    # and the provider's stable account identifier.
    existing = await users_collection.find_one({
        "provider": user.provider,
        "provider_account_id": user.provider_account_id
    })

    if existing:
        return UserResponse(
            id=str(existing["_id"]),
            name=existing.get("name", ""),
            email=existing["email"],
            image=existing.get("image"),
            provider=existing.get("provider", user.provider),
            provider_account_id=existing["provider_account_id"],
            created_at=existing.get("created_at", "")
        )

    user_doc = {
        "name": user.name,
        "email": user.email,
        "image": user.image,
        "provider": user.provider,
        "provider_account_id": user.provider_account_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    result = await users_collection.insert_one(user_doc)

    return UserResponse(
        id=str(result.inserted_id),
        name=user_doc["name"],
        email=user_doc["email"],
        image=user_doc["image"],
        provider=user_doc["provider"],
        provider_account_id=user_doc["provider_account_id"],
        created_at=user_doc["created_at"]
    )


@router.get("/{provider}/{provider_account_id}", response_model=UserResponse)
async def get_user(provider: str, provider_account_id: str):
    user = await users_collection.find_one({
        "provider": provider,
        "provider_account_id": provider_account_id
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
        provider=user.get("provider", provider),
        provider_account_id=user["provider_account_id"],
        created_at=user.get("created_at", "")
    )