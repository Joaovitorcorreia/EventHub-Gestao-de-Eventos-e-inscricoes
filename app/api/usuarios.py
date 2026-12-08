from fastapi import FastAPI, HTTPException, Depends, APIRouter, Request, status
from app.schemas.schemas_usuarios import CadastroUsuarioSchema, RespostaUsuarioSchema, AtualizarUsuarioSchema
from app.schemas.schemas_token_refresh import RefreshTokenRequest
from app.models.models_usuarios import Usuario
from app.database.session import get_db
from app.core.security import gerar_hash_senha, verificar_senha
from app.core.cache import redis_client
from app.core.auth_token import criar_token, verificar_token, oauth2_scheme, SECRET_KEY, ALGORITHM
from fastapi.security import OAuth2PasswordRequestForm
from datetime import timedelta
from dotenv import load_dotenv
import json
import jwt

"""antes de configurar o alembic, deixar as tables sem nenhum registro."""

from slowapi import Limiter
from slowapi.util import get_remote_address
limiter = Limiter(key_func=get_remote_address)

cadastro = APIRouter(tags=["Cadastro de Usuários"])
auth = APIRouter(tags=["Autenticação de Usuários"])


@cadastro.post("/cadastro-de-usuarios", response_model=RespostaUsuarioSchema)
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")  # Limite de 5 requisições por minuto
async def criar_usuario(request: Request, usuario: CadastroUsuarioSchema, db=Depends(get_db)):
    usuario_existente = db.query(Usuario).filter(Usuario.email == usuario.email).first()

    if usuario_existente:
        raise HTTPException(status_code=400, detail="Usuário já cadastrado")

    usuario = Usuario(nome=usuario.nome, email=usuario.email, senha=gerar_hash_senha(usuario.senha), tipo_de_usuario=usuario.tipo_de_usuario)
    db.add(usuario)
    db.commit()
    db.refresh(usuario)

    return RespostaUsuarioSchema(nome=usuario.nome, email=usuario.email, tipo_de_usuario=usuario.tipo_de_usuario, message="Usuário cadastrado com sucesso.")

@cadastro.get("/verificar-usuario", response_model=RespostaUsuarioSchema)
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def verificar_usuario(request: Request, token_payload: dict = Depends(verificar_token), db=Depends(get_db)):

    email = token_payload.get("email")
    cache_key = f"verificar_usuario:{email}"
    cached_usuario = await redis_client.get(cache_key)

    if cached_usuario:
        dados_usuario = json.loads(cached_usuario)
        return RespostaUsuarioSchema(nome=dados_usuario["nome"], email=dados_usuario["email"], tipo_de_usuario=dados_usuario["tipo_de_usuario"], message="Usuário verificado com sucesso.")

    usuario = db.query(Usuario).filter(Usuario.email == email).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    await redis_client.set(cache_key, json.dumps({"nome": usuario.nome, "email": usuario.email, "tipo_de_usuario": usuario.tipo_de_usuario}), ex=60)  # Cache por 60 segundos

    return RespostaUsuarioSchema(nome=usuario.nome, email=usuario.email, tipo_de_usuario=usuario.tipo_de_usuario, message="Usuário verificado com sucesso.")

@cadastro.put("/atualizar-usuario", response_model=RespostaUsuarioSchema)
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def atualizar_usuario(request: Request, usuario_atualizado: AtualizarUsuarioSchema, token_payload: dict = Depends(verificar_token), db=Depends(get_db)):
    
    email_usuario = token_payload.get("email")

    usuario_existente = db.query(Usuario).filter(Usuario.email == email_usuario).first()

    if not usuario_existente:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    if usuario_atualizado.novo_nome is not None:
        usuario_existente.nome = usuario_atualizado.novo_nome
    if usuario_atualizado.novo_email is not None:

        if usuario_atualizado.novo_email != usuario_existente.email:
            email_existente = db.query(Usuario).filter(Usuario.email == usuario_atualizado.novo_email).first()
            if email_existente:
                raise HTTPException(status_code=400, detail="O novo email já está em uso por outro usuário.")

        if usuario_atualizado.novo_email == email_usuario:
            raise HTTPException(status_code=400, detail="O novo email não pode ser o mesmo que o email atual.")
                
        usuario_existente.email = usuario_atualizado.novo_email
    if usuario_atualizado.nova_senha is not None:
        usuario_existente.senha = gerar_hash_senha(usuario_atualizado.nova_senha)
    if usuario_atualizado.novo_tipo_de_usuario is not None:
        usuario_existente.tipo_de_usuario = usuario_atualizado.novo_tipo_de_usuario

    db.commit()
    db.refresh(usuario_existente)

    # Invalida o cache do usuário atualizado
    cache_key = f"verificar_usuario:{usuario_existente.email}"
    await redis_client.delete(cache_key)

    return RespostaUsuarioSchema(nome=usuario_existente.nome, email=usuario_existente.email, tipo_de_usuario=usuario_existente.tipo_de_usuario, message="Usuário atualizado com sucesso.")

@cadastro.delete("/deletar-usuario", response_model=RespostaUsuarioSchema)
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def deletar_usuario(request: Request, token_payload: dict = Depends(verificar_token), db=Depends(get_db)):
    """ATENÇÃO: Se você deletar seu cadastro TODOS seus eventos serão EXCLUÍDOS!"""

    email_usuario = token_payload.get("email")

    usuario = db.query(Usuario).filter(Usuario.email == email_usuario).first()

    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    db.delete(usuario)
    db.commit()

    # Invalida o cache do usuário deletado
    cache_key = f"verificar_usuario:{usuario.email}"
    await redis_client.delete(cache_key)

    return RespostaUsuarioSchema(nome=usuario.nome, email=usuario.email, tipo_de_usuario=usuario.tipo_de_usuario, message="Usuário deletado com sucesso.")

""" As rotas de autenticação vai ser úteis no frontend """

@auth.post("/criar-token-de-acesso")
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def criar_tokens(request: Request, auth_form: OAuth2PasswordRequestForm = Depends(), db=Depends(get_db)):
    """Observação: É necessário somente preencher o campo 'nome' com o email do usuário e a senha, o resto deixar em branco. Somente o email do usuário é aceito como username, não o nome do usuário."""

    usuario = db.query(Usuario).filter(Usuario.email == auth_form.username).first()

    if not usuario:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuário não encontrado.")

    if not verificar_senha(auth_form.password, usuario.senha):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Senha incorreta.")

    token_data = {"email": usuario.email, "tipo_de_usuario": str(usuario.tipo_de_usuario)}

# Gera o Access Token (curta duração)
    access_token = criar_token(data=token_data, expires_delta=timedelta(minutes=15), tipo_token="access")

# Gera o Refresh Token (longa duração)
    refresh_token = criar_token(data=token_data, expires_delta=timedelta(days=1), tipo_token="refresh")

# Retorna ambos
    return {"access_token": access_token, "refresh_token": refresh_token, "token_type": "bearer"}


@auth.post("/refresh_token")
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
async def renovar_token(request: Request, data: RefreshTokenRequest):
    try:
        payload = jwt.decode(data.refresh_token, SECRET_KEY, algorithms=[ALGORITHM])
        
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Token inválido para refresh.")
            
        email = payload.get("email")
        
        # Gera novos tokens
        novo_access_token = criar_token(data={"sub": email}, expires_delta=timedelta(minutes=15), tipo_token="access")
        novo_refresh_token = criar_token(data={"sub": email}, expires_delta=timedelta(days=1), tipo_token="refresh")
        
        return {
            "access_token": novo_access_token,
            "refresh_token": novo_refresh_token,
            "token_type": "bearer"
        }
        
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Refresh token expirado. Faça login novamente.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Refresh token inválido.")





@auth.get("/verificar_tokens")
@limiter.limit("5/minute", error_message="Limite de requisições excedido. Por favor, tente novamente mais tarde.")
def verificar_tokens(request: Request, token: str = Depends(oauth2_scheme)):
    payload = verificar_token(token)
    try:
        if payload.get("type") != "access":
            return {"error": "Token inválido para acesso."}

        return payload
        
    except jwt.ExpiredSignatureError:
        return {"error": "Token expirado."}
    except jwt.InvalidTokenError:
        return {"error": "Token inválido."}

    return {"message": "Token válido.", "user": payload["email"]}

