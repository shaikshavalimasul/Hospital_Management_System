# MediCare HMS - Hospital Management System

A full-stack Hospital Management System built with React, FastAPI, and MongoDB Atlas.

## Tech Stack
- **Frontend**: React + Vite, React Router, Axios, react-hot-toast, lucide-react
- **Backend**: FastAPI (Python 3.11), PyMongo, Pydantic v2, JWT Auth
- **Database**: MongoDB Atlas
- **APIs**: OpenWeather API

## Features
- JWT-based authentication (Patient & Admin roles)
- Doctor listing with search/filter by specialization, day, type
- 5-step appointment booking flow
- Real-time weather display with travel advisory
- Room/bed availability tracking
- Emergency appointment booking
- Admin dashboard: manage doctors, rooms, analytics
- Booking cancellation with automatic room release

## Project Structure
```
Hospital_Management_System/
├── backend/
│   ├── app/
│   │   ├── models/schemas.py
│   │   ├── routes/ (auth, doctors, appointments, rooms, weather)
│   │   ├── services/ (auth_service, weather_service)
│   │   └── database.py
│   ├── main.py
│   ├── seed_data.py
│   ├── requirements.txt
│   └── .env
└── frontend/
    └── src/
        ├── pages/ (Home, Doctors, BookAppointment, Rooms, MyAppointments, Login, Register, Admin)
        ├── components/ (Navbar, WeatherCard, DoctorCard)
        ├── context/AuthContext.jsx
        └── api/axios.js
```

## Setup & Run

### 1. Backend
```bash
cd backend
# Already set up with uv. Just run:
start_backend.bat
# OR manually:
.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```
API runs at: http://localhost:8000
API Docs: http://localhost:8000/docs

### 2. Frontend
```bash
start_frontend.bat
# OR manually:
cd frontend && npm run dev
```
App runs at: http://localhost:5173

## Demo Credentials
- **Admin**: admin@hospital.com / admin123
- **Patient**: Register a new account

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/register | Register user |
| POST | /auth/login | Login |
| GET | /doctors/ | List doctors |
| GET | /doctors/specializations/list | Get specializations |
| GET | /appointments/slots/{id}?date= | Get available slots |
| POST | /appointments/ | Book appointment |
| GET | /appointments/my | My appointments |
| PUT | /appointments/{id}/cancel | Cancel appointment |
| GET | /rooms/ | List rooms |
| GET | /rooms/availability | Room availability summary |
| GET | /weather/ | Current weather |
| GET | /appointments/analytics/summary | Admin analytics |
