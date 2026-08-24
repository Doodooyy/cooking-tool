from app.database import users_collection
from fastapi import FastAPI
from app.database import client

app = FastAPI()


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

@app.post("/test-user")
async def create_test_user():

    user = {
        "name": "Test User",
        "email": "test@example.com"
    }

    result = await users_collection.insert_one(user)

    return {
        "message": "User created",
        "id": str(result.inserted_id)
    }