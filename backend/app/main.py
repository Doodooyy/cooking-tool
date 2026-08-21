from fastapi import FastAPI
from app.database import client

app = FastAPI()


@app.get("/")
async def root():
    return {"message": "Cooking Assistant API is running"}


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