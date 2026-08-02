from typing import Optional
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime

class EmergencyContactSchema(BaseModel):
    name: str = Field(..., example="Jane Doe")
    phone: str = Field(..., example="+1234567890")
    relationship: str = Field(..., example="Spouse / Parent")

class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, example="John Doe")
    email: EmailStr = Field(..., example="john@example.com")
    password: str = Field(..., min_length=6, example="Password123!")
    emergency_contact: Optional[EmergencyContactSchema] = None

class UserLogin(BaseModel):
    email: EmailStr = Field(..., example="john@example.com")
    password: str = Field(..., example="Password123!")

class UserResponse(BaseModel):
    id: str = Field(..., alias="_id")
    name: str
    email: EmailStr
    role: str = "user"
    emergency_contact: Optional[EmergencyContactSchema] = None
    created_at: datetime

    class Config:
        populate_by_name = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class TokenData(BaseModel):
    user_id: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
