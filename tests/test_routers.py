from fastapi.testclient import TestClient
from app.models.models_eventos import Eventos

# esse teste depende do fixture auth_token, que cria um usuário e retorna o token JWT

def test_login_com_sucesso(client: TestClient):
    """Teste de Autenticação: Garante que o login devolve um token."""
    client.post("/api/cadastro-de-usuarios", json={
        "nome": "Teste", 
        "email": "teste@eventhub.com", 
        "senha": "senha123",
        "tipo_de_usuario": "Organizador"
    })
    response = client.post("/api/criar-token-de-acesso", data={
        "username": "teste@eventhub.com",
        "password": "senha123"
    }, headers={"Content-Type": "application/x-www-form-urlencoded"})
    assert response.status_code == 200
    assert "access_token" in response.json()

# esse vai testar se uma rota protegida retorna 401 quando não há token

def test_acesso_negado_sem_token(client: TestClient):
    """Teste de Autenticação: Rota protegida deve barrar sem token."""
    response = client.get("/api/verificar-evento")
    assert response.status_code == 401

# esse vai criar um evento com usuário organizador e verificar se o evento foi criado com sucesso

def test_criar_evento_com_sucesso(client: TestClient, auth_token: str):
    """Teste de Rota Principal: Usuário logado cria um evento."""
    headers = {"Authorization": f"Bearer {auth_token}"}
    
    novo_evento = {
        "titulo": "Workshop de FastAPI",
        "descricao": "Aprenda a construir APIs",
        "organizador_email": "teste@eventhub.com",
        "data": "2024-12-01T10:00:00",
        "capacidade": 50
    }
    
    response = client.post("/api/cadastro-de-eventos", json=novo_evento, headers=headers)

    assert response.status_code == 200 
    data = response.json()
    assert data["titulo"] == "Workshop de FastAPI"

# esse irá resolver o problema de inscrição duplicada, garantindo que um participante não possa se inscrever duas vezes no mesmo evento

def test_regra_de_negocio_inscricao_duplicada(client, auth_token, db_session):
    """Teste de Regra de Negócio: Não pode se inscrever 2x no mesmo evento."""
    headers = {"Authorization": f"Bearer {auth_token}"}
    
    # Cria um evento
    evento = client.post("/api/cadastro-de-eventos", json={
        "titulo": "Evento Teste", "descricao": "Desc", "organizador_email": "teste@eventhub.com", "data": "2024-12-01T10:00:00", "capacidade": 50
    }, headers=headers).json()
    
    evento_db = db_session.query(Eventos).filter(Eventos.titulo == "Evento Teste").first()
    evento_id = evento_db.id

    # 2. Cria e loga um Participante
    client.post("/api/cadastro-de-usuarios", json={
        "nome": "Participante Teste", "email": "part@eventhub.com", 
        "senha": "senha123", "tipo_de_usuario": "Participante"
    })
    resp_login = client.post("/api/criar-token-de-acesso", data={"username": "part@eventhub.com", "password": "senha123"})
    token_participante = resp_login.json()["access_token"]

    
    # 3. O Participante tenta se inscrever
    headers_part = {"Authorization": f"Bearer {token_participante}"}
    # Primeira inscrição (deve funcionar)
    res1 = client.post(f"/api/inscrever-evento", params={"evento_titulo": "Evento Teste"}, headers=headers_part)
    assert res1.status_code in [200, 201]
    
    # Segunda inscrição (deve falhar com erro 400)
    res2 = client.post(f"/api/inscrever-evento", params={"evento_titulo": "Evento Teste"}, headers=headers_part)
    assert res2.status_code == 400
    assert "já está inscrito" in res2.json()["detail"].lower()

