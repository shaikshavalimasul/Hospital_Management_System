from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional, List
from bson import ObjectId
from app.database import rooms_col
from app.models.schemas import RoomCreate
from app.services.auth_service import require_admin

router = APIRouter(prefix="/rooms", tags=["Rooms"])


def format_room(room) -> dict:
    room["id"] = str(room.pop("_id"))
    return room


@router.get("/", response_model=List[dict])
def get_rooms(
    room_type: Optional[str] = Query(None),
    available_only: bool = Query(False),
):
    query = {}
    if room_type:
        query["room_type"] = room_type
    if available_only:
        query["is_available"] = True
    rooms = list(rooms_col.find(query))
    return [format_room(r) for r in rooms]


@router.get("/availability")
def get_room_availability():
    pipeline = [
        {"$group": {
            "_id": "$room_type",
            "total": {"$sum": 1},
            "available": {"$sum": {"$cond": ["$is_available", 1, 0]}},
            "cost_per_day": {"$first": "$cost_per_day"},
        }}
    ]
    result = list(rooms_col.aggregate(pipeline))
    return [{"room_type": r["_id"], "total": r["total"], "available": r["available"], "cost_per_day": r["cost_per_day"]} for r in result]


@router.post("/", response_model=dict)
def create_room(data: RoomCreate, admin=Depends(require_admin)):
    if rooms_col.find_one({"room_number": data.room_number}):
        raise HTTPException(status_code=400, detail="Room number already exists")
    doc = data.model_dump()
    result = rooms_col.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    doc.pop("_id", None)
    return doc


@router.put("/{room_id}", response_model=dict)
def update_room(room_id: str, data: RoomCreate, admin=Depends(require_admin)):
    result = rooms_col.find_one_and_update(
        {"_id": ObjectId(room_id)},
        {"$set": data.model_dump()},
        return_document=True,
    )
    if not result:
        raise HTTPException(status_code=404, detail="Room not found")
    return format_room(result)


@router.delete("/{room_id}")
def delete_room(room_id: str, admin=Depends(require_admin)):
    result = rooms_col.delete_one({"_id": ObjectId(room_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Room not found")
    return {"message": "Room deleted"}
