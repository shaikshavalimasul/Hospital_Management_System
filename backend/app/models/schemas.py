from pydantic import BaseModel, EmailStr
from typing import Optional, List
from enum import Enum


class DoctorType(str, Enum):
    full_time = "Full-time"
    visiting = "Visiting"
    on_call = "On-call"


class RoomType(str, Enum):
    general = "General"
    semi_private = "Semi-Private"
    private = "Private"
    icu = "ICU"


class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None
    role: str = "patient"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    phone: Optional[str] = None


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


class DoctorAvailability(BaseModel):
    days: List[str]
    start_time: str
    end_time: str


class DoctorCreate(BaseModel):
    name: str
    specialization: str
    availability: DoctorAvailability
    doctor_type: DoctorType
    consultation_fee: float
    experience_years: int
    image_url: Optional[str] = None
    bio: Optional[str] = None


class AdmissionDetails(BaseModel):
    required: bool
    room_type: Optional[str] = None
    room_id: Optional[str] = None
    days: Optional[int] = None


class AppointmentCreate(BaseModel):
    doctor_id: str
    date: str
    time_slot: str
    is_emergency: bool = False
    admission: Optional[AdmissionDetails] = None
    notes: Optional[str] = None


class RoomCreate(BaseModel):
    room_number: str
    room_type: RoomType
    cost_per_day: float
    is_available: bool = True
    floor: Optional[int] = None
    amenities: Optional[List[str]] = []
