from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional, List
from bson import ObjectId
from app.database import doctors_col
from app.models.schemas import DoctorCreate
from app.services.auth_service import require_admin

router = APIRouter(prefix="/doctors", tags=["Doctors"])


def format_doctor(doc) -> dict:
    doc["id"] = str(doc.pop("_id"))
    return doc


@router.get("/", response_model=List[dict])
def get_doctors(
    specialization: Optional[str] = Query(None),
    day: Optional[str] = Query(None),
    doctor_type: Optional[str] = Query(None),
):
    query = {}
    if specialization:
        query["specialization"] = {"$regex": specialization, "$options": "i"}
    if day:
        query["availability.days"] = {"$in": [day]}
    if doctor_type:
        query["doctor_type"] = doctor_type

    doctors = list(doctors_col.find(query))
    return [format_doctor(d) for d in doctors]


@router.get("/{doctor_id}", response_model=dict)
def get_doctor(doctor_id: str):
    doc = doctors_col.find_one({"_id": ObjectId(doctor_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return format_doctor(doc)


@router.post("/", response_model=dict)
def create_doctor(data: DoctorCreate, admin=Depends(require_admin)):
    doc = data.model_dump()
    result = doctors_col.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    doc.pop("_id", None)
    return doc


@router.put("/{doctor_id}", response_model=dict)
def update_doctor(doctor_id: str, data: DoctorCreate, admin=Depends(require_admin)):
    result = doctors_col.find_one_and_update(
        {"_id": ObjectId(doctor_id)},
        {"$set": data.model_dump()},
        return_document=True,
    )
    if not result:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return format_doctor(result)


@router.delete("/{doctor_id}")
def delete_doctor(doctor_id: str, admin=Depends(require_admin)):
    result = doctors_col.delete_one({"_id": ObjectId(doctor_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return {"message": "Doctor deleted"}


@router.get("/specializations/list")
def get_specializations():
    specs = doctors_col.distinct("specialization")
    return {"specializations": specs}
