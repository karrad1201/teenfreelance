from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, Enum
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

class OrderTypeEnum(enum.Enum):
    FIXED = "FIXED"
    HOURLY = "HOURLY"
    PROJECT = "PROJECT"

class CurrencyTypeEnum(enum.Enum):
    RUB = "RUB"
    USD = "USD"
    EUR = "EUR"

Base = declarative_base()

class UserORM(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    nickname = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    specification = Column(String(200), default="")
    description = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    tf_balance = Column(Float, default=0.0)
    is_premium = Column(Boolean, default=False)
    jwt_token = Column(String(500), nullable=True)
    email_verified = Column(Boolean, default=False)
    last_login = Column(DateTime, nullable=True)
    customer_rating = Column(Float, default=0.0)
    executor_rating = Column(Float, default=0.0)
    done_count = Column(Integer, default=0)
    taken_count = Column(Integer, default=0)
    phone_number = Column(String(20), nullable=True)
    phone_verified = Column(Boolean, default=False)
    admin_verified = Column(Boolean, default=False)
    role = Column(String(20), default="CUSTOMER")

class OrderORM(Base):
    __tablename__ = "orders"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    price = Column(Integer, nullable=False)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    executor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    status = Column(String(20), default="active")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
    deadline = Column(DateTime, nullable=True)
    category_id = Column(Integer, nullable=True)
    priority = Column(String(20), default="LOW")
    completed_at = Column(DateTime, nullable=True)
    
    # Relationships
    customer = relationship("UserORM", foreign_keys=[customer_id])
    executor = relationship("UserORM", foreign_keys=[executor_id])

class FavoriteOrderORM(Base):
    __tablename__ = "favorite_orders"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("UserORM", foreign_keys=[user_id])
    order = relationship("OrderORM", foreign_keys=[order_id])

class CommissionSettingsORM(Base):
    __tablename__ = "commission_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    commission_percentage = Column(Float, default=0.1)  # 10% по умолчанию
    min_commission = Column(Float, default=0.0)
    max_commission = Column(Float, default=1000.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)

class CategoryORM(Base):
    __tablename__ = "categories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class ChatORM(Base):
    __tablename__ = "chats"
    
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    executor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    order = relationship("OrderORM", foreign_keys=[order_id])
    customer = relationship("UserORM", foreign_keys=[customer_id])
    executor = relationship("UserORM", foreign_keys=[executor_id])

class MessageORM(Base):
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True, index=True)
    chat_id = Column(Integer, ForeignKey("chats.id"), nullable=False)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    chat = relationship("ChatORM", foreign_keys=[chat_id])
    sender = relationship("UserORM", foreign_keys=[sender_id])
