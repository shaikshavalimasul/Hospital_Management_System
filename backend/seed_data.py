"""Run this script once to seed initial data into MongoDB"""
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

from app.database import doctors_col, rooms_col, users_col
from app.services.auth_service import hash_password

doctors = [
    {"name": "Dr. Priya Sharma", "specialization": "Cardiology", "availability": {"days": ["Monday", "Wednesday", "Friday"], "start_time": "09:00", "end_time": "17:00"}, "doctor_type": "Full-time", "consultation_fee": 800, "experience_years": 15, "image_url": "https://randomuser.me/api/portraits/women/44.jpg", "bio": "Senior cardiologist with 15 years of experience in interventional cardiology."},
    {"name": "Dr. Rajesh Kumar", "specialization": "Orthopedics", "availability": {"days": ["Tuesday", "Thursday", "Saturday"], "start_time": "10:00", "end_time": "18:00"}, "doctor_type": "Full-time", "consultation_fee": 700, "experience_years": 12, "image_url": "https://randomuser.me/api/portraits/men/32.jpg", "bio": "Expert in joint replacement and sports injuries."},
    {"name": "Dr. Ananya Reddy", "specialization": "Pediatrics", "availability": {"days": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "start_time": "08:00", "end_time": "14:00"}, "doctor_type": "Full-time", "consultation_fee": 600, "experience_years": 10, "image_url": "https://randomuser.me/api/portraits/women/68.jpg", "bio": "Dedicated pediatrician specializing in child development and immunization."},
    {"name": "Dr. Suresh Patel", "specialization": "Neurology", "availability": {"days": ["Wednesday", "Friday"], "start_time": "11:00", "end_time": "16:00"}, "doctor_type": "Visiting", "consultation_fee": 1200, "experience_years": 20, "image_url": "https://randomuser.me/api/portraits/men/55.jpg", "bio": "Renowned neurologist specializing in stroke and epilepsy management."},
    {"name": "Dr. Meera Nair", "specialization": "Dermatology", "availability": {"days": ["Monday", "Thursday", "Saturday"], "start_time": "10:00", "end_time": "17:00"}, "doctor_type": "Full-time", "consultation_fee": 650, "experience_years": 8, "image_url": "https://randomuser.me/api/portraits/women/22.jpg", "bio": "Specialist in skin disorders, cosmetic dermatology and hair treatments."},
    {"name": "Dr. Arun Mehta", "specialization": "General Medicine", "availability": {"days": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], "start_time": "08:00", "end_time": "20:00"}, "doctor_type": "Full-time", "consultation_fee": 400, "experience_years": 18, "image_url": "https://randomuser.me/api/portraits/men/41.jpg", "bio": "General physician with expertise in preventive medicine and chronic disease management."},
    {"name": "Dr. Kavitha Rao", "specialization": "Gynecology", "availability": {"days": ["Tuesday", "Wednesday", "Friday"], "start_time": "09:00", "end_time": "15:00"}, "doctor_type": "Full-time", "consultation_fee": 750, "experience_years": 14, "image_url": "https://randomuser.me/api/portraits/women/33.jpg", "bio": "Experienced gynecologist specializing in maternal health and minimally invasive surgery."},
    {"name": "Dr. Vikram Singh", "specialization": "Emergency Medicine", "availability": {"days": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], "start_time": "00:00", "end_time": "23:30"}, "doctor_type": "On-call", "consultation_fee": 500, "experience_years": 9, "image_url": "https://randomuser.me/api/portraits/men/77.jpg", "bio": "Emergency medicine specialist available 24/7 for critical care."},
]

rooms = []
room_configs = [
    ("General", 1500, ["Basic bed", "Shared bathroom", "TV"]),
    ("Semi-Private", 3000, ["Semi-private room", "Attached bathroom", "TV", "AC"]),
    ("Private", 5000, ["Private room", "Attached bathroom", "TV", "AC", "Sofa"]),
    ("ICU", 12000, ["ICU bed", "24/7 monitoring", "Ventilator support", "Dedicated nurse"]),
]

for room_type, cost, amenities in room_configs:
    count = 10 if room_type == "General" else 6 if room_type == "Semi-Private" else 4 if room_type == "Private" else 3
    prefix = room_type[0]
    floor = 1 if room_type == "General" else 2 if room_type == "Semi-Private" else 3 if room_type == "Private" else 4
    for i in range(1, count + 1):
        rooms.append({
            "room_number": f"{prefix}{floor}{i:02d}",
            "room_type": room_type,
            "cost_per_day": cost,
            "is_available": True,
            "floor": floor,
            "amenities": amenities,
        })

# Admin user
admin = {
    "name": "Admin User",
    "email": "admin@hospital.com",
    "password": hash_password("admin123"),
    "role": "admin",
    "phone": "9999999999",
}

if __name__ == "__main__":
    # Clear existing
    doctors_col.delete_many({})
    rooms_col.delete_many({})
    users_col.delete_many({"role": "admin"})

    doctors_col.insert_many(doctors)
    rooms_col.insert_many(rooms)
    users_col.insert_one(admin)

    print(f"[OK] Seeded {len(doctors)} doctors")
    print(f"[OK] Seeded {len(rooms)} rooms")
    print(f"[OK] Admin created: admin@hospital.com / admin123")
