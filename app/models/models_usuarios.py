from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.orm import relationship
from app.database.session import Base
import enum

class TipoUsuarioEnum(str, enum.Enum):
    ORGANIZADOR = "Organizador"
    PARTICIPANTE = "Participante"

class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    senha = Column(String, nullable=False)
    tipo_de_usuario = Column(String, nullable=False)

    reset_token = Column(String, nullable=True)
    reset_token_expira_em = Column(DateTime, nullable=True)

    eventos = relationship("Eventos", back_populates="organizador", cascade="all, delete", passive_deletes=True)
    inscricoes = relationship("Inscricao", back_populates="participante", cascade="all, delete", passive_deletes=True)