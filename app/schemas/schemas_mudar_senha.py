from pydantic import BaseModel, EmailStr

class EsqueciSenhaSchema(BaseModel):
    email: EmailStr

class ResetarSenhaSchema(BaseModel):
    email: EmailStr
    token: str
    nova_senha: str