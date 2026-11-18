from pydantic import BaseModel, EmailStr
from datetime import datetime

class InscricaoResponse(BaseModel):
    evento_titulo: str
    participante_email: EmailStr
    status: str
    data_inscricao: datetime
    message: str