from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional, List
from bson import ObjectId
from datetime import datetime
from app.database import appointments_col, doctors_col, rooms_col
from app.models.schemas import AppointmentCreate
from app.services.auth_service import get_current_user, require_admin

router = APIRouter(prefix="/appointments", tags=["Appointments"])


def format_appointment(appt) -> dict:
    appt["id"] = str(appt.pop("_id"))
    return appt


def generate_time_slots(start: str, end: str) -> List[str]:
    slots = []
    start_h, start_m = map(int, start.split(":"))
    end_h, end_m = map(int, end.split(":"))
    current = start_h * 60 + start_m
    end_total = end_h * 60 + end_m
    while current + 30 <= end_total:
        h, m = divmod(current, 60)
        slots.append(f"{h:02d}:{m:02d}")
        current += 30
    return slots


@router.get("/slots/{doctor_id}")
def get_available_slots(doctor_id: str, date: str = Query(...)):
    doctor = doctors_col.find_one({"_id": ObjectId(doctor_id)})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    # Check if doctor works on this day
    try:
        day_name = datetime.strptime(date, "%Y-%m-%d").strftime("%A")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format")

    avail = doctor.get("availability", {})
    if day_name not in avail.get("days", []):
        return {"slots": [], "message": f"Doctor not available on {day_name}"}

    all_slots = generate_time_slots(avail["start_time"], avail["end_time"])

    # Remove booked slots
    booked = appointments_col.find(
        {"doctor_id": doctor_id, "date": date, "status": {"$ne": "cancelled"}}
    )
    booked_slots = {b["time_slot"] for b in booked}
    available = [s for s in all_slots if s not in booked_slots]
    return {"slots": available, "day": day_name}


@router.post("/", response_model=dict)
def create_appointment(data: AppointmentCreate, user=Depends(get_current_user)):
    doctor = doctors_col.find_one({"_id": ObjectId(data.doctor_id)})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    # Check slot availability
    existing = appointments_col.find_one({
        "doctor_id": data.doctor_id,
        "date": data.date,
        "time_slot": data.time_slot,
        "status": {"$ne": "cancelled"},
    })
    if existing and not data.is_emergency:
        raise HTTPException(status_code=409, detail="Time slot already booked")

    total_cost = doctor["consultation_fee"]
    room_info = None

    # Handle admission
    if data.admission and data.admission.required:
        if not data.admission.room_type:
            raise HTTPException(status_code=400, detail="Room type required for admission")

        room = rooms_col.find_one({
            "room_type": data.admission.room_type,
            "is_available": True,
        })
        if not room:
            raise HTTPException(status_code=404, detail=f"No available {data.admission.room_type} rooms")

        days = data.admission.days or 1
        total_cost += room["cost_per_day"] * days

        # Mark room as unavailable
        rooms_col.update_one({"_id": room["_id"]}, {"$set": {"is_available": False}})
        room_info = {
            "required": True,
            "room_type": data.admission.room_type,
            "room_id": str(room["_id"]),
            "room_number": room["room_number"],
            "cost_per_day": room["cost_per_day"],
            "days": days,
        }

    appt_doc = {
        "patient_id": str(user["_id"]),
        "patient_name": user["name"],
        "patient_email": user["email"],
        "doctor_id": data.doctor_id,
        "doctor_name": doctor["name"],
        "doctor_specialization": doctor["specialization"],
        "consultation_fee": doctor["consultation_fee"],
        "date": data.date,
        "time_slot": data.time_slot,
        "is_emergency": data.is_emergency,
        "status": "confirmed",
        "admission": room_info or {"required": False},
        "total_cost": total_cost,
        "notes": data.notes,
        "created_at": datetime.utcnow().isoformat(),
    }

    result = appointments_col.insert_one(appt_doc)
    appt_doc["id"] = str(result.inserted_id)
    appt_doc.pop("_id", None)
    return appt_doc


@router.get("/my", response_model=List[dict])
def get_my_appointments(user=Depends(get_current_user)):
    appts = list(appointments_col.find({"patient_id": str(user["_id"])}).sort("date", -1))
    return [format_appointment(a) for a in appts]


@router.get("/all", response_model=List[dict])
def get_all_appointments(
    date: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    admin=Depends(require_admin),
):
    query = {}
    if date:
        query["date"] = date
    if status:
        query["status"] = status
    appts = list(appointments_col.find(query).sort("date", -1))
    return [format_appointment(a) for a in appts]


@router.put("/{appt_id}/cancel")
def cancel_appointment(appt_id: str, user=Depends(get_current_user)):
    appt = appointments_col.find_one({"_id": ObjectId(appt_id)})
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    if str(appt["patient_id"]) != str(user["_id"]) and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    appointments_col.update_one({"_id": ObjectId(appt_id)}, {"$set": {"status": "cancelled"}})

    # Free up room if admission was booked
    if appt.get("admission", {}).get("required") and appt["admission"].get("room_id"):
        rooms_col.update_one(
            {"_id": ObjectId(appt["admission"]["room_id"])},
            {"$set": {"is_available": True}},
        )
    return {"message": "Appointment cancelled"}


@router.get("/analytics/summary")
def get_analytics(admin=Depends(require_admin)):
    from app.database import db
    pipeline = [
        {"$group": {"_id": "$date", "count": {"$sum": 1}}},
        {"$sort": {"_id": -1}},
        {"$limit": 30},
    ]
    daily = list(appointments_col.aggregate(pipeline))
    total = appointments_col.count_documents({})
    confirmed = appointments_col.count_documents({"status": "confirmed"})
    cancelled = appointments_col.count_documents({"status": "cancelled"})
    emergency = appointments_col.count_documents({"is_emergency": True})
    return {
        "total": total,
        "confirmed": confirmed,
        "cancelled": cancelled,
        "emergency": emergency,
        "daily_counts": [{"date": d["_id"], "count": d["count"]} for d in daily],
    }
