from pydantic import BaseModel, EmailStr
from datetime import datetime

class TodosEventosResponse(BaseModel):
    titulo: str
    descricao: str
    organizador_email: EmailStr
    data: datetime
    capacidade: int