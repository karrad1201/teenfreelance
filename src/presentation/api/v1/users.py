from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

from infrastructure.repositiry.base_repository import AsyncSessionLocal
from infrastructure.services.user_service import UserService
from infrastructure.repositiry.db_models import UserORM

# ReviewORM не реализован в db_models.py, используем заглушку
class ReviewORM:
    def __init__(self, **kwargs):
        for key, value in kwargs.items():
            setattr(self, key, value)
from sqlalchemy import select, func
from presentation.api.v1.auth import get_current_user
from domain.entity.userentity import UserPrivate

router = APIRouter(prefix="/users", tags=["Users"])

# Pydantic models
class UserPublicProfile(BaseModel):
    id: int
    name: str
    nickname: str
    email: str
    specification: str
    description: Optional[str] = None
    created_at: datetime
    photo: Optional[str] = None
    balance: float
    tf_balance: float
    phone_verified: bool
    admin_verified: bool
    is_premium: bool
    phone_number: Optional[str] = None
    customer_rating: float
    executor_rating: float
    done_count: int
    taken_count: int
    reviews: Optional[List[dict]] = None

class UsersListResponse(BaseModel):
    users: List[UserPublicProfile]
    total: int
    page: int
    page_size: int

class UserProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=15)
    description: Optional[str] = Field(None, max_length=500)
    specification: Optional[str] = Field(None, max_length=100)

class UserProfileResponse(BaseModel):
    id: int
    name: str
    nickname: str
    email: str
    specification: str
    description: Optional[str]
    photo: Optional[str]
    balance: float
    customer_rating: float
    executor_rating: float
    done_count: int
    taken_count: int
    phone_verified: bool
    admin_verified: bool
    phone_number: Optional[str]
    created_at: datetime

class UserPublicProfile(BaseModel):
    id: int
    name: str
    nickname: str
    specification: str
    description: Optional[str]
    photo: Optional[str]
    customer_rating: float
    executor_rating: float
    done_count: int
    taken_count: int
    phone_verified: bool
    admin_verified: bool
    created_at: datetime
    reviews: List[dict]

class ReviewCreate(BaseModel):
    rate: int = Field(..., ge=1, le=5)
    text: str = Field(..., min_length=3, max_length=150)

class ReviewResponse(BaseModel):
    id: int
    type: str
    rate: int
    text: str
    response: Optional[str]
    sender_id: int
    reviewee_id: int
    order_id: int
    created_at: datetime

@router.get("/profile", response_model=UserProfileResponse)
async def get_profile(current_user: UserPrivate = Depends(get_current_user)):
    return UserProfileResponse(
        id=current_user.id,
        name=current_user.name,
        nickname=current_user.nickname,
        email=current_user.email,
        specification=current_user.specification,
        description=current_user.description,
        photo=getattr(current_user, 'photo', None),
        balance=current_user.balance,
        customer_rating=current_user.customer_rating,
        executor_rating=current_user.executor_rating,
        done_count=getattr(current_user, 'done_count', 0),
        taken_count=getattr(current_user, 'taken_count', 0),
        phone_verified=current_user.phone_verified,
        admin_verified=current_user.admin_verified,
        phone_number=getattr(current_user, 'phone_number', None),
        created_at=current_user.created_at
    )

@router.put("/profile", response_model=UserProfileResponse)
async def update_profile(
    profile_data: UserProfileUpdate,
    current_user: UserPrivate = Depends(get_current_user)
):
    async with AsyncSessionLocal() as session:
        user_service = UserService(session)
        user = await user_service.get_user_by_id(current_user.id)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        if profile_data.name is not None:
            user.name = profile_data.name
        if profile_data.description is not None:
            user.description = profile_data.description
        if profile_data.specification is not None:
            user.specification = profile_data.specification
        
        await session.commit()
        await session.refresh(user)
        
        return UserProfileResponse(
            id=user.id,
            name=user.name,
            nickname=user.nickname,
            email=user.email,
            specification=user.specification,
            description=user.description,
            photo=getattr(user, 'photo', None),
            balance=user.balance,
            customer_rating=user.customer_rating,
            executor_rating=user.executor_rating,
            done_count=getattr(user, 'done_count', 0),
            taken_count=getattr(user, 'taken_count', 0),
            phone_verified=user.phone_verified,
            admin_verified=user.admin_verified,
            phone_number=getattr(user, 'phone_number', None),
            created_at=user.created_at
        )

@router.get("/{nickname}", response_model=UserPublicProfile)
async def get_public_profile(nickname: str):
    async with AsyncSessionLocal() as session:
        user_result = await session.execute(select(UserORM).where(UserORM.nickname == nickname))
        user = user_result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Получаем отзывы
        reviews_result = await session.execute(select(ReviewORM).where(ReviewORM.reviewee_id == user.id))
        reviews = reviews_result.scalars().all()
        
        reviews_data = []
        for review in reviews:
            sender_result = await session.execute(select(UserORM).where(UserORM.id == review.sender_id))
            sender = sender_result.scalar_one_or_none()
            
            reviews_data.append({
                "id": review.id,
                "type": review.type,
                "rate": review.rate,
                "text": review.text,
                "response": review.response,
                "sender_name": sender.name if sender else "",
                "sender_nickname": sender.nickname if sender else "",
                "created_at": review.created_at
            })
        
        return UserPublicProfile(
            id=user.id,
            name=user.name,
            nickname=user.nickname,
            specification=user.specification,
            description=user.description,
            photo=user.photo,
            customer_rating=user.customer_rating,
            executor_rating=user.executor_rating,
            done_count=getattr(user, 'done_count', 0),
            taken_count=getattr(user, 'taken_count', 0),
            phone_verified=user.phone_verified,
            admin_verified=user.admin_verified,
            created_at=user.created_at,
            reviews=reviews_data
        )

@router.get("/", response_model=List[UserPublicProfile])
async def get_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    min_rating: float = Query(3.0, ge=0.0, le=5.0)
):
    async with AsyncSessionLocal() as session:
        # Получаем пользователей с рейтингом выше минимального
        query = select(UserORM).where(UserORM.executor_rating >= min_rating)
        
        # Подсчёт общего количества
        count_query = query.with_only_columns(UserORM.id).order_by(None)
        total_users = (await session.execute(count_query)).scalars().all()
        total_count = len(total_users)
        
        # Пагинация
        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)
        result = await session.execute(query)
        users = result.scalars().all()
        
        users_data = []
        for user in users:
            # Получаем отзывы для каждого пользователя
            reviews_result = await session.execute(select(ReviewORM).where(ReviewORM.reviewee_id == user.id))
            reviews = reviews_result.scalars().all()
            
            reviews_data = []
            for review in reviews:
                sender_result = await session.execute(select(UserORM).where(UserORM.id == review.sender_id))
                sender = sender_result.scalar_one_or_none()
                
                reviews_data.append({
                    "id": review.id,
                    "type": review.type,
                    "rate": review.rate,
                    "text": review.text,
                    "response": review.response,
                    "sender_name": sender.name if sender else "",
                    "sender_nickname": sender.nickname if sender else "",
                    "created_at": review.created_at
                })
            
            users_data.append(UserPublicProfile(
                id=user.id,
                name=user.name,
                nickname=user.nickname,
                specification=user.specification,
                description=user.description,
                photo=user.photo,
                customer_rating=user.customer_rating,
                executor_rating=user.executor_rating,
                done_count=getattr(user, 'done_count', 0),
                taken_count=getattr(user, 'taken_count', 0),
                phone_verified=user.phone_verified,
                admin_verified=user.admin_verified,
                created_at=user.created_at,
                reviews=reviews_data
            ))
        
        return users_data

@router.get("", response_model=List[UserPublicProfile])
async def get_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    specification: Optional[str] = Query(None),
    search: Optional[str] = Query(None)
):
    """Получить список пользователей (публичный эндпоинт)"""
    async with AsyncSessionLocal() as session:
        query = select(UserORM)
        
        # Фильтрация по специализации
        if specification:
            query = query.where(UserORM.specification.ilike(f"%{specification}%"))
        
        # Поиск по имени или никнейму
        if search:
            query = query.where(
                (UserORM.name.ilike(f"%{search}%")) | 
                (UserORM.nickname.ilike(f"%{search}%"))
            )
        
        # Подсчёт общего количества
        count_query = query.with_only_columns(UserORM.id).order_by(None)
        total_users = (await session.execute(count_query)).scalars().all()
        total_count = len(total_users)
        
        # Пагинация
        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)
        result = await session.execute(query)
        users = result.scalars().all()
        
        users_data = []
        for user in users:
            # Получаем отзывы для каждого пользователя
            reviews_result = await session.execute(select(ReviewORM).where(ReviewORM.reviewee_id == user.id))
            reviews = reviews_result.scalars().all()
            
            reviews_data = []
            for review in reviews:
                sender_result = await session.execute(select(UserORM).where(UserORM.id == review.sender_id))
                sender = sender_result.scalar_one_or_none()
                
                reviews_data.append({
                    "id": review.id,
                    "type": review.type,
                    "rate": review.rate,
                    "text": review.text,
                    "response": review.response,
                    "sender_id": review.sender_id,
                    "sender_name": sender.name if sender else "Unknown",
                    "sender_nickname": sender.nickname if sender else "unknown",
                    "created_at": review.created_at
                })
            
            users_data.append(UserPublicProfile(
                id=user.id,
                name=user.name,
                nickname=user.nickname,
                email=user.email,
                specification=user.specification,
                description=user.description,
                created_at=user.created_at,
                photo=user.photo,
                balance=user.balance,
                tf_balance=user.tf_balance,
                phone_verified=user.phone_verified,
                admin_verified=user.admin_verified,
                is_premium=user.is_premium,
                phone_number=user.phone_number,
                customer_rating=user.customer_rating,
                executor_rating=user.executor_rating,
                done_count=getattr(user, 'done_count', 0),
                taken_count=getattr(user, 'taken_count', 0),
                reviews=reviews_data
            ))
        
        return users_data
