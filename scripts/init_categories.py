#!/usr/bin/env python3
"""
Скрипт для инициализации категорий заказов
"""

import asyncio
import sys
import os

# Добавляем корневую директорию в путь
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from infrastructure.repositiry.base_repository import AsyncSessionLocal
from infrastructure.repositiry.db_models import CategoryORM

async def init_categories():
    """Инициализация категорий"""
    async with AsyncSessionLocal() as session:
        # Основные категории
        categories = [
            # IT и программирование
            {"name": "Веб-разработка", "description": "Создание сайтов и веб-приложений", "icon": "🌐"},
            {"name": "Мобильная разработка", "description": "Разработка мобильных приложений", "icon": "📱"},
            {"name": "Программирование", "description": "Различные языки программирования", "icon": "💻"},
            {"name": "Базы данных", "description": "Работа с базами данных", "icon": "🗄️"},
            {"name": "DevOps", "description": "Развертывание и настройка серверов", "icon": "⚙️"},
            {"name": "Кибербезопасность", "description": "Безопасность и защита данных", "icon": "🔒"},
            
            # Дизайн и творчество
            {"name": "Графический дизайн", "description": "Логотипы, баннеры, иллюстрации", "icon": "🎨"},
            {"name": "UI/UX дизайн", "description": "Дизайн интерфейсов и пользовательского опыта", "icon": "🎯"},
            {"name": "Веб-дизайн", "description": "Дизайн сайтов и веб-интерфейсов", "icon": "🖥️"},
            {"name": "Фотография", "description": "Фотосъемка и обработка фотографий", "icon": "📸"},
            {"name": "Видеомонтаж", "description": "Создание и редактирование видео", "icon": "🎬"},
            {"name": "Анимация", "description": "2D и 3D анимация", "icon": "🎭"},
            
            # Образование и репетиторство
            {"name": "Математика", "description": "Репетиторство по математике", "icon": "📐"},
            {"name": "Физика", "description": "Репетиторство по физике", "icon": "⚡"},
            {"name": "Химия", "description": "Репетиторство по химии", "icon": "🧪"},
            {"name": "Информатика", "description": "Репетиторство по информатике", "icon": "💻"},
            {"name": "Английский язык", "description": "Изучение английского языка", "icon": "🇬🇧"},
            {"name": "Русский язык", "description": "Репетиторство по русскому языку", "icon": "🇷🇺"},
            {"name": "История", "description": "Репетиторство по истории", "icon": "📚"},
            {"name": "Литература", "description": "Репетиторство по литературе", "icon": "📖"},
            
            # Письменные работы
            {"name": "Эссе и сочинения", "description": "Написание эссе и сочинений", "icon": "✍️"},
            {"name": "Курсовые работы", "description": "Написание курсовых работ", "icon": "📝"},
            {"name": "Дипломные работы", "description": "Написание дипломных работ", "icon": "🎓"},
            {"name": "Рефераты", "description": "Написание рефератов", "icon": "📄"},
            {"name": "Переводы", "description": "Перевод текстов", "icon": "🌍"},
            {"name": "Копирайтинг", "description": "Написание текстов для сайтов", "icon": "✏️"},
            
            # Бизнес и маркетинг
            {"name": "Маркетинг", "description": "Продвижение и реклама", "icon": "📈"},
            {"name": "SMM", "description": "Ведение социальных сетей", "icon": "📱"},
            {"name": "Контент-менеджмент", "description": "Создание и управление контентом", "icon": "📝"},
            {"name": "Аналитика", "description": "Анализ данных и отчеты", "icon": "📊"},
            {"name": "Презентации", "description": "Создание презентаций", "icon": "📊"},
            
            # Творческие работы
            {"name": "Музыка", "description": "Создание и обработка музыки", "icon": "🎵"},
            {"name": "Рисование", "description": "Художественные работы", "icon": "🖌️"},
            {"name": "Рукоделие", "description": "Вязание, шитье, поделки", "icon": "🧵"},
            {"name": "3D моделирование", "description": "Создание 3D моделей", "icon": "🎨"},
            
            # Услуги
            {"name": "Организация мероприятий", "description": "Планирование и проведение событий", "icon": "🎉"},
            {"name": "Консультации", "description": "Консультационные услуги", "icon": "💡"},
            {"name": "Исследования", "description": "Проведение исследований", "icon": "🔬"},
            {"name": "Тестирование", "description": "Тестирование программ и приложений", "icon": "🧪"},
            
            # Другие
            {"name": "Другое", "description": "Прочие услуги", "icon": "🔧"}
        ]
        
        for cat_data in categories:
            # Проверяем, существует ли категория
            existing = await session.get(CategoryORM, {"name": cat_data["name"]})
            if not existing:
                category = CategoryORM(**cat_data)
                session.add(category)
                print(f"Добавлена категория: {cat_data['name']}")
            else:
                print(f"Категория уже существует: {cat_data['name']}")
        
        await session.commit()
        print("Категории успешно инициализированы!")

if __name__ == "__main__":
    asyncio.run(init_categories())



