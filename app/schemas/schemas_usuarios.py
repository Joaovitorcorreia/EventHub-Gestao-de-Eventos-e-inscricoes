from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Literal

class CadastroUsuarioSchema(BaseModel):
    nome: str = Field(min_length=1, max_length=100)
    email: EmailStr
    senha: str = Field(min_length=6, max_length=100)
    tipo_de_usuario: Literal["Participante", "Organizador"] = Field(description="Digite 'Organizador' com O maiúsculo ou 'Participante' com P maiúsculo.")

class RespostaUsuarioSchema(BaseModel):
    nome: str
    email: EmailStr
    message: str
    tipo_de_usuario: Literal["Participante", "Organizador"]

class AtualizarUsuarioSchema(BaseModel):
    novo_nome: Optional[str] = Field(min_length=1, max_length=100)
    novo_email: Optional[EmailStr] = Field(min_length=1, max_length=100)
    nova_senha: Optional[str] = Field(min_length=6, max_length=100)
    novo_tipo_de_usuario: Optional[Literal["Participante", "Organizador"]] = Field(description="Digite 'Organizador' com O maiúsculo ou 'Participante' com P maiúsculo. (Opcional)",
    json_schema_extra = {"exemplo": "Participante ou Organizador"})



    class Config:
        from_attributes = True
    