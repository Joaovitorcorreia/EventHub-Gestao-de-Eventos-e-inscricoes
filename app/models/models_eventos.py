from app.database.session import Base
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship

class Eventos(Base):
    __tablename__ = "eventos"

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String, nullable=False)
    descricao = Column(String, nullable=False)
    organizador_email = Column(String, ForeignKey("usuarios.email", ondelete="CASCADE"), nullable=False)
    data = Column(DateTime, nullable=False)
    capacidade = Column(Integer, nullable=False, server_default='0')
    organizador = relationship("Usuario", back_populates="eventos")

    inscricoes = relationship("Inscricao", back_populates="evento", cascade="all, delete-orphan")