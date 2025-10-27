"""
Rate limiting для защиты от DDoS и злоупотреблений
Enterprise-level rate limiting
"""
import time
from typing import Dict, Optional
from fastapi import Request, HTTPException, status
from collections import defaultdict, deque
import asyncio
import logging

logger = logging.getLogger(__name__)


class RateLimiter:
    """Rate limiter с sliding window алгоритмом"""
    
    def __init__(self, requests_per_minute: int = 60, window_size: int = 60):
        self.requests_per_minute = requests_per_minute
        self.window_size = window_size
        self.requests: Dict[str, deque] = defaultdict(deque)
        self._lock = asyncio.Lock()
    
    async def is_allowed(self, client_ip: str, endpoint: str = "global") -> bool:
        """Проверка, разрешен ли запрос"""
        key = f"{client_ip}:{endpoint}"
        current_time = time.time()
        
        async with self._lock:
            # Очистка старых запросов
            while self.requests[key] and self.requests[key][0] <= current_time - self.window_size:
                self.requests[key].popleft()
            
            # Проверка лимита
            if len(self.requests[key]) >= self.requests_per_minute:
                return False
            
            # Добавление нового запроса
            self.requests[key].append(current_time)
            return True
    
    async def get_remaining_requests(self, client_ip: str, endpoint: str = "global") -> int:
        """Получение количества оставшихся запросов"""
        key = f"{client_ip}:{endpoint}"
        current_time = time.time()
        
        async with self._lock:
            # Очистка старых запросов
            while self.requests[key] and self.requests[key][0] <= current_time - self.window_size:
                self.requests[key].popleft()
            
            return max(0, self.requests_per_minute - len(self.requests[key]))


class RateLimitMiddleware:
    """Middleware для rate limiting"""
    
    def __init__(self, requests_per_minute: int = 60):
        self.rate_limiter = RateLimiter(requests_per_minute)
        self.requests_per_minute = requests_per_minute
    
    async def __call__(self, request: Request, call_next):
        client_ip = request.client.host
        
        # Проверка rate limit
        if not await self.rate_limiter.is_allowed(client_ip, request.url.path):
            logger.warning(f"Rate limit exceeded for IP: {client_ip}")
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded. Please try again later."
            )
        
        # Добавление заголовков с информацией о rate limit
        remaining = await self.rate_limiter.get_remaining_requests(client_ip, request.url.path)
        
        response = await call_next(request)
        response.headers["X-RateLimit-Limit"] = str(self.requests_per_minute)
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        response.headers["X-RateLimit-Reset"] = str(int(time.time() + 60))
        
        return response


# Глобальный rate limiter
rate_limiter = RateLimiter()
