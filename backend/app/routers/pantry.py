from fastapi import APIRouter, Header, HTTPException, Depends
from typing import List, Optional
import os
import secrets
from datetime import datetime, timezone
from bson import ObjectId
from pymongo import ReturnDocument

import json
from app.database import pantry_collection, users_collection
from app.models import PantryCreate, PantryUpdate, PantryResponse

router = APIRouter(prefix="/api/pantry", tags=["pantry"])

_APPROVED_INGREDIENTS: Optional[set] = None

def get_approved_ingredients() -> set:
    global _APPROVED_INGREDIENTS
    if _APPROVED_INGREDIENTS is not None:
        return _APPROVED_INGREDIENTS
    candidates = [
        os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../dataset/normalized_unique_ingredients.json")),
        os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../frontend/data/normalized_unique_ingredients.json")),
    ]
    for p in candidates:
        if os.path.exists(p):
            try:
                with open(p, "r", encoding="utf-8") as f:
                    _APPROVED_INGREDIENTS = set(x.strip().lower() for x in json.load(f))
                    return _APPROVED_INGREDIENTS
            except Exception:
                pass
    _APPROVED_INGREDIENTS = set()
    return _APPROVED_INGREDIENTS

def is_valid_ingredient(name: str) -> bool:
    if not name or not isinstance(name, str):
        return False
    approved = get_approved_ingredients()
    if not approved:
        return True
    return name.strip().lower() in approved


async def get_current_user_id(
    provider: str,
    provider_account_id: str,
    x_internal_secret: str | None = Header(default=None),
) -> str:
    expected_secret = os.getenv("INTERNAL_API_SECRET")
    if not expected_secret:
        raise HTTPException(status_code=500, detail="INTERNAL_API_SECRET is not configured")
    if not x_internal_secret or not secrets.compare_digest(x_internal_secret, expected_secret):
        raise HTTPException(status_code=401, detail="Unauthorized")

    user = await users_collection.find_one({
        "provider": provider,
        "provider_account_id": provider_account_id,
    })
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    return str(user["_id"])


def format_pantry_item(item: dict) -> PantryResponse:
    return PantryResponse(
        id=str(item["_id"]),
        user_id=item["user_id"],
        name=item["name"],
        quantity=item["quantity"],
        unit=item["unit"],
        expires_at=item.get("expires_at"),
        created_at=item["created_at"],
        updated_at=item["updated_at"],
    )


@router.get("", response_model=List[PantryResponse])
async def get_pantry(user_id: str = Depends(get_current_user_id)):
    cursor = pantry_collection.find({"user_id": user_id})
    items = await cursor.to_list(length=1000)
    return [format_pantry_item(item) for item in items]


@router.post("", response_model=PantryResponse)
async def create_pantry_item(
    item: PantryCreate,
    user_id: str = Depends(get_current_user_id)
):
    if not is_valid_ingredient(item.name):
        raise HTTPException(
            status_code=400,
            detail=f"'{item.name}' is not in the approved ingredients list."
        )

    now = datetime.now(timezone.utc).isoformat()
    new_item = {
        "user_id": user_id,
        "name": item.name.strip().lower(),
        "quantity": item.quantity,
        "unit": item.unit,
        "expires_at": item.expires_at,
        "created_at": now,
        "updated_at": now,
    }
    result = await pantry_collection.insert_one(new_item)
    new_item["_id"] = result.inserted_id
    return format_pantry_item(new_item)


@router.patch("/{item_id}", response_model=PantryResponse)
async def update_pantry_item(
    item_id: str,
    update_data: PantryUpdate,
    user_id: str = Depends(get_current_user_id)
):
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    if not update_dict:
        raise HTTPException(status_code=400, detail="No valid fields provided for update")
        
    if "name" in update_dict:
        if not is_valid_ingredient(update_dict["name"]):
            raise HTTPException(
                status_code=400,
                detail=f"'{update_dict['name']}' is not in the approved ingredients list."
            )
        update_dict["name"] = update_dict["name"].strip().lower()

    update_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    try:
        obj_id = ObjectId(item_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid item ID format")

    result = await pantry_collection.find_one_and_update(
        {"_id": obj_id, "user_id": user_id},
        {"$set": update_dict},
        return_document=ReturnDocument.AFTER
    )
    
    if not result:
        raise HTTPException(status_code=404, detail="Item not found or unauthorized")
        
    return format_pantry_item(result)


@router.delete("/{item_id}")
async def delete_pantry_item(
    item_id: str,
    user_id: str = Depends(get_current_user_id)
):
    try:
        obj_id = ObjectId(item_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid item ID format")
        
    result = await pantry_collection.delete_one({"_id": obj_id, "user_id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found or unauthorized")
        
    return {"message": "Item deleted successfully"}
