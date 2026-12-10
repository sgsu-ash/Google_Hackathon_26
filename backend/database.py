
import os

from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()


def connect_to_mongodb():
    mongodb_uri = os.getenv("MONGODB_URI")
    database_name = os.getenv("MONGODB_DATABASE")

    if not mongodb_uri or not database_name:
        raise ValueError("MongoDB configuration is missing.")

    client = MongoClient(
        mongodb_uri,
        serverSelectionTimeoutMS=5000
    )

    # Verify that Atlas is reachable
    client.admin.command("ping")

    database = client[database_name]

    return client, database
