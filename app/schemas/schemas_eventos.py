from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class CriarEventoSchema(BaseModel):
    titulo: str
    descricao: str
    organizador_email: EmailStr
    data: datetime
    capacidade: int

class RespostaEvento(BaseModel):
    titulo: str
    descricao: str
    organizador_email: EmailStr
    data: datetime
    capacidade: int
    message: str

#class VerEvento(BaseModel):
    #titulo: str

class AtualizarEventoSchema(BaseModel):
    titulo: Optional[str] = None
    descricao: Optional[str] = None
    capacidade: Optional[int] = None
    data: Optional[datetime] = None