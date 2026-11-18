from fastapi import APIRouter, Depends, Request, HTTPException, status
from app.api.usuarios import limiter
from app.database.session import get_db
from app.models.models_eventos import Eventos
from app.models.models_usuarios import Usuario
from app.schemas.schemas_inscricoes import InscricaoResponse
from app.models.models_inscricao import Inscricao, StatusInscricaoEnum
from sqlalchemy import func
from datetime import datetime
from app.core.auth_token import requer_participante
from app.core.cache import redis_client

inscricao = APIRouter(tags=["Inscrição em Eventos"])

@inscricao.post("/inscrever-evento", response_model=InscricaoResponse)
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def inscrever_evento(request: Request, evento_titulo: str, token_payload: dict = Depends(requer_participante), db=Depends(get_db)):

    email_logado = token_payload.get("email")

    evento = db.query(Eventos).filter(Eventos.titulo == evento_titulo).first()
    if not evento:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evento não encontrado")

    inscricao_existente = db.query(Inscricao).filter(Inscricao.evento_id == evento.id, Inscricao.participante_email == email_logado).first()
    if inscricao_existente:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Você já está inscrito neste evento, status da inscrição: {inscricao_existente.status.value}.")

    vagas_confirmadas = db.query(func.count(Inscricao.id)).filter(
        Inscricao.evento_id == evento.id,
        Inscricao.status == StatusInscricaoEnum.CONFIRMADA.value
    ).scalar()

    if vagas_confirmadas < evento.capacidade:
        novo_status = StatusInscricaoEnum.CONFIRMADA
        msg_sucesso = "Inscrição confirmada com sucesso! Garantimos sua vaga."
    else:
        novo_status = StatusInscricaoEnum.PENDENTE
        msg_sucesso = "Evento lotado. Você entrou na fila de espera e será avisado se uma vaga abrir."
    
    nova_inscricao = Inscricao(
        evento_id=evento.id, # Usamos o ID interno do evento achado pelo título
        participante_email=email_logado,
        status=novo_status,
        data_inscricao=datetime.utcnow()
    )

    db.add(nova_inscricao)
    db.commit()
    db.refresh(nova_inscricao)
        
        
    return InscricaoResponse(evento_titulo=evento.titulo,
        participante_email=email_logado, status=nova_inscricao.status.value,
        data_inscricao=nova_inscricao.data_inscricao,
        message=msg_sucesso)
    
@inscricao.get("/verificar-inscricao", response_model=InscricaoResponse)
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def verificar_inscricao(request: Request, evento_titulo: str, token_payload: dict = Depends(requer_participante), db=Depends(get_db)):
    email_logado = token_payload.get("email")

    cache_key = f"verificar_inscricao:{email_logado}:{evento_titulo}"
    cached_inscricao = await redis_client.get(cache_key)

    if cached_inscricao:
        inscricao_loads = json.loads(cached_inscricao)
        return inscricao_loads

    evento = db.query(Eventos).filter(Eventos.titulo == evento_titulo).first()
    if not evento:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evento não encontrado")

    inscricao = db.query(Inscricao).filter(Inscricao.evento_id == evento.id, Inscricao.participante_email == email_logado).first()
    if not inscricao:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Você não está inscrito neste evento.")

    return InscricaoResponse(evento_titulo=evento.titulo,
        participante_email=email_logado, status=inscricao.status.value,
        data_inscricao=inscricao.data_inscricao,
        message="Inscrição verificada com sucesso.")

@inscricao.delete("/cancelar-inscricao", response_model=InscricaoResponse)
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def cancelar_inscricao(request: Request, evento_titulo: str, token_payload: dict = Depends(requer_participante), db=Depends(get_db)):
    email_logado = token_payload.get("email")

    evento = db.query(Eventos).filter(Eventos.titulo == evento_titulo).first()
    if not evento:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evento não encontrado")

    inscricao = db.query(Inscricao).filter(Inscricao.evento_id == evento.id, Inscricao.participante_email == email_logado).first()
    if not inscricao:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Você não está inscrito neste evento.")

    db.delete(inscricao)
    db.commit()

    if inscricao.status == StatusInscricaoEnum.CONFIRMADA:
        proximo_pendente = db.query(Inscricao).filter(Inscricao.evento_id == evento.id, Inscricao.status == StatusInscricaoEnum.PENDENTE).order_by(Inscricao.data_inscricao.asc()).with_for_update().first()
        if proximo_pendente:
            proximo_pendente.status = StatusInscricaoEnum.CONFIRMADA
            db.commit()
            db.refresh(proximo_pendente)
        
        # Limpar o cache do Redis da pessoa promovida
        # para que quando ela for no "/verificar-inscricao" ela veja que foi confirmada
        cache_key_promovido = f"verificar_inscricao:{proximo_pendente.participante_email}:{evento_titulo}"
        await redis_client.delete(cache_key_promovido)

    cache_key_cancelado = f"verificar_inscricao:{email_logado}:{evento_titulo}"
    await redis_client.delete(cache_key_cancelado)

    return InscricaoResponse(
    evento_titulo=evento.titulo,
    participante_email=email_logado,
    status=inscricao.status.value,
    data_inscricao=inscricao.data_inscricao,
    message="Inscrição cancelada com sucesso.")
    