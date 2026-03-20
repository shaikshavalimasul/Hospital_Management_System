from pymongo import MongoClient
from dotenv import load_dotenv
import os

load_dotenv()

client = MongoClient(os.getenv("MONGODB_URI"))
db = client[os.getenv("DB_NAME", "hospital_management")]

# Collections
users_col = db["users"]
doctors_col = db["doctors"]
appointments_col = db["appointments"]
rooms_col = db["rooms"]
weather_cache_col = db["weather_cache"]

# Indexes
users_col.create_index("email", unique=True)
doctors_col.create_index("specialization")
appointments_col.create_index("patient_id")
appointments_col.create_index("doctor_id")
appointments_col.create_index("date")
rooms_col.create_index("room_type")
