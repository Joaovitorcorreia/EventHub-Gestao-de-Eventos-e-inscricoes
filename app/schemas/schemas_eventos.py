from pydantic import BaseModel, EmailStr
from datetime import datetime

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

class VerEvento(BaseModel):
    titulo: str

class AtualizarEventoSchema(BaseModel):
    titulo: str
    descricao: str
    capacidade: int
    data: datetime