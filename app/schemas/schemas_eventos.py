from pydantic import BaseModel, EmailStr
from typing import Optional
from fastapi import Query
from app.models.models_usuarios import TipoUsuarioEnum
from datetime import datetime

class CriarEventoSchema(BaseModel):
    titulo: str
    descricao: str
    data: datetime

class RespostaEvento(BaseModel):
    titulo: str
    descricao: str
    organizador_email: EmailStr
    data: datetime
    message: str

class VerEvento(BaseModel):
    titulo: str = Query(description="Título do evento a ser verificado", min_length=1, max_length=100)

class AtualizarEventoSchema(BaseModel):
    titulo: Optional[str] = Query(description="Novo título do evento", min_length=1, max_length=100)
    descricao: Optional[str] = Query(description="Nova descrição do evento", min_length=1, max_length=500)
    data: Optional[datetime] = Query(description="Nova data do evento")


    class Config:
        from_attributes = True