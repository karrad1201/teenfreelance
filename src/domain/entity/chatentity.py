from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class Chat(BaseModel):
    id: Optional[int] = None
    user1_id: int
    user2_id: int
    order_id: Optional[int] = None
    created_at: Optional[datetime] = None