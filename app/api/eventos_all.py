from fastapi import APIRouter, Request, Depends
from app.api.usuarios import limiter
from app.database.session import get_db
from app.models.models_eventos import Eventos
from app.schemas.schemas_eventos_all import TodosEventosResponse
from sqlalchemy import extract
from typing import Optional

todos_eventos = APIRouter(tags=["Todos os Eventos Disponíveis"])

@todos_eventos.get("/todos-eventos", response_model=list[TodosEventosResponse])
@limiter.limit("10/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def listar_todos_eventos(request: Request, db = Depends(get_db)):

    eventos_all = db.query(Eventos).all()

    if not eventos_all:
        return []
    
    return eventos_all

@todos_eventos.get("/filtrar-eventos", response_model=list[TodosEventosResponse])
@limiter.limit("10/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def filtrar_eventos(request: Request, titulo: Optional[str] = None, descricao: Optional[str] = None, 
                        organizador_email: Optional[str] = None, 
                        dia: Optional[int] = None,
                        mes: Optional[int] = None,
                        ano: Optional[int] = None,
                        capacidade: Optional[int] = None, db = Depends(get_db)):
    query = db.query(Eventos)

    if titulo:
        query = query.filter(Eventos.titulo.ilike(f"%{titulo}%"))
    if descricao:
        query = query.filter(Eventos.descricao.ilike(f"%{descricao}%"))
    if organizador_email:
        query = query.filter(Eventos.organizador_email == organizador_email)
    if capacidade:
        query = query.filter(Eventos.capacidade == capacidade)

    if ano:
        query = query.filter(extract('year', Eventos.data) == ano)
    if mes:
        query = query.filter(extract('month', Eventos.data) == mes)
    if dia:
        query = query.filter(extract('day', Eventos.data) == dia)


    eventos_filtrados = query.all()

    if not eventos_filtrados:
        return []
    
    return eventos_filtrados
