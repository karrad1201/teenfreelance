from infrastructure.repositiry.db_models import OrderORM, FavoriteOrderORM
from sqlalchemy import select

class OrderRepository:
    def __init__(self, session):
        self.session = session

    async def get_by_id(self, order_id):
        result = await self.session.execute(select(OrderORM).where(OrderORM.id == order_id))
        return result.scalar_one_or_none()

    async def get_user_orders(self, user_id):
        result = await self.session.execute(select(OrderORM).where(OrderORM.customer_id == user_id))
        return result.scalars().all()

    async def increment_responses(self, order):
        order.responses = (order.responses or 0) + 1
        await self.session.commit()

    async def add_favorite(self, user_id, order_id):
        fav = await self.session.execute(select(FavoriteOrderORM).where(FavoriteOrderORM.user_id == user_id, FavoriteOrderORM.order_id == order_id))
        if fav.scalar_one_or_none():
            return  # уже в избранном
        favorite = FavoriteOrderORM(user_id=user_id, order_id=order_id)
        self.session.add(favorite)
        await self.session.commit()
        await self.session.refresh(favorite)
        return favorite

    async def remove_favorite(self, user_id, order_id):
        fav = await self.session.execute(select(FavoriteOrderORM).where(FavoriteOrderORM.user_id == user_id, FavoriteOrderORM.order_id == order_id))
        favorite = fav.scalar_one_or_none()
        if favorite:
            await self.session.delete(favorite)
            await self.session.commit()

    async def get_favorites(self, user_id):
        result = await self.session.execute(select(FavoriteOrderORM).where(FavoriteOrderORM.user_id == user_id))
        return result.scalars().all()

    async def is_favorite(self, user_id, order_id):
        fav = await self.session.execute(select(FavoriteOrderORM).where(FavoriteOrderORM.user_id == user_id, FavoriteOrderORM.order_id == order_id))
        return fav.scalar_one_or_none() is not None

    async def create(self, order_data):
        order = OrderORM(**order_data)
        self.session.add(order)
        await self.session.commit()
        await self.session.refresh(order)
        return order

    async def update(self, order_id, **kwargs):
        order = await self.get_by_id(order_id)
        if order:
            for key, value in kwargs.items():
                if hasattr(order, key):
                    setattr(order, key, value)
            await self.session.commit()
            await self.session.refresh(order)
            return order
        return None

    async def delete(self, order_id):
        order = await self.get_by_id(order_id)
        if order:
            await self.session.delete(order)
            await self.session.commit()
            return True
        return False

    async def get_all(self, limit=50, offset=0):
        result = await self.session.execute(select(OrderORM).limit(limit).offset(offset))
        return result.scalars().all() 