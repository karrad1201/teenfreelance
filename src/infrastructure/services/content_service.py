#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Сервис для работы с контентом сообщества
"""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_
from sqlalchemy.orm import selectinload
from typing import List, Optional, Dict, Any
from datetime import datetime

from infrastructure.repositiry.db_models import UserORM

# Временная заглушка для ContentORM
class ContentORM:
    def __init__(self, **kwargs):
        for key, value in kwargs.items():
            setattr(self, key, value)
from domain.entity.userentity import UserPrivate
from enum import Enum

# Определяем enums локально
class ContentType(str, Enum):
    NEWS = "news"
    ARTICLE = "article"
    TEST = "test"

class ContentStatus(str, Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"

# ContentORM теперь импортируется из db_models

class ContentService:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_content(
        self,
        title: str,
        content: str,
        content_type: str,
        author_id: int,
        tags: List[str] = None,
        is_published: bool = False
    ) -> ContentORM:
        """Создание нового контента"""
        content_obj = ContentORM(
            title=title,
            content=content,
            type=ContentType(content_type.upper()),
            author_id=author_id,
            tags=tags or [],
            is_published=is_published,
            status=ContentStatus.APPROVED if is_published else ContentStatus.DRAFT,
            published_at=datetime.utcnow() if is_published else None
        )
        
        self.session.add(content_obj)
        await self.session.commit()
        await self.session.refresh(content_obj)
        
        # Загружаем автора
        await self.session.refresh(content_obj, ['author'])
        return content_obj

    async def get_content_by_id(self, content_id: int) -> Optional[ContentORM]:
        """Получение контента по ID"""
        result = await self.session.execute(
            select(ContentORM)
            .options(selectinload(ContentORM.author))
            .where(ContentORM.id == content_id)
        )
        return result.scalar_one_or_none()

    async def get_content_list(
        self,
        content_type: Optional[str] = None,
        status: Optional[str] = None,
        author_id: Optional[int] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
        only_published: bool = True
    ) -> Dict[str, Any]:
        """Получение списка контента с фильтрацией и пагинацией"""
        
        # Базовый запрос
        query = select(ContentORM).options(selectinload(ContentORM.author))
        
        # Фильтры
        conditions = []
        
        if only_published:
            conditions.append(ContentORM.is_published == True)
            conditions.append(ContentORM.status == ContentStatus.APPROVED)
        
        if content_type:
            conditions.append(ContentORM.type == ContentType(content_type.upper()))
        
        if status:
            conditions.append(ContentORM.status == ContentStatus(status.upper()))
        
        if author_id:
            conditions.append(ContentORM.author_id == author_id)
        
        if search:
            search_condition = or_(
                ContentORM.title.ilike(f"%{search}%"),
                ContentORM.content.ilike(f"%{search}%"),
                ContentORM.tags.contains([search])
            )
            conditions.append(search_condition)
        
        if conditions:
            query = query.where(and_(*conditions))
        
        # Подсчет общего количества
        count_query = select(func.count(ContentORM.id))
        if conditions:
            count_query = count_query.where(and_(*conditions))
        
        total_result = await self.session.execute(count_query)
        total = total_result.scalar()
        
        # Пагинация
        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)
        query = query.order_by(ContentORM.created_at.desc())
        
        # Выполнение запроса
        result = await self.session.execute(query)
        content_list = result.scalars().all()
        
        return {
            "content": [item.to_dict() for item in content_list],
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": (total + page_size - 1) // page_size
        }

    async def update_content(
        self,
        content_id: int,
        title: Optional[str] = None,
        content: Optional[str] = None,
        tags: Optional[List[str]] = None,
        is_published: Optional[bool] = None,
        user_id: Optional[int] = None
    ) -> Optional[ContentORM]:
        """Обновление контента"""
        content_obj = await self.get_content_by_id(content_id)
        if not content_obj:
            return None
        
        # Проверка прав на редактирование
        if user_id and content_obj.author_id != user_id:
            # Проверяем, является ли пользователь админом или редактором
            user_result = await self.session.execute(
                select(UserORM).where(UserORM.id == user_id)
            )
            user = user_result.scalar_one_or_none()
            if not user or user.nickname != "admin":
                return None
        
        # Обновление полей
        if title is not None:
            content_obj.title = title
        if content is not None:
            content_obj.content = content
        if tags is not None:
            content_obj.tags = tags
        if is_published is not None:
            content_obj.is_published = is_published
            if is_published and not content_obj.published_at:
                content_obj.published_at = datetime.utcnow()
                content_obj.status = ContentStatus.APPROVED
        
        content_obj.updated_at = datetime.utcnow()
        
        await self.session.commit()
        await self.session.refresh(content_obj)
        return content_obj

    async def delete_content(self, content_id: int, user_id: int) -> bool:
        """Удаление контента"""
        content_obj = await self.get_content_by_id(content_id)
        if not content_obj:
            return False
        
        # Проверка прав на удаление
        if content_obj.author_id != user_id:
            # Проверяем, является ли пользователь админом
            user_result = await self.session.execute(
                select(UserORM).where(UserORM.id == user_id)
            )
            user = user_result.scalar_one_or_none()
            if not user or user.nickname != "admin":
                return False
        
        await self.session.delete(content_obj)
        await self.session.commit()
        return True

    async def increment_views(self, content_id: int) -> bool:
        """Увеличение счетчика просмотров"""
        content_obj = await self.get_content_by_id(content_id)
        if not content_obj:
            return False
        
        content_obj.views += 1
        await self.session.commit()
        return True

    async def toggle_like(self, content_id: int, user_id: int) -> Dict[str, Any]:
        """Переключение лайка (заглушка, в реальном проекте нужна отдельная таблица лайков)"""
        content_obj = await self.get_content_by_id(content_id)
        if not content_obj:
            return {"success": False, "message": "Content not found"}
        
        # В реальном проекте здесь должна быть проверка в таблице лайков
        # Пока просто увеличиваем/уменьшаем счетчик
        content_obj.likes += 1
        await self.session.commit()
        
        return {
            "success": True,
            "message": "Content liked",
            "likes": content_obj.likes
        }

    async def approve_content(self, content_id: int, user_id: int) -> bool:
        """Одобрение контента (только для админов/редакторов)"""
        user_result = await self.session.execute(
            select(UserORM).where(UserORM.id == user_id)
        )
        user = user_result.scalar_one_or_none()
        if not user or user.nickname != "admin":
            return False
        
        content_obj = await self.get_content_by_id(content_id)
        if not content_obj:
            return False
        
        content_obj.status = ContentStatus.APPROVED
        content_obj.is_published = True
        if not content_obj.published_at:
            content_obj.published_at = datetime.utcnow()
        
        await self.session.commit()
        return True

    async def reject_content(self, content_id: int, user_id: int) -> bool:
        """Отклонение контента (только для админов/редакторов)"""
        user_result = await self.session.execute(
            select(UserORM).where(UserORM.id == user_id)
        )
        user = user_result.scalar_one_or_none()
        if not user or user.nickname != "admin":
            return False
        
        content_obj = await self.get_content_by_id(content_id)
        if not content_obj:
            return False
        
        content_obj.status = ContentStatus.REJECTED
        content_obj.is_published = False
        
        await self.session.commit()
        return True
