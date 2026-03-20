from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from app.routes import auth, doctors, appointments, rooms, weather

app = FastAPI(title="Hospital Management System API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(rooms.router)
app.include_router(weather.router)


@app.get("/")
def root():
    return {"message": "Hospital Management System API", "status": "running"}


@app.get("/health")
def health():
    return {"status": "healthy"}
