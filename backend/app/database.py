import certifi
import os
from dotenv import load_dotenv
from pymongo import AsyncMongoClient

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("DATABASE_NAME")


client = AsyncMongoClient(MONGODB_URI, tlsCAFile=certifi.where())


db = client[DATABASE_NAME]

users_collection = db["users"]
pantry_collection = db["pantry_items"]
recipes_collection = db["recipes"]
preferences_collection = db["preferences"]