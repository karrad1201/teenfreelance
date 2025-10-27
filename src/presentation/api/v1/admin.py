from fastapi import APIRouter, Depends, HTTPException, Query, Form, UploadFile, File
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

from infrastructure.repositiry.base_repository import AsyncSessionLocal
from infrastructure.services.user_service import UserService
from infrastructure.services.order_service import OrderService
from infrastructure.repositiry.db_models import UserORM, OrderORM, MessageORM, CommissionSettingsORM
from sqlalchemy import select, func
from presentation.api.v1.auth import get_current_user
from domain.entity.userentity import UserPrivate

router = APIRouter(prefix="/admin", tags=["Admin"])

# Pydantic models
class AdminStats(BaseModel):
    total_users: int
    total_orders: int
    total_messages: int
    total_contact_requests: int
    active_users_today: int
    orders_today: int

class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=15)
    nickname: Optional[str] = Field(None, min_length=4, max_length=10)
    email: Optional[str] = None
    balance: Optional[float] = Field(None, ge=0)
    customer_rating: Optional[float] = Field(None, ge=0, le=5)
    executor_rating: Optional[float] = Field(None, ge=0, le=5)
    is_support: Optional[bool] = None
    phone_verified: Optional[bool] = None
    admin_verified: Optional[bool] = None

class OrderUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=30)
    description: Optional[str] = Field(None, min_length=1, max_length=250)
    price: Optional[int] = Field(None, ge=400, le=400000)
    status: Optional[str] = None
    executor_id: Optional[int] = None

class CommissionSettings(BaseModel):
    commission_withdraw: float = Field(..., ge=0, le=100)
    commission_customer: float = Field(..., ge=0, le=100)
    commission_executor: float = Field(..., ge=0, le=100)
    commission_post_order: int = Field(..., ge=0)
    commission_response_threshold: int = Field(..., ge=0)
    commission_response_percent: float = Field(..., ge=0, le=100)

class BalanceUpdate(BaseModel):
    user_id: int = Field(..., gt=0)
    amount: float = Field(..., gt=0)
    reason: Optional[str] = Field(None, max_length=100)

# Dependency для проверки админских прав
async def get_admin_user(current_user: UserPrivate = Depends(get_current_user)) -> UserPrivate:
    if current_user.nickname != "admin" and not getattr(current_user, 'is_support', False):
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

@router.get("/stats", response_model=AdminStats)
async def get_admin_stats(admin_user: UserPrivate = Depends(get_admin_user)):
    async with AsyncSessionLocal() as session:
        # Подсчёт общей статистики
        users_count = await session.execute(select(func.count(UserORM.id)))
        total_users = users_count.scalar()
        
        orders_count = await session.execute(select(func.count(OrderORM.id)))
        total_orders = orders_count.scalar()
        
        messages_count = await session.execute(select(func.count(MessageORM.id)))
        total_messages = messages_count.scalar()
        
        # ContactRequestORM не существует, используем 0
        total_contact_requests = 0
        
        # Активные пользователи сегодня (last_login не существует в UserORM)
        active_users_today = 0
        
        # Заказы сегодня
        orders_today = await session.execute(
            select(func.count(OrderORM.id)).where(func.date(OrderORM.created_at) == today)
        )
        orders_today = orders_today.scalar() or 0
        
        return AdminStats(
            total_users=total_users,
            total_orders=total_orders,
            total_messages=total_messages,
            total_contact_requests=total_contact_requests,
            active_users_today=active_users_today,
            orders_today=orders_today
        )

@router.get("/users", response_model=List[dict])
async def get_all_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    admin_user: UserPrivate = Depends(get_admin_user)
):
    async with AsyncSessionLocal() as session:
        query = select(UserORM)
        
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
            users_data.append({
                "id": user.id,
                "name": user.name,
                "nickname": user.nickname,
                "email": user.email,
                "balance": user.balance,
                "customer_rating": user.customer_rating,
                "executor_rating": user.executor_rating,
                "done_count": getattr(user, 'done_count', 0),
                "taken_count": getattr(user, 'taken_count', 0),
                "is_support": getattr(user, 'is_support', False),
                "phone_verified": user.phone_verified,
                "admin_verified": user.admin_verified,
                "created_at": user.created_at,
                "last_login": getattr(user, 'last_login', None)
            })
        
        return users_data

@router.put("/users/{user_id}")
async def update_user(
    user_id: int,
    user_data: UserUpdate,
    admin_user: UserPrivate = Depends(get_admin_user)
):
    async with AsyncSessionLocal() as session:
        user_result = await session.execute(select(UserORM).where(UserORM.id == user_id))
        user = user_result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Обновляем только переданные поля
        if user_data.name is not None:
            user.name = user_data.name
        if user_data.nickname is not None:
            user.nickname = user_data.nickname
        if user_data.email is not None:
            user.email = user_data.email
        if user_data.balance is not None:
            user.balance = user_data.balance
        if user_data.customer_rating is not None:
            user.customer_rating = user_data.customer_rating
        if user_data.executor_rating is not None:
            user.executor_rating = user_data.executor_rating
        if user_data.is_support is not None:
            user.is_support = user_data.is_support
        if user_data.phone_verified is not None:
            user.phone_verified = user_data.phone_verified
        if user_data.admin_verified is not None:
            user.admin_verified = user_data.admin_verified
        
        await session.commit()
        
        return {"success": True, "message": "User updated successfully"}

@router.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    admin_user: UserPrivate = Depends(get_admin_user)
):
    async with AsyncSessionLocal() as session:
        user_result = await session.execute(select(UserORM).where(UserORM.id == user_id))
        user = user_result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        await session.delete(user)
        await session.commit()
        
        return {"success": True, "message": "User deleted successfully"}

@router.get("/orders", response_model=List[dict])
async def get_all_orders(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    admin_user: UserPrivate = Depends(get_admin_user)
):
    async with AsyncSessionLocal() as session:
        query = select(OrderORM)
        
        # Подсчёт общего количества
        count_query = query.with_only_columns(OrderORM.id).order_by(None)
        total_orders = (await session.execute(count_query)).scalars().all()
        total_count = len(total_orders)
        
        # Пагинация
        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)
        result = await session.execute(query)
        orders = result.scalars().all()
        
        orders_data = []
        for order in orders:
            customer_result = await session.execute(select(UserORM).where(UserORM.id == order.customer_id))
            customer = customer_result.scalar_one_or_none()
            
            executor_result = await session.execute(select(UserORM).where(UserORM.id == order.executor_id))
            executor = executor_result.scalar_one_or_none()
            
            orders_data.append({
                "id": order.id,
                "title": order.title,
                "description": order.description,
                "price": order.price,
                "term": order.term,
                "status": order.status,
                "priority": order.priority,
                "responses": order.responses,
                "created_at": order.created_at,
                "customer_id": order.customer_id,
                "customer_name": customer.name if customer else "",
                "customer_nickname": customer.nickname if customer else "",
                "executor_id": order.executor_id,
                "executor_name": executor.name if executor else "",
                "executor_nickname": executor.nickname if executor else ""
            })
        
        return orders_data

@router.put("/orders/{order_id}")
async def update_order(
    order_id: int,
    order_data: OrderUpdate,
    admin_user: UserPrivate = Depends(get_admin_user)
):
    async with AsyncSessionLocal() as session:
        order_result = await session.execute(select(OrderORM).where(OrderORM.id == order_id))
        order = order_result.scalar_one_or_none()
        
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Обновляем только переданные поля
        if order_data.title is not None:
            order.title = order_data.title
        if order_data.description is not None:
            order.description = order_data.description
        if order_data.price is not None:
            order.price = order_data.price
        if order_data.status is not None:
            order.status = order_data.status
        if order_data.executor_id is not None:
            order.executor_id = order_data.executor_id
        
        await session.commit()
        
        return {"success": True, "message": "Order updated successfully"}

@router.delete("/orders/{order_id}")
async def delete_order(
    order_id: int,
    admin_user: UserPrivate = Depends(get_admin_user)
):
    async with AsyncSessionLocal() as session:
        order_result = await session.execute(select(OrderORM).where(OrderORM.id == order_id))
        order = order_result.scalar_one_or_none()
        
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        await session.delete(order)
        await session.commit()
        
        return {"success": True, "message": "Order deleted successfully"}

@router.get("/commission", response_model=CommissionSettings)
async def get_commission_settings(admin_user: UserPrivate = Depends(get_admin_user)):
    async with AsyncSessionLocal() as session:
        order_service = OrderService(session)
        commission = await order_service.get_commission_settings(session) or {}
        
        return CommissionSettings(
            commission_withdraw=commission.get('commission_withdraw', 3.0),
            commission_customer=commission.get('commission_customer', 10.0),
            commission_executor=commission.get('commission_executor', 5.0),
            commission_post_order=commission.get('commission_post_order', 200),
            commission_response_threshold=commission.get('commission_response_threshold', 5000),
            commission_response_percent=commission.get('commission_response_percent', 1.0)
        )

@router.put("/commission")
async def update_commission_settings(
    settings: CommissionSettings,
    admin_user: UserPrivate = Depends(get_admin_user)
):
    async with AsyncSessionLocal() as session:
        order_service = OrderService(session)
        await order_service.set_commission_settings(
            session,
            commission_withdraw=settings.commission_withdraw,
            commission_customer=settings.commission_customer,
            commission_executor=settings.commission_executor,
            commission_post_order=settings.commission_post_order,
            commission_response_threshold=settings.commission_response_threshold,
            commission_response_percent=settings.commission_response_percent
        )
        
        return {"success": True, "message": "Commission settings updated successfully"}

# ContactRequestORM не существует, поэтому эти эндпоинты отключены

@router.post("/balance/add")
async def add_user_balance(
    balance_data: BalanceUpdate,
    admin_user: UserPrivate = Depends(get_admin_user)
):
    """Пополнение баланса пользователя (только для админов)"""
    async with AsyncSessionLocal() as session:
        user_service = UserService(session)
        
        # Получаем пользователя
        user = await user_service.get_user_by_id(balance_data.user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Пополняем баланс
        user.balance += balance_data.amount
        await session.commit()
        
        return {
            "success": True,
            "message": f"Balance updated successfully",
            "user_id": balance_data.user_id,
            "new_balance": user.balance,
            "amount_added": balance_data.amount,
            "reason": balance_data.reason
        }
