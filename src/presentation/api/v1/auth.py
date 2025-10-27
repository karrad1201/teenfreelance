from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional
from jose import jwt
from datetime import datetime, timedelta

from infrastructure.repositiry.base_repository import AsyncSessionLocal
from infrastructure.services.auth_service import AuthService
from infrastructure.services.user_service import UserService
from infrastructure.repositiry.user_repository import UserRepository
from domain.entity.userentity import UserPrivate

router = APIRouter(tags=["Authentication"])
security = HTTPBearer()

SECRET_KEY = "supersecretkey"
ALGORITHM = "HS256"

# Pydantic models
class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    nickname: str
    password: str
    password_confirm: str
    specification: str = ""
    phone_number: str = ""
    description: str = ""

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int

class UserProfile(BaseModel):
    id: int
    name: str
    nickname: str
    email: str
    customer_rating: float
    executor_rating: float
    balance: float
    phone_verified: bool
    admin_verified: bool

# Dependency для получения текущего пользователя
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> UserPrivate:
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        async with AsyncSessionLocal() as session:
            user_service = UserService(session)
            user = await user_service.get_user_by_id(int(user_id))
            if not user:
                raise HTTPException(status_code=401, detail="User not found")
            return user
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@router.post("/register", response_model=TokenResponse)
async def register(request: RegisterRequest):
    if request.password != request.password_confirm:
        raise HTTPException(status_code=400, detail="Пароли не совпадают")
    
    async with AsyncSessionLocal() as session:
        user_repo = UserRepository(session)
        auth_service = AuthService(secret_key=SECRET_KEY, user_repo=user_repo)
        
        try:
            user = await auth_service.register(
                name=request.name,
                email=request.email,
                nickname=request.nickname,
                password=request.password,
                specification=request.specification,
                phone=request.phone_number,
                description=request.description
            )
            token = await auth_service.login(request.email, request.password)
            return TokenResponse(
                access_token=token,
                token_type="bearer",
                expires_in=7 * 24 * 60 * 60  # 7 days in seconds
            )
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
        except Exception as e:
            # Обработка ошибок базы данных
            error_msg = str(e)
            if "Duplicate entry" in error_msg and "nickname" in error_msg:
                raise HTTPException(status_code=400, detail="Пользователь с таким никнеймом уже существует")
            elif "Duplicate entry" in error_msg and "email" in error_msg:
                raise HTTPException(status_code=400, detail="Пользователь с таким email уже существует")
            else:
                raise HTTPException(status_code=500, detail="Ошибка при регистрации пользователя")

@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest):
    async with AsyncSessionLocal() as session:
        user_repo = UserRepository(session)
        auth_service = AuthService(secret_key=SECRET_KEY, user_repo=user_repo)
        
        try:
            token = await auth_service.login(request.email, request.password)
            return TokenResponse(
                access_token=token,
                token_type="bearer",
                expires_in=7 * 24 * 60 * 60  # 7 days in seconds
            )
        except ValueError as e:
            raise HTTPException(status_code=401, detail=str(e))

@router.get("/profile", response_model=UserProfile)
async def get_profile(current_user: UserPrivate = Depends(get_current_user)):
    return UserProfile(
        id=current_user.id,
        name=current_user.name,
        nickname=current_user.nickname,
        email=current_user.email,
        customer_rating=current_user.customer_rating,
        executor_rating=current_user.executor_rating,
        balance=current_user.balance,
        phone_verified=current_user.phone_verified,
        admin_verified=current_user.admin_verified
    )

@router.post("/logout")
async def logout():
    return {"message": "Successfully logged out"}

@router.post("/balance/topup")
async def topup_balance(
    amount: float,
    current_user: UserPrivate = Depends(get_current_user)
):
    """Пополнение баланса пользователя (для тестирования)"""
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")
    
    async with AsyncSessionLocal() as session:
        user_service = UserService(session)
        user = await user_service.get_user_by_id(current_user.id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Пополняем баланс
        user.balance += amount
        await session.commit()
        
        return {
            "success": True,
            "message": f"Balance topped up by {amount}",
            "new_balance": user.balance,
            "amount_added": amount
        }
