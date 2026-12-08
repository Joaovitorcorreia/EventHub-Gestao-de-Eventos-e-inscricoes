import secrets
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models_usuarios import Usuario
from app.core.security import gerar_hash_senha
from app.schemas.schemas_mudar_senha import EsqueciSenhaSchema, ResetarSenhaSchema
from app.api.usuarios import limiter

senha_router = APIRouter(tags=["Recuperação de Senha"])

@senha_router.post("/esqueci-senha")
@limiter.limit("3/minute", error_message="Muitas tentativas. Tente novamente mais tarde.")
async def esqueci_senha(request: Request, data: EsqueciSenhaSchema, db: Session = Depends(get_db)):
    usuario = db.query(Usuario).filter(Usuario.email == data.email).first()
    
    # SEGURANÇA: Não revelamos se o e-mail existe ou não no banco.
    # A resposta é sempre a mesma, independente do e-mail estar cadastrado.
    msg_padrao = {"message": "Se o e-mail estiver cadastrado, você receberá um link de recuperação."}
    
    if not usuario:
        return msg_padrao
        
    # Gera um token aleatório e seguro (32 caracteres)
    token_seguro = secrets.token_urlsafe(32)
    
    # Salva o token no banco com validade de 15 minutos
    # (Requer uma coluna 'reset_token' e 'reset_token_expira_em' no seu Model Usuario)
    usuario.reset_token = token_seguro
    usuario.reset_token_expira_em = datetime.now() + timedelta(minutes=15)
    db.commit()
    
    # SIMULAÇÃO DE ENVIO DE E-MAIL
    link_recuperacao = f"http://127.0.0.1:5500/reset-password.html?email={data.email}&token={token_seguro}"
    print("\n" + "="*50)
    print("📧 SIMULAÇÃO DE E-MAIL")
    print(f"Para: {data.email}")
    print(f"Link: {link_recuperacao}")
    print("="*50 + "\n")
    
    return msg_padrao


@senha_router.post("/resetar-senha")
async def resetar_senha(data: ResetarSenhaSchema, db: Session = Depends(get_db)):
    usuario = db.query(Usuario).filter(Usuario.email == data.email).first()
    
    if not usuario:
        raise HTTPException(status_code=400, detail="Usuário não encontrado.")
        
    # Valida se o token bate e se não expirou
    if usuario.reset_token != data.token:
        raise HTTPException(status_code=400, detail="Token inválido.")
        
    if usuario.reset_token_expira_em < datetime.now():
        raise HTTPException(status_code=400, detail="Token expirado. Solicite novamente.")
        
    # Criptografa a nova senha
    usuario.senha = gerar_hash_senha(data.nova_senha)
    
    # Invalida o token (uso único)
    usuario.reset_token = None
    usuario.reset_token_expira_em = None
    
    db.commit()
    
    return {"message": "Senha alterada com sucesso! Faça login novamente."}