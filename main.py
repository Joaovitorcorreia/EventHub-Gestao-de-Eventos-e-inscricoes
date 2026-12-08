from fastapi import FastAPI
from app.api.usuarios import cadastro, auth
from app.database.session import Base, engine, SessionLocal
from app.api.eventos import evento
from app.models import models_usuarios, models_eventos, models_inscricao
from app.models.models_eventos import Eventos
from app.api.inscricoes import inscricao
from app.api.eventos_all import todos_eventos
from app.api.adm_inscricoes import administrar
from app.api.mudar_senha import senha_router
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from contextlib import asynccontextmanager
from datetime import datetime

Base.metadata.create_all(bind=engine)

# Cria a função que vai limpar o banco
def limpar_eventos_expirados():
    db = SessionLocal()
    try:
        agora = datetime.now()
        # Busca todos os eventos cuja data já passou
        eventos_expirados = db.query(Eventos).filter(Eventos.data < agora).all()
        
        if eventos_expirados:
            for evento in eventos_expirados:
                db.delete(evento)
            db.commit()
            print(f"[{datetime.now()}] Limpeza concluída: {len(eventos_expirados)} eventos expirados deletados.")
    except Exception as e:
        db.rollback()
        print(f"Erro ao limpar eventos: {e}")
    finally:
        db.close()

# 2. Configura o Lifespan do FastAPI
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Inicia o agendador quando a API liga
    scheduler = AsyncIOScheduler()
    
    # Agenda a função para rodar 1 vez por dia (meia-noite)
    scheduler.add_job(limpar_eventos_expirados, "cron", hour=0, minute=0)  # Para teste, roda a cada minuto
    
    # Roda a limpeza uma vez logo que o servidor subir (opcional)
    limpar_eventos_expirados()
    
    scheduler.start()
    print("Agendador de limpeza iniciado.")
    
    yield # A API continua rodando aqui
    
    # Desliga o agendador quando a API desliga
    scheduler.shutdown()
    print("Agendador de limpeza parado.")


app = FastAPI(title="EventHUB", description="API para gerenciamento de usuários e eventos", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(cadastro, prefix="/api")
app.include_router(auth, prefix="/api")
app.include_router(evento, prefix="/api")
app.include_router(inscricao, prefix="/api")
app.include_router(todos_eventos, prefix="/api")
app.include_router(administrar, prefix="/api")
app.include_router(senha_router, prefix="/api")