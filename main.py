from fastapi import FastAPI
from app.api.usuarios import cadastro, auth
from app.database.session import Base, engine
from app.api.eventos import evento
from app.models import models_usuarios, models_eventos, models_inscricao
from app.api.inscricoes import inscricao
from app.api.eventos_all import todos_eventos
from app.api.adm_inscricoes import administrar

Base.metadata.create_all(bind=engine)

app = FastAPI(title="EventHUB", description="API para gerenciamento de usuários e eventos", version="1.0.0")


app.include_router(cadastro)
app.include_router(auth)
app.include_router(evento)
app.include_router(inscricao)
app.include_router(todos_eventos)
app.include_router(administrar)