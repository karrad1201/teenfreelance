"""
Enterprise-level logging system
Система логирования для мониторинга и отладки
"""
import logging
import sys
import json
from datetime import datetime
from typing import Any, Dict, Optional
from pathlib import Path
from config import settings


class JSONFormatter(logging.Formatter):
    """JSON форматтер для структурированного логирования"""
    
    def format(self, record: logging.LogRecord) -> str:
        log_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "module": record.module,
            "function": record.funcName,
            "line": record.lineno,
        }
        
        # Добавление дополнительных полей
        if hasattr(record, 'user_id'):
            log_entry['user_id'] = record.user_id
        if hasattr(record, 'request_id'):
            log_entry['request_id'] = record.request_id
        if hasattr(record, 'ip_address'):
            log_entry['ip_address'] = record.ip_address
        if hasattr(record, 'endpoint'):
            log_entry['endpoint'] = record.endpoint
        
        # Добавление исключений
        if record.exc_info:
            log_entry['exception'] = self.formatException(record.exc_info)
        
        return json.dumps(log_entry, ensure_ascii=False)


class StructuredLogger:
    """Структурированный логгер для enterprise приложения"""
    
    def __init__(self, name: str = "teenfreelance"):
        self.logger = logging.getLogger(name)
        self.logger.setLevel(getattr(logging, settings.log_level.upper()))
        
        # Создание директории для логов
        log_dir = Path("logs")
        log_dir.mkdir(exist_ok=True)
        
        # Настройка форматтеров
        json_formatter = JSONFormatter()
        simple_formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        
        # Консольный handler
        console_handler = logging.StreamHandler(sys.stdout)
        console_handler.setLevel(logging.INFO)
        console_handler.setFormatter(simple_formatter)
        
        # Файловый handler для всех логов
        file_handler = logging.FileHandler(log_dir / "app.log")
        file_handler.setLevel(logging.DEBUG)
        file_handler.setFormatter(json_formatter)
        
        # Файловый handler для ошибок
        error_handler = logging.FileHandler(log_dir / "errors.log")
        error_handler.setLevel(logging.ERROR)
        error_handler.setFormatter(json_formatter)
        
        # Файловый handler для аудита
        audit_handler = logging.FileHandler(log_dir / "audit.log")
        audit_handler.setLevel(logging.INFO)
        audit_handler.setFormatter(json_formatter)
        
        # Добавление handlers
        self.logger.addHandler(console_handler)
        self.logger.addHandler(file_handler)
        self.logger.addHandler(error_handler)
        self.logger.addHandler(audit_handler)
        
        # Предотвращение дублирования логов
        self.logger.propagate = False
    
    def info(self, message: str, **kwargs):
        """Информационное сообщение"""
        self._log(logging.INFO, message, **kwargs)
    
    def warning(self, message: str, **kwargs):
        """Предупреждение"""
        self._log(logging.WARNING, message, **kwargs)
    
    def error(self, message: str, **kwargs):
        """Ошибка"""
        self._log(logging.ERROR, message, **kwargs)
    
    def critical(self, message: str, **kwargs):
        """Критическая ошибка"""
        self._log(logging.CRITICAL, message, **kwargs)
    
    def debug(self, message: str, **kwargs):
        """Отладочное сообщение"""
        self._log(logging.DEBUG, message, **kwargs)
    
    def audit(self, action: str, user_id: Optional[int] = None, **kwargs):
        """Аудит действий пользователя"""
        audit_logger = logging.getLogger("audit")
        audit_logger.info(f"Audit: {action}", user_id=user_id, **kwargs)
    
    def security(self, event: str, user_id: Optional[int] = None, ip_address: Optional[str] = None, **kwargs):
        """Логирование событий безопасности"""
        security_logger = logging.getLogger("security")
        security_logger.warning(f"Security event: {event}", 
                              user_id=user_id, 
                              ip_address=ip_address, 
                              **kwargs)
    
    def performance(self, operation: str, duration: float, **kwargs):
        """Логирование производительности"""
        perf_logger = logging.getLogger("performance")
        perf_logger.info(f"Performance: {operation}", 
                        duration=duration, 
                        **kwargs)
    
    def _log(self, level: int, message: str, **kwargs):
        """Внутренний метод для логирования"""
        extra = {}
        for key, value in kwargs.items():
            if key in ['user_id', 'request_id', 'ip_address', 'endpoint']:
                extra[key] = value
        
        self.logger.log(level, message, extra=extra)


# Глобальные логгеры
logger = StructuredLogger()
audit_logger = logging.getLogger("audit")
security_logger = logging.getLogger("security")
performance_logger = logging.getLogger("performance")
