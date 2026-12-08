import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database.session import Base, get_db
from main import app
import json

# Banco de dados SQLite em memória (rápido e descartável)
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="session", autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

@pytest.fixture()
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

@pytest.fixture()
def client(db_session: sessionmaker):
    def override_get_db():
        try:
            yield db_session
        finally:
            db_session.close()
    
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()

@pytest.fixture()
def auth_token(client):
    """Fixture para criar um usuário e retornar o token JWT."""
    # 1. Cria o usuário (ajuste a rota conforme seu projeto)
    client.post("/api/cadastro-de-usuarios", json={
        "nome": "Teste", 
        "email": "teste@eventhub.com", 
        "senha": "senha123",
        "tipo_de_usuario": "Organizador"
    })
    
    # 2. Faz login para pegar o token
    response = client.post("/api/criar-token-de-acesso", data={
        "username": "teste@eventhub.com",
        "password": "senha123"
    }, headers={"Content-Type": "application/x-www-form-urlencoded"})

    return response.json()["access_token"]
