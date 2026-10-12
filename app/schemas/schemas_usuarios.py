from pydantic import BaseModel, EmailStr, Field
from typing import Optional

class CadastroUsuarioSchema(BaseModel):
    nome: str = Field(min_length=1, max_length=100)
    email: EmailStr
    senha: str = Field(min_length=6, max_length=100)

class RespostaUsuarioSchema(BaseModel):
    nome: str
    email: EmailStr
    message: str

class AtualizarUsuarioSchema(BaseModel):
    novo_nome: Optional[str] = Field(min_length=1, max_length=100)
    novo_email: Optional[EmailStr] = Field(min_length=1, max_length=100)
    nova_senha: Optional[str] = Field(min_length=6, max_length=100)



    class Config:
        from_attributes = True
    