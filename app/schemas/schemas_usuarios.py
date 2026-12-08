from pydantic import BaseModel, EmailStr
from app.models.models_usuarios import TipoUsuarioEnum
from typing import Optional

class CadastroUsuarioSchema(BaseModel):
    nome: str
    email: EmailStr
    senha: str
    tipo_de_usuario: TipoUsuarioEnum

class RespostaUsuarioSchema(BaseModel):
    nome: str
    email: EmailStr
    tipo_de_usuario: TipoUsuarioEnum
    message: str

class AtualizarUsuarioSchema(BaseModel):
    novo_nome: Optional[str] = None
    novo_email: Optional[EmailStr] = None
    nova_senha: Optional[str] = None
    novo_tipo_de_usuario: Optional[TipoUsuarioEnum] = None