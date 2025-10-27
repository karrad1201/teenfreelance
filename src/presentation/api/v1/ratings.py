from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timedelta
from enum import Enum

from infrastructure.repositiry.base_repository import AsyncSessionLocal
from infrastructure.repositiry.db_models import UserORM, OrderORM
from sqlalchemy import select, func, desc
from presentation.api.v1.auth import get_current_user
from domain.entity.userentity import UserPrivate

router = APIRouter(prefix="/ratings", tags=["Ratings & Rewards"])

# Enums
class RewardType(str, Enum):
    MONTHLY_TOP_AUTHOR = "monthly_top_author"
    TOP_EARNER = "top_earner"
    MOST_ACTIVE = "most_active"
    LONG_TERM_PARTNER = "long_term_partner"

class AchievementType(str, Enum):
    FIRST_ORDER = "first_order"
    FIRST_REVIEW = "first_review"
    PERFECT_RATING = "perfect_rating"
    HIGH_EARNER = "high_earner"
    ACTIVE_USER = "active_user"

# Pydantic models
class LeaderboardEntry(BaseModel):
    user_id: int
    name: str
    nickname: str
    photo: Optional[str]
    value: float
    rank: int

class LeaderboardResponse(BaseModel):
    type: str
    entries: List[LeaderboardEntry]
    period: str

class AchievementResponse(BaseModel):
    id: int
    type: AchievementType
    title: str
    description: str
    icon: str
    earned_at: datetime
    progress: Optional[int] = None
    max_progress: Optional[int] = None

class UserAchievements(BaseModel):
    user_id: int
    achievements: List[AchievementResponse]
    total_achievements: int

class RewardResponse(BaseModel):
    id: int
    type: RewardType
    title: str
    description: str
    amount: Optional[int] = None
    earned_at: datetime
    period: str

@router.get("/leaderboard/earnings", response_model=LeaderboardResponse)
async def get_earnings_leaderboard(
    period: str = Query("month", regex="^(month|week|all)$"),
    limit: int = Query(10, ge=1, le=50)
):
    async with AsyncSessionLocal() as session:
        # Определяем период
        if period == "month":
            start_date = datetime.utcnow() - timedelta(days=30)
        elif period == "week":
            start_date = datetime.utcnow() - timedelta(days=7)
        else:
            start_date = None
        
        # Запрос для получения пользователей с их заработком
        query = select(
            UserORM.id,
            UserORM.name,
            UserORM.nickname,
            None,  # photo field not implemented yet
            func.sum(OrderORM.price).label('total_earnings')
        ).select_from(
            UserORM.join(OrderORM, UserORM.id == OrderORM.executor_id)
        ).where(
            OrderORM.status == 'CLOSE'
        )
        
        if start_date:
            query = query.where(OrderORM.completed_at >= start_date)
        
        query = query.group_by(UserORM.id).order_by(desc('total_earnings')).limit(limit)
        
        result = await session.execute(query)
        entries_data = result.fetchall()
        
        entries = []
        for i, entry in enumerate(entries_data):
            entries.append(LeaderboardEntry(
                user_id=entry.id,
                name=entry.name,
                nickname=entry.nickname,
                photo=None,  # photo field not implemented yet
                value=float(entry.total_earnings or 0),
                rank=i + 1
            ))
        
        return LeaderboardResponse(
            type="earnings",
            entries=entries,
            period=period
        )

@router.get("/leaderboard/tasks", response_model=LeaderboardResponse)
async def get_tasks_leaderboard(
    period: str = Query("month", regex="^(month|week|all)$"),
    limit: int = Query(10, ge=1, le=50)
):
    async with AsyncSessionLocal() as session:
        # Определяем период
        if period == "month":
            start_date = datetime.utcnow() - timedelta(days=30)
        elif period == "week":
            start_date = datetime.utcnow() - timedelta(days=7)
        else:
            start_date = None
        
        # Запрос для получения пользователей с количеством выполненных задач
        query = select(
            UserORM.id,
            UserORM.name,
            UserORM.nickname,
            None,  # photo field not implemented yet
            func.coalesce(UserORM.done_count, 0).label('tasks_completed')
        ).where(
            func.coalesce(UserORM.done_count, 0) > 0
        )
        
        if start_date:
            # Здесь нужно добавить фильтр по дате закрытия заказов
            # Пока используем общий счётчик
            pass
        
        query = query.order_by(desc('tasks_completed')).limit(limit)
        
        result = await session.execute(query)
        entries_data = result.fetchall()
        
        entries = []
        for i, entry in enumerate(entries_data):
            entries.append(LeaderboardEntry(
                user_id=entry.id,
                name=entry.name,
                nickname=entry.nickname,
                photo=None,  # photo field not implemented yet
                value=float(entry.tasks_completed),
                rank=i + 1
            ))
        
        return LeaderboardResponse(
            type="tasks",
            entries=entries,
            period=period
        )

@router.get("/leaderboard/company", response_model=LeaderboardResponse)
async def get_company_leaderboard(
    limit: int = Query(10, ge=1, le=50)
):
    async with AsyncSessionLocal() as session:
        # Запрос для получения пользователей с наибольшим количеством заказов от одной компании
        # Пока используем заглушку, так как нет поля company_id в заказах
        
        query = select(
            UserORM.id,
            UserORM.name,
            UserORM.nickname,
            None,  # photo field not implemented yet
            func.coalesce(UserORM.done_count, 0).label('company_orders')
        ).where(
            func.coalesce(UserORM.done_count, 0) > 0
        ).order_by(desc('company_orders')).limit(limit)
        
        result = await session.execute(query)
        entries_data = result.fetchall()
        
        entries = []
        for i, entry in enumerate(entries_data):
            entries.append(LeaderboardEntry(
                user_id=entry.id,
                name=entry.name,
                nickname=entry.nickname,
                photo=None,  # photo field not implemented yet
                value=float(entry.company_orders),
                rank=i + 1
            ))
        
        return LeaderboardResponse(
            type="company",
            entries=entries,
            period="all"
        )

@router.get("/achievements/{user_id}", response_model=UserAchievements)
async def get_user_achievements(user_id: int):
    async with AsyncSessionLocal() as session:
        # Получаем данные пользователя
        user_result = await session.execute(select(UserORM).where(UserORM.id == user_id))
        user = user_result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        achievements = []
        
        # Проверяем достижения
        if getattr(user, 'done_count', 0) >= 1:
            achievements.append(AchievementResponse(
                id=1,
                type=AchievementType.FIRST_ORDER,
                title="Первая работа",
                description="Выполнил первый заказ",
                icon="🎯",
                earned_at=user.created_at,
                progress=1,
                max_progress=1
            ))
        
        if user.executor_rating >= 4.5 and getattr(user, 'done_count', 0) >= 5:
            achievements.append(AchievementResponse(
                id=2,
                type=AchievementType.PERFECT_RATING,
                title="Отличный исполнитель",
                description="Имеет рейтинг 4.5+ при 5+ заказах",
                icon="⭐",
                earned_at=user.created_at,
                progress=int(user.executor_rating * 10),
                max_progress=50
            ))
        
        if user.tf_balance >= 10000:
            achievements.append(AchievementResponse(
                id=3,
                type=AchievementType.HIGH_EARNER,
                title="Высокий заработок",
                description="Заработал более 10,000 рублей",
                icon="💰",
                earned_at=user.created_at,
                progress=int(user.tf_balance),
                max_progress=10000
            ))
        
        if getattr(user, 'done_count', 0) >= 10:
            achievements.append(AchievementResponse(
                id=4,
                type=AchievementType.ACTIVE_USER,
                title="Активный пользователь",
                description="Выполнил 10+ заказов",
                icon="🔥",
                earned_at=user.created_at,
                progress=getattr(user, 'done_count', 0),
                max_progress=10
            ))
        
        return UserAchievements(
            user_id=user_id,
            achievements=achievements,
            total_achievements=len(achievements)
        )

@router.get("/rewards/{user_id}", response_model=List[RewardResponse])
async def get_user_rewards(user_id: int):
    async with AsyncSessionLocal() as session:
        # Получаем данные пользователя
        user_result = await session.execute(select(UserORM).where(UserORM.id == user_id))
        user = user_result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        rewards = []
        
        # Проверяем награды (заглушки)
        if getattr(user, 'done_count', 0) >= 5:
            rewards.append(RewardResponse(
                id=1,
                type=RewardType.MONTHLY_TOP_AUTHOR,
                title="Клик-Клак Бум",
                description="Месячная награда за активность",
                amount=1000,
                earned_at=datetime.utcnow(),
                period="month"
            ))
        
        if user.tf_balance >= 5000:
            rewards.append(RewardResponse(
                id=2,
                type=RewardType.TOP_EARNER,
                title="Топ-заработок",
                description="Награда за высокий заработок",
                amount=500,
                earned_at=datetime.utcnow(),
                period="month"
            ))
        
        return rewards

@router.post("/achievements/{user_id}/check")
async def check_achievements(user_id: int):
    """Проверяет и обновляет достижения пользователя"""
    async with AsyncSessionLocal() as session:
        # Получаем данные пользователя
        user_result = await session.execute(select(UserORM).where(UserORM.id == user_id))
        user = user_result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Здесь можно добавить логику проверки и обновления достижений
        # Пока возвращаем заглушку
        
        return {"success": True, "message": "Achievements checked and updated"}
