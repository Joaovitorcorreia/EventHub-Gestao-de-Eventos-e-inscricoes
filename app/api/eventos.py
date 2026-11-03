from fastapi import FastAPI, HTTPException, Depends, APIRouter, Request, status
from app.schemas.schemas_eventos import CriarEventoSchema, RespostaEvento, VerEvento, AtualizarEventoSchema
from app.api.usuarios import limiter  # importa o ratelimit do usuarios já criada
from app.core.auth_token import verificar_token
from app.models.models_usuarios import TipoUsuarioEnum
from app.models.models_eventos import Eventos
from app.database.session import get_db
from app.core.cache import redis_client
import json

evento = APIRouter(tags=["Criação e Gerenciamento de Eventos"])

@evento.post("/cadastro-de-eventos", response_model=RespostaEvento)
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def criar_evento(request: Request, evento_in: CriarEventoSchema, token_payload: dict = Depends(verificar_token), db=Depends(get_db)):

    email_logado = token_payload.get("email")
    tipo_usuario = token_payload.get("tipo_de_usuario")

    if tipo_usuario != TipoUsuarioEnum.ORGANIZADOR.value:
        raise HTTPException(status_code=404, detail="Acesso negado. Apenas organizadores podem criar eventos.")

    evento_existente = db.query(Eventos).filter(Eventos.titulo == evento_in.titulo, Eventos.organizador_email == email_logado).first()

    if evento_existente:
        raise HTTPException(status_code=404, detail="Evento já criado")
    
    #Criar o evento vinculando o e-mail extraído do Token
    novo_evento = Eventos(titulo=evento_in.titulo, descricao=evento_in.descricao, organizador_email=email_logado, data=evento_in.data)

    db.add(novo_evento)
    db.commit()
    db.refresh(novo_evento)

    return RespostaEvento(titulo=evento_in.titulo, 
        descricao=evento_in.descricao, 
        organizador_email=email_logado, 
        data=evento_in.data, 
        message="Evento criado com sucesso.")

@evento.get("/verificar-evento", response_model=RespostaEvento)
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def verificar_evento(request: Request, evento: VerEvento = Depends(), token_payload: dict = Depends(verificar_token), db=Depends(get_db)):

    email_logado = token_payload.get("email")
    tipo_usuario = token_payload.get("tipo_de_usuario")

    if tipo_usuario != TipoUsuarioEnum.ORGANIZADOR.value:
        raise HTTPException(status_code=404, detail="Acesso negado. Apenas organizadores podem criar eventos.")

    cache_key = f"verificar-evento:{email_logado}:{evento.titulo}"
    cached_evento = await redis_client.get(cache_key)


    if cached_evento:
        evento_loads = json.loads(cached_evento)
        return evento_loads

    evento_existente = db.query(Eventos).filter(Eventos.titulo == evento.titulo, Eventos.organizador_email == email_logado).first()
    if not evento_existente:
        raise HTTPException(status_code=404, detail="Nenhum evento encontrado.")


    return RespostaEvento(titulo=evento.titulo, 
        descricao=evento_existente.descricao, 
        organizador_email=email_logado, 
        data=evento_existente.data, 
        message="Evento encontrado com sucesso.")

    await redis_client.set(cache_key, ex=300)

@evento.put("/atualizar-evento", response_model=RespostaEvento)
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def atualizar_evento(request: Request, evento_atualizado: AtualizarEventoSchema, token_payload: dict = Depends(verificar_token), db=Depends(get_db)):
    email_usuario = token_payload.get("email")

    evento_existente = db.query(Eventos).filter(Eventos.organizador_email == email_usuario).first()

    if not evento_existente:
        raise HTTPException(status_code=404, detail="Evento não encontrado")

    if evento_atualizado.titulo is not None:
        evento_existente.titulo = evento_atualizado.titulo
    if evento_atualizado.descricao is not None:
        evento_existente.descricao = evento_atualizado.descricao
    if evento_atualizado.data is not None:
        evento_existente.data = evento_atualizado.data

    db.commit()
    db.refresh(evento_existente)

    # Invalida o cache do usuário atualizado
    cache_key = f"verificar-evento:{email_usuario}:{evento_existente.titulo}"
    await redis_client.delete(cache_key)

    return RespostaEvento(titulo=evento_existente.titulo, descricao=evento_existente.descricao, organizador_email=email_usuario, data=evento_existente.data, message="Evento atualizado com sucesso.")

@evento.delete("/deletar-evento")
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def deletar_evento(request: Request, token_payload: dict = Depends(verificar_token), db=Depends(get_db)):

    email_usuario = token_payload.get("email")

    evento_existente = db.query(Eventos).filter(Eventos.organizador_email == email_usuario).first()

    if not evento_existente:
        raise HTTPException(status_code=404, detail="Evento não encontrado")

    db.delete(evento_existente)
    db.commit()

    #Invalida o cache do usuário deletado
    cache_key = f"verificar-evento:{email_usuario}:{evento_existente.titulo}"
    await redis_client.delete(cache_key)

    return {"message": "Evento deletado com sucesso."}


