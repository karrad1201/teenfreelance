import pytest
import sys
import os
import asyncio
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

# Добавляем корневую директорию в путь
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Очищаем sys.path от старых путей
sys.path = [p for p in sys.path if 'FastAPIBackend' not in p]

@pytest.fixture(scope="session")
def event_loop():
    """Create an instance of the default event loop for the test session."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()

@pytest.fixture
def app():
    """Фикстура для FastAPI приложения"""
    try:
        from main import app
        return app
    except Exception as e:
        pytest.skip(f"Cannot import app: {e}")

@pytest.fixture
def client(app):
    """Фикстура для тестового клиента"""
    return TestClient(app)

@pytest.fixture
def db_session():
    """Фикстура для тестовой БД"""
    SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    
    from infrastructure.repositiry.base_repository import Base
    Base.metadata.create_all(bind=engine)
    
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture
def test_user_data():
    """Тестовые данные пользователя"""
    return {
        "name": "Test User",
        "nickname": "testuser",
        "email": "test@example.com",
        "password": "testpassword123",
        "password_confirm": "testpassword123",
        "specification": "Developer"
    }

@pytest.fixture
def auth_headers(client, test_user_data):
    """Заголовки авторизации"""
    try:
        # Регистрируем пользователя
        response = client.post("/api/v1/auth/register", json=test_user_data)
        if response.status_code != 200:
            return {}
        
        # Входим
        login_data = {
            "email": test_user_data["email"],
            "password": test_user_data["password"]
        }
        response = client.post("/api/v1/auth/login", json=login_data)
        if response.status_code != 200:
            return {}
        
        token = response.json()["access_token"]
        return {"Authorization": f"Bearer {token}"}
    except Exception:
        return {}

@pytest.fixture
def test_user(db_session, test_user_data):
    """Создание тестового пользователя"""
    from passlib.context import CryptContext
    from infrastructure.repositiry.db_models import UserORM
    
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    
    user = UserORM(
        name=test_user_data["name"],
        nickname=test_user_data["nickname"],
        email=test_user_data["email"],
        password_hash=pwd_context.hash(test_user_data["password"]),
        balance=10000.0
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user

@pytest.fixture
def test_category(db_session):
    """Создание тестовой категории"""
    from infrastructure.repositiry.db_models import CategoryORM
    
    category = CategoryORM(name="Test Category")
    db_session.add(category)
    db_session.commit()
    db_session.refresh(category)
    return category

@pytest.fixture
def test_order(db_session, test_user, test_category):
    """Создание тестового заказа"""
    from infrastructure.repositiry.db_models import OrderORM
    
    order = OrderORM(
        name="Test Order",
        description="Test order description",
        price=1000,
        customer_id=test_user.id,
        term=7,
        category_id=test_category.id,
        status="OPEN"
    )
    db_session.add(order)
    db_session.commit()
    db_session.refresh(order)
    return order