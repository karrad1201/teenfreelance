from __future__ import annotations
from pydantic import BaseModel, Field
from typing import Optional, TYPE_CHECKING
from datetime import datetime
from enum import Enum

if TYPE_CHECKING:
    from orderentity import Order

class UserRole(str, Enum):
    CUSTOMER = 'CUSTOMER'
    EXECUTOR = 'EXECUTOR'
    ADMIN = 'ADMIN'

class UserPrivate(BaseModel):
    id: Optional[int] = None
    name: str = Field(min_length=1, max_length=100)
    nickname: str = Field(min_length=3, max_length=50)
    email: str = Field(pattern=r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    password_hash: str
    specification: str = Field(default="", max_length=200)
    description: str = Field(default="", max_length=500)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    tf_balance: float = Field(default=0.0, ge=0, description="Баланс в TF валюте")
    is_premium: bool = Field(default=False, description="Премиум статус")
    jwt_token: Optional[str] = None
    email_verified: bool = False
    last_login: Optional[datetime] = None
    customer_rating: float = Field(default=0.0, ge=0, le=5)
    executor_rating: float = Field(default=0.0, ge=0, le=5)
    done_count: int = Field(default=0, ge=0)
    taken_count: int = Field(default=0, ge=0)
    phone_number: Optional[str] = Field(default=None, max_length=20)
    phone_verified: bool = False
    admin_verified: bool = False
    role: UserRole = UserRole.CUSTOMER

class UserExecutor(BaseModel):
    id: int
    name: str
    nickname: str
    specification: str
    description: str
    executor_rating: float
    done_count: int
    is_premium: bool
    created_at: datetime

class UserCustomer(BaseModel):
    id: int
    name: str
    nickname: str
    customer_rating: float
    done_count: int
    is_premium: bool
    created_at: datetime

class UserRegistrationDto(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    nickname: str = Field(min_length=3, max_length=50)
    email: str = Field(pattern=r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    password: str = Field(min_length=8, max_length=100)
    specification: str = Field(default="", max_length=200)
    description: str = Field(default="", max_length=500)
    phone: str = Field(default="", max_length=20)

class UserLoginDto(BaseModel):
    nickname: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=8, max_length=100)