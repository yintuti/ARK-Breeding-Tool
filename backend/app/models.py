from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String, Text
from sqlalchemy.sql import func

from .database import Base


class DinosaurStats(Base):
    __tablename__ = "ark_stats"

    id = Column(Integer, primary_key=True, index=True)
    species = Column("especie", String(100), index=True, nullable=True)
    name = Column("nome", String(100), nullable=True)
    sex = Column("sexo", String(20), nullable=True)
    origin = Column("origem", String(50), nullable=True)
    wild_level = Column("nivel_selvagem", Integer, nullable=True)
    post_tame_level = Column("nivel_pos_tame", Integer, nullable=True)
    current_level = Column("nivel_atual", Integer, nullable=True)
    health = Column("vida", Float, nullable=True)
    stamina = Column("estamina", Float, nullable=True)
    oxygen = Column("oxigenio", Float, nullable=True)
    food = Column("comida", Float, nullable=True)
    weight = Column("peso", Float, nullable=True)
    damage = Column("dano", Float, nullable=True)
    speed = Column("velocidade", Float, nullable=True)
    torpor = Column(Float, nullable=True)
    paternal_mutations = Column("mutacoes_pai", Integer, default=0)
    maternal_mutations = Column("mutacoes_mae", Integer, default=0)
    archived = Column("arquivado", Boolean, default=False)
    notes = Column("notas", Text, nullable=True)
    created_at = Column("criado_em", DateTime(timezone=True), server_default=func.now())

    def __repr__(self):
        return f"<DinosaurStats(id={self.id}, name='{self.name}', health={self.health})>"
