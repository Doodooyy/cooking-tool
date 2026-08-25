from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timezone

from app.database import client, users_collection
from app.models import UserCreate, UserResponse


app = FastAPI()

# CORS — allow the Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"message": "CAT API is running"}


@app.get("/health")
async def health():
    try:
        await client.admin.command("ping")
        return {
            "status": "ok",
            "database": "connected"
        }
    except Exception as e:
        return {
            "status": "error",
            "database": "disconnected",
            "detail": str(e)
        }


@app.post("/api/users", response_model=UserResponse)
async def upsert_user(user: UserCreate):
    """
    Upsert a user by email.
    Called by NextAuth's signIn callback after Google OAuth.
    If the user already exists, return the existing record.
    If new, create and return the new record.
    """
    existing = await users_collection.find_one({"email": user.email})

    if existing:
        return UserResponse(
            id=str(existing["_id"]),
            name=existing["name"],
            email=existing["email"],
            image=existing.get("image"),
            provider=existing.get("provider", "google"),
            created_at=existing.get("created_at", ""),
        )

    user_doc = {
        "name": user.name,
        "email": user.email,
        "image": user.image,
        "provider": user.provider,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    result = await users_collection.insert_one(user_doc)

    return UserResponse(
        id=str(result.inserted_id),
        name=user_doc["name"],
        email=user_doc["email"],
        image=user_doc["image"],
        provider=user_doc["provider"],
        created_at=user_doc["created_at"],
    )


@app.get("/api/users/{email}", response_model=UserResponse)
async def get_user(email: str):
    """Fetch a user by email."""
    user = await users_collection.find_one({"email": email})

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return UserResponse(
        id=str(user["_id"]),
        name=user["name"],
        email=user["email"],
        image=user.get("image"),
        provider=user.get("provider", "google"),
        created_at=user.get("created_at", ""),
    )