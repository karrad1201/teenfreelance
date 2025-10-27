"""
Репозиторий заказов для MariaDB
Enterprise-level repository implementation
"""
from typing import List, Optional, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete, func, and_, or_, desc
from sqlalchemy.orm import selectinload
from datetime import datetime

from domain.interfaces.repositories import (
    IOrderRepository, OrderCreateDto, OrderUpdateDto, OrderFilterDto,
    OrderStatus, OrderPriority
)
from infrastructure.repositiry.db_models import Order as OrderModel
from infrastructure.monitoring.logger import logger


class OrderRepository(IOrderRepository):
    """Репозиторий заказов с кэшированием"""
    
    def __init__(self, db_session: AsyncSession):
        self.db = db_session
        self.cache_prefix = "order:"
    
    async def create(self, order_data: OrderCreateDto) -> int:
        """Создание заказа"""
        try:
            order = OrderModel(
                title=order_data.title,
                description=order_data.description,
                price=order_data.price,
                category=order_data.category,
                deadline=order_data.deadline,
                customer_id=order_data.customer_id,
                priority=order_data.priority.value,
                status=OrderStatus.DRAFT.value,
                tags=','.join(order_data.tags) if order_data.tags else '',
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            
            self.db.add(order)
            await self.db.commit()
            await self.db.refresh(order)
            
            logger.info(f"Order created: {order.id}", order_id=order.id, customer_id=order_data.customer_id)
            return order.id
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Order creation failed: {e}", error=str(e))
            raise
    
    async def get_by_id(self, order_id: int) -> Optional[Dict[str, Any]]:
        """Получение заказа по ID"""
        try:
            cache_key = f"{self.cache_prefix}id:{order_id}"
            from infrastructure.cache.memory_cache import memory_cache
            cached_order = memory_cache.get(cache_key)
            if cached_order:
                return cached_order
            
            result = await self.db.execute(
                select(OrderModel).where(OrderModel.id == order_id)
            )
            order = result.scalar_one_or_none()
            
            if not order:
                return None
            
            order_dict = self._model_to_dict(order)
            
            # Кэширование на 30 минут
            memory_cache.set(cache_key, order_dict, ttl=1800)
            
            return order_dict
            
        except Exception as e:
            logger.error(f"Get order by ID failed: {e}", order_id=order_id, error=str(e))
            raise
    
    async def update(self, order_id: int, order_data: OrderUpdateDto) -> bool:
        """Обновление заказа"""
        try:
            update_data = {}
            
            if order_data.title is not None:
                update_data['title'] = order_data.title
            if order_data.description is not None:
                update_data['description'] = order_data.description
            if order_data.price is not None:
                update_data['price'] = order_data.price
            if order_data.category is not None:
                update_data['category'] = order_data.category
            if order_data.deadline is not None:
                update_data['deadline'] = order_data.deadline
            if order_data.priority is not None:
                update_data['priority'] = order_data.priority.value
            if order_data.tags is not None:
                update_data['tags'] = ','.join(order_data.tags)
            
            if not update_data:
                return True
            
            update_data['updated_at'] = datetime.utcnow()
            
            result = await self.db.execute(
                update(OrderModel)
                .where(OrderModel.id == order_id)
                .values(**update_data)
            )
            
            await self.db.commit()
            
            if result.rowcount > 0:
                self._clear_order_cache(order_id)
                logger.info(f"Order updated: {order_id}", order_id=order_id)
                return True
            
            return False
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Order update failed: {e}", order_id=order_id, error=str(e))
            raise
    
    async def delete(self, order_id: int) -> bool:
        """Удаление заказа (мягкое удаление)"""
        try:
            result = await self.db.execute(
                update(OrderModel)
                .where(OrderModel.id == order_id)
                .values(
                    status=OrderStatus.ARCHIVED.value,
                    deleted_at=datetime.utcnow(),
                    updated_at=datetime.utcnow()
                )
            )
            
            await self.db.commit()
            
            if result.rowcount > 0:
                self._clear_order_cache(order_id)
                logger.info(f"Order deleted: {order_id}", order_id=order_id)
                return True
            
            return False
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Order delete failed: {e}", order_id=order_id, error=str(e))
            raise
    
    async def get_by_customer(self, customer_id: int, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        """Получение заказов заказчика"""
        try:
            result = await self.db.execute(
                select(OrderModel)
                .where(
                    and_(
                        OrderModel.customer_id == customer_id,
                        OrderModel.deleted_at.is_(None)
                    )
                )
                .order_by(desc(OrderModel.created_at))
                .limit(limit)
                .offset(offset)
            )
            orders = result.scalars().all()
            
            return [self._model_to_dict(order) for order in orders]
            
        except Exception as e:
            logger.error(f"Get orders by customer failed: {e}", customer_id=customer_id, error=str(e))
            raise
    
    async def get_by_executor(self, executor_id: int, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        """Получение заказов исполнителя"""
        try:
            result = await self.db.execute(
                select(OrderModel)
                .where(
                    and_(
                        OrderModel.executor_id == executor_id,
                        OrderModel.deleted_at.is_(None)
                    )
                )
                .order_by(desc(OrderModel.created_at))
                .limit(limit)
                .offset(offset)
            )
            orders = result.scalars().all()
            
            return [self._model_to_dict(order) for order in orders]
            
        except Exception as e:
            logger.error(f"Get orders by executor failed: {e}", executor_id=executor_id, error=str(e))
            raise
    
    async def search(self, filters: OrderFilterDto, limit: int = 20, offset: int = 0) -> List[Dict[str, Any]]:
        """Поиск заказов по фильтрам"""
        try:
            query = select(OrderModel).where(OrderModel.deleted_at.is_(None))
            
            # Применение фильтров
            if filters.status:
                query = query.where(OrderModel.status == filters.status.value)
            
            if filters.category:
                query = query.where(OrderModel.category == filters.category)
            
            if filters.min_price is not None:
                query = query.where(OrderModel.price >= filters.min_price)
            
            if filters.max_price is not None:
                query = query.where(OrderModel.price <= filters.max_price)
            
            if filters.priority:
                query = query.where(OrderModel.priority == filters.priority.value)
            
            if filters.customer_id:
                query = query.where(OrderModel.customer_id == filters.customer_id)
            
            if filters.executor_id:
                query = query.where(OrderModel.executor_id == filters.executor_id)
            
            if filters.created_after:
                query = query.where(OrderModel.created_at >= filters.created_after)
            
            if filters.created_before:
                query = query.where(OrderModel.created_at <= filters.created_before)
            
            if filters.tags:
                # Поиск по тегам (простая реализация)
                tag_conditions = []
                for tag in filters.tags:
                    tag_conditions.append(OrderModel.tags.ilike(f'%{tag}%'))
                query = query.where(or_(*tag_conditions))
            
            # Сортировка
            query = query.order_by(desc(OrderModel.created_at))
            
            # Пагинация
            query = query.limit(limit).offset(offset)
            
            result = await self.db.execute(query)
            orders = result.scalars().all()
            
            return [self._model_to_dict(order) for order in orders]
            
        except Exception as e:
            logger.error(f"Order search failed: {e}", filters=filters.dict(), error=str(e))
            raise
    
    async def assign_executor(self, order_id: int, executor_id: int) -> bool:
        """Назначение исполнителя на заказ"""
        try:
            result = await self.db.execute(
                update(OrderModel)
                .where(OrderModel.id == order_id)
                .values(
                    executor_id=executor_id,
                    status=OrderStatus.IN_PROGRESS.value,
                    updated_at=datetime.utcnow()
                )
            )
            
            await self.db.commit()
            
            if result.rowcount > 0:
                self._clear_order_cache(order_id)
                logger.info(f"Executor assigned: {executor_id} to order {order_id}", 
                          order_id=order_id, executor_id=executor_id)
                return True
            
            return False
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Assign executor failed: {e}", order_id=order_id, executor_id=executor_id, error=str(e))
            raise
    
    async def update_status(self, order_id: int, status: OrderStatus) -> bool:
        """Обновление статуса заказа"""
        try:
            result = await self.db.execute(
                update(OrderModel)
                .where(OrderModel.id == order_id)
                .values(
                    status=status.value,
                    updated_at=datetime.utcnow()
                )
            )
            
            await self.db.commit()
            
            if result.rowcount > 0:
                self._clear_order_cache(order_id)
                logger.info(f"Order status updated: {order_id} to {status.value}", 
                          order_id=order_id, status=status.value)
                return True
            
            return False
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Update order status failed: {e}", order_id=order_id, status=status.value, error=str(e))
            raise
    
    async def get_popular_categories(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Получение популярных категорий"""
        try:
            cache_key = f"{self.cache_prefix}popular_categories"
            from infrastructure.cache.memory_cache import memory_cache
            cached_categories = memory_cache.get(cache_key)
            if cached_categories:
                return cached_categories
            
            result = await self.db.execute(
                select(
                    OrderModel.category,
                    func.count(OrderModel.id).label('count')
                )
                .where(OrderModel.deleted_at.is_(None))
                .group_by(OrderModel.category)
                .order_by(desc('count'))
                .limit(limit)
            )
            
            categories = [
                {"category": row.category, "count": row.count}
                for row in result
            ]
            
            # Кэширование на 1 час
            memory_cache.set(cache_key, categories, ttl=3600)
            
            return categories
            
        except Exception as e:
            logger.error(f"Get popular categories failed: {e}", error=str(e))
            raise
    
    async def get_stats(self) -> Dict[str, Any]:
        """Получение статистики заказов"""
        try:
            cache_key = f"{self.cache_prefix}stats"
            from infrastructure.cache.memory_cache import memory_cache
            cached_stats = memory_cache.get(cache_key)
            if cached_stats:
                return cached_stats
            
            # Общее количество заказов
            total_result = await self.db.execute(
                select(func.count(OrderModel.id))
                .where(OrderModel.deleted_at.is_(None))
            )
            total_orders = total_result.scalar()
            
            # Заказы по статусам
            status_result = await self.db.execute(
                select(
                    OrderModel.status,
                    func.count(OrderModel.id).label('count')
                )
                .where(OrderModel.deleted_at.is_(None))
                .group_by(OrderModel.status)
            )
            
            status_stats = {
                row.status: row.count
                for row in status_result
            }
            
            # Средняя цена
            avg_price_result = await self.db.execute(
                select(func.avg(OrderModel.price))
                .where(OrderModel.deleted_at.is_(None))
            )
            avg_price = avg_price_result.scalar() or 0
            
            stats = {
                "total_orders": total_orders,
                "status_breakdown": status_stats,
                "average_price": float(avg_price),
                "generated_at": datetime.utcnow().isoformat()
            }
            
            # Кэширование на 30 минут
            memory_cache.set(cache_key, stats, ttl=1800)
            
            return stats
            
        except Exception as e:
            logger.error(f"Get order stats failed: {e}", error=str(e))
            raise
    
    def _model_to_dict(self, order: OrderModel) -> Dict[str, Any]:
        """Преобразование модели в словарь"""
        return {
            "id": order.id,
            "title": order.title,
            "description": order.description,
            "price": float(order.price),
            "category": order.category,
            "deadline": order.deadline.isoformat() if order.deadline else None,
            "customer_id": order.customer_id,
            "executor_id": order.executor_id,
            "priority": order.priority,
            "status": order.status,
            "tags": order.tags.split(',') if order.tags else [],
            "created_at": order.created_at.isoformat() if order.created_at else None,
            "updated_at": order.updated_at.isoformat() if order.updated_at else None,
            "deleted_at": order.deleted_at.isoformat() if order.deleted_at else None
        }
    
    def _clear_order_cache(self, order_id: int):
        """Очистка кэша заказа"""
        from infrastructure.cache.memory_cache import memory_cache
        
        memory_cache.delete(f"{self.cache_prefix}id:{order_id}")
        # Очистка кэша популярных категорий и статистики
        memory_cache.delete(f"{self.cache_prefix}popular_categories")
        memory_cache.delete(f"{self.cache_prefix}stats")



