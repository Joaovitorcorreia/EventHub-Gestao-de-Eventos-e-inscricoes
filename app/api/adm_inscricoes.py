from fastapi import APIRouter, Depends, Request, HTTPException, status
from app.api.usuarios import limiter
from app.database.session import get_db
from app.models.models_eventos import Eventos
from app.core.cache import redis_client
from app.core.auth_token import requer_organizador
from app.models.models_inscricao import Inscricao, StatusInscricaoEnum
from app.schemas.schemas_inscricoes import InscricaoResponse
from sqlalchemy import func

administrar = APIRouter(tags=["Administração de Inscrições"])

@administrar.put("/alterar-status-inscricao", response_model=InscricaoResponse)
@limiter.limit("10/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def alterar_status_inscricao(request: Request, evento_titulo: str, participante_email: str, novo_status: str, token_payload: dict = Depends(requer_organizador), db=Depends(get_db)):
    email_logado = token_payload.get("email")

    evento = db.query(Eventos).filter(Eventos.titulo == evento_titulo, Eventos.organizador_email == email_logado).first()
    if not evento:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evento não encontrado ou você não é o organizador.")

    inscricao = db.query(Inscricao).filter(Inscricao.evento_id == evento.id, Inscricao.participante_email == participante_email).first()
    if not inscricao:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inscrição não encontrada para o participante especificado.")

    try:
        novo_status_enum = StatusInscricaoEnum(novo_status)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Status inválido. Use 'Pendente', 'Confirmada' ou 'Cancelada'.")

    # 1. Se o admin está tentando CONFIRMAR alguém que não estava confirmado, precisamos checar se há vagas
    if novo_status_enum == StatusInscricaoEnum.CONFIRMADA and inscricao.status != StatusInscricaoEnum.CONFIRMADA:
        vagas_confirmadas = db.query(func.count(Inscricao.id)).filter(
            Inscricao.evento_id == evento.id,
            Inscricao.status == StatusInscricaoEnum.CONFIRMADA.value
        ).scalar()

        if vagas_confirmadas >= evento.capacidade:
            raise HTTPException(status_code=400, detail="Evento lotado. Não é possível confirmar mais participantes.")

    # 2. Se o admin está tirando alguém de CONFIRMADA (para pendente ou cancelada), precisamos promover alguém da fila
    liberou_vaga = (inscricao.status == StatusInscricaoEnum.CONFIRMADA and novo_status_enum != StatusInscricaoEnum.CONFIRMADA)

    # Aplica a alteração
    inscricao.status = novo_status_enum
    db.commit()
    db.refresh(inscricao)

    # 3. Promove o próximo da fila se uma vaga foi liberada pelo admin
    if liberou_vaga:
        proximo_pendente = db.query(Inscricao).filter(
            Inscricao.evento_id == evento.id,
            Inscricao.status == StatusInscricaoEnum.PENDENTE
        ).order_by(Inscricao.data_inscricao.asc()).with_for_update().first()

        if proximo_pendente:
            proximo_pendente.status = StatusInscricaoEnum.CONFIRMADA
            db.commit()
            
            # Limpa o cache do promovido
            cache_key_promovido = f"verificar_inscricao:{proximo_pendente.participante_email}:{evento_titulo}"
            await redis_client.delete(cache_key_promovido)

    # 4. Limpa o cache do usuário que o admin acabou de alterar
    cache_key_alterado = f"verificar_inscricao:{participante_email}:{evento_titulo}"
    await redis_client.delete(cache_key_alterado)

    msg_sucesso = f"Status da inscrição alterado para '{novo_status_enum.value}'."

    return InscricaoResponse(evento_titulo=evento.titulo,
        participante_email=participante_email, status=inscricao.status.value,
        data_inscricao=inscricao.data_inscricao,
        message=msg_sucesso)