from app.database.session import Base
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, UniqueConstraint, Enum
from sqlalchemy.orm import relationship
import enum

class StatusInscricaoEnum(str, enum.Enum):
    PENDENTE = "Pendente"
    CONFIRMADA = "Confirmada"
    CANCELADA = "Cancelada"

class Inscricao(Base):
    __tablename__ = "inscricoes"

    __table_args__ = (UniqueConstraint('evento_id', 'participante_email', name='unique_inscricao'),)

    id = Column(Integer, primary_key=True, index=True)
    evento_id = Column(Integer, ForeignKey("eventos.id", ondelete="CASCADE"), nullable=False)
    participante_email = Column(String, ForeignKey("usuarios.email", ondelete="CASCADE"), nullable=False)
    data_inscricao = Column(DateTime, nullable=False)
    evento = relationship("Eventos", back_populates="inscricoes")
    status = Column(Enum(StatusInscricaoEnum), nullable=False)
    participante = relationship("Usuario", back_populates="inscricoes")