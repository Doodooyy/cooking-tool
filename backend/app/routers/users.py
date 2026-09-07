import os
import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Header, HTTPException

from app.database import users_collection
from app.models import UserCreate, UserResponse

router = APIRouter(
    prefix="/api/users",
    tags=["users"]
)


@router.post("/sync", response_model=UserResponse)
async def sync_user(
    user: UserCreate,
    x_internal_secret: str | None = Header(default=None),
):
    # Make sure the backend itself is configured correctly.
    expected_secret = os.getenv("INTERNAL_API_SECRET")

    if not expected_secret:
        raise HTTPException(
            status_code=500,
            detail="INTERNAL_API_SECRET is not configured"
        )

    # Only allow requests originating from our trusted Next.js server.
    if (
        not x_internal_secret
        or not secrets.compare_digest(
            x_internal_secret,
            expected_secret
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Unauthorized"
        )

    # Identify the application user using:
    # provider + provider_account_id
    existing = await users_collection.find_one({
        "provider": user.provider,
        "provider_account_id": user.provider_account_id
    })

    # Existing user → return them.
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

    # New user → create them.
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


@router.get("/me", response_model=UserResponse)
async def get_current_user(
    provider: str,
    provider_account_id: str,
    x_internal_secret: str | None = Header(default=None),
):
    expected_secret = os.getenv("INTERNAL_API_SECRET")

    if not expected_secret:
        raise HTTPException(
            status_code=500,
            detail="INTERNAL_API_SECRET is not configured"
        )

    if (
        not x_internal_secret
        or not secrets.compare_digest(
            x_internal_secret,
            expected_secret
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Unauthorized"
        )

    if not provider or not provider_account_id:
        raise HTTPException(
            status_code=400,
            detail="Missing provider or provider_account_id"
        )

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