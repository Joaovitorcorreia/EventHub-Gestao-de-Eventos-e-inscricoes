import os
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from pydantic import EmailStr

# Configuração lendo do seu .env
conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD"),
    MAIL_FROM=os.getenv("MAIL_FROM"),
    MAIL_PORT=int(os.getenv("MAIL_PORT", 587)),
    MAIL_SERVER=os.getenv("MAIL_SERVER"),
    MAIL_FROM_NAME=os.getenv("MAIL_FROM_NAME"),
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True
)

fm = FastMail(conf)

async def enviar_email_recuperacao(email_destino: EmailStr, link_recuperacao: str):
    html = f"""
    <h2>Recuperação de Senha - EventHub</h2>
    <p>Você solicitou a recuperação de senha. Clique no link abaixo para criar uma nova senha:</p>
    <a href="{link_recuperacao}">Redefinir minha senha</a>
    <p>Este link expira em 15 minutos. Se você não solicitou, ignore este e-mail.</p>
    """
    
    message = MessageSchema(
        subject="Recuperação de Senha - EventHub",
        recipients=[email_destino],
        body=html,
        subtype=MessageType.html
    )
    
    await fm.send_message(message)