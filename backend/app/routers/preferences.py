from app.database import users_collection
import os
import secrets
from fastapi import APIRouter, Header, HTTPException
from app.database import preferences_collection
from app.models import PreferencesResponse, PreferencesUpsert
from datetime import datetime, timezone

router = APIRouter(prefix="/api/preferences", tags=["preferences"])

@router.get("", response_model=PreferencesResponse)
async def get_preference(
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
    user = await users_collection.find_one({
        "provider": provider,
        "provider_account_id": provider_account_id,
    })
    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )
    user_id = str(user["_id"])

    existing = await preferences_collection.find_one({
        "user_id": user_id
    })
    if not existing:
        raise HTTPException(
            status_code=404,
            detail="Preferences not found"
        )

    return PreferencesResponse(
        id=str(existing["_id"]),
        user_id=user_id,
        diet=existing["diet"],
        allergies=existing.get("allergies", []),
        cuisines=existing.get("cuisines", []),
        spice_level=existing["spice_level"],
        skill_level=existing["skill_level"],
        max_cooking_time=existing["max_cooking_time"],
        budget_per_meal=existing["budget_per_meal"],
        equipment=existing.get("equipment", []),
        disliked_ingredients=existing.get("disliked_ingredients", []),
        created_at=existing["created_at"],
        updated_at=existing["updated_at"],
    )

@router.put("", response_model=PreferencesResponse)
async def upsert_preference(
    preferences: PreferencesUpsert,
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
    user = await users_collection.find_one({  "provider": preferences.provider,
        "provider_account_id": preferences.provider_account_id,})
    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )
    user_id = str(user["_id"])
    now = datetime.now(timezone.utc).isoformat()

    existing = await preferences_collection.find_one({
        "user_id": user_id})
    if existing:
        await preferences_collection.update_one(
            {"_id": existing["_id"]},
            {
                "$set": {
                    "diet": preferences.diet,
                    "allergies": preferences.allergies,
                    "cuisines": preferences.cuisines,
                    "spice_level": preferences.spice_level,
                    "skill_level": preferences.skill_level,
                    "max_cooking_time": preferences.max_cooking_time,
                    "budget_per_meal": preferences.budget_per_meal,
                    "equipment": preferences.equipment,
                    "disliked_ingredients":
                        preferences.disliked_ingredients,
                    "updated_at": now,
                }
            }
        )

        updated = await preferences_collection.find_one({
            "_id": existing["_id"]
        })

        return PreferencesResponse(
            id=str(updated["_id"]),
            user_id=user_id,
            diet=updated["diet"],
            allergies=updated.get("allergies", []),
            cuisines=updated.get("cuisines", []),
            spice_level=updated["spice_level"],
            skill_level=updated["skill_level"],
            max_cooking_time=updated["max_cooking_time"],
            budget_per_meal=updated["budget_per_meal"],
            equipment=updated.get("equipment", []),
            disliked_ingredients=
                updated.get("disliked_ingredients", []),
            created_at=updated["created_at"],
            updated_at=updated["updated_at"],
        )

    preference_doc = {
        "user_id": user_id,
        "diet": preferences.diet,
        "allergies": preferences.allergies,
        "cuisines": preferences.cuisines,
        "spice_level": preferences.spice_level,
        "skill_level": preferences.skill_level,
        "max_cooking_time": preferences.max_cooking_time,
        "budget_per_meal": preferences.budget_per_meal,
        "equipment": preferences.equipment,
        "disliked_ingredients":
            preferences.disliked_ingredients,
        "created_at": now,
        "updated_at": now,
    }

    result = await preferences_collection.insert_one(
        preference_doc
    )

    return PreferencesResponse(
        id=str(result.inserted_id),
        user_id=user_id,
        diet=preference_doc["diet"],
        allergies=preference_doc["allergies"],
        cuisines=preference_doc["cuisines"],
        spice_level=preference_doc["spice_level"],
        skill_level=preference_doc["skill_level"],
        max_cooking_time=preference_doc["max_cooking_time"],
        budget_per_meal=preference_doc["budget_per_meal"],
        equipment=preference_doc["equipment"],
        disliked_ingredients=
            preference_doc["disliked_ingredients"],
        created_at=now,
        updated_at=now,
    )



