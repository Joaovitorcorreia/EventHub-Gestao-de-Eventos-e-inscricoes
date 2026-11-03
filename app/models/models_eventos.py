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
    organizador = relationship("Usuario", back_populates="eventos")