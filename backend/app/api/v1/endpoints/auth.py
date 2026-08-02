from fastapi import APIRouter, HTTPException, status, Depends
from app.models.schemas.user import UserCreate, UserLogin, UserResponse, Token, TokenData, EmergencyContactSchema
from app.db.repositories.user_repository import user_repo
from app.core.security import verify_password, get_password_hash, create_access_token, get_current_user_token

router = APIRouter()

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserCreate):
    existing_user = await user_repo.get_by_email(user_in.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    hashed_pw = get_password_hash(user_in.password)
    user_dict = {
        "name": user_in.name,
        "email": user_in.email,
        "hashed_password": hashed_pw,
        "role": "user",
        "emergency_contact": user_in.emergency_contact.dict() if user_in.emergency_contact else None
    }
    
    created_user = await user_repo.create(user_dict)
    
    access_token = create_access_token(
        data={"sub": created_user["_id"], "email": created_user["email"], "role": created_user["role"]}
    )

    user_resp = UserResponse(
        _id=created_user["_id"],
        name=created_user["name"],
        email=created_user["email"],
        role=created_user["role"],
        emergency_contact=created_user.get("emergency_contact"),
        created_at=created_user["created_at"]
    )

    return Token(access_token=access_token, user=user_resp)

@router.post("/login", response_model=Token)
async def login(credentials: UserLogin):
    user = await user_repo.get_by_email(credentials.email)
    if not user or not verify_password(credentials.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )

    user_id_str = str(user["_id"])
    access_token = create_access_token(
        data={"sub": user_id_str, "email": user["email"], "role": user.get("role", "user")}
    )

    user_resp = UserResponse(
        _id=user_id_str,
        name=user["name"],
        email=user["email"],
        role=user.get("role", "user"),
        emergency_contact=user.get("emergency_contact"),
        created_at=user["created_at"]
    )

    return Token(access_token=access_token, user=user_resp)

@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(current_user: TokenData = Depends(get_current_user_token)):
    user = await user_repo.get_by_id(current_user.user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    return UserResponse(
        _id=str(user["_id"]),
        name=user["name"],
        email=user["email"],
        role=user.get("role", "user"),
        emergency_contact=user.get("emergency_contact"),
        created_at=user["created_at"]
    )

@router.put("/emergency-contact")
async def update_emergency_contact(
    contact: EmergencyContactSchema,
    current_user: TokenData = Depends(get_current_user_token)
):
    success = await user_repo.update_emergency_contact(current_user.user_id, contact.dict())
    if not success:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Failed to update emergency contact")
    return {"message": "Emergency contact updated successfully"}
