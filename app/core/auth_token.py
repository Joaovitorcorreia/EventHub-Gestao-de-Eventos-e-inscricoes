from datetime import datetime, timedelta, timezone
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from dotenv import load_dotenv
import jwt
import os

load_dotenv()
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/criar-token-de-acesso")

def criar_token(data: dict, expires_delta: timedelta = None, tipo_token: str = "access"):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire, "type": tipo_token})

    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verificar_token(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Não foi possível validar as credenciais",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        
        # Garante que um Refresh Token não seja usado para acessar rotas normais
        if payload.get("type") != "access":
            raise credentials_exception
            
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido.")

def requer_participante(token_payload: dict = Depends(verificar_token)):
    tipo = token_payload.get("tipo_de_usuario")
    if tipo != "Participante":
        raise HTTPException(status_code=403, detail=f"Acesso restrito a participantes. Seu tipo de usuário é: {tipo}.")
    return token_payload

def requer_organizador(token_payload: dict = Depends(verificar_token)):
    tipo = token_payload.get("tipo_de_usuario")
    if tipo != "Organizador":
        raise HTTPException(status_code=403, detail=f"Acesso restrito a organizadores. Seu tipo de usuário é: {tipo}.")
    return token_payload