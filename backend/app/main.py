from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import client
from app.routers.users import router as users_router
from app.routers.preferences import router as preferences_router
from app.routers.pantry import router as pantry_router
app = FastAPI()

app.include_router(users_router)
app.include_router(preferences_router)
app.include_router(pantry_router)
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