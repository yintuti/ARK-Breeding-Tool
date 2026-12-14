from datetime import datetime
from typing import Optional

from pydantic import AliasChoices, BaseModel, ConfigDict, Field


class DinosaurResponse(BaseModel):
    id: int
    name: Optional[str]
    species: Optional[str]
    sex: Optional[str]
    origin: Optional[str]
    wild_level: Optional[int]
    post_tame_level: Optional[int]
    current_level: Optional[int]
    health: Optional[float]
    stamina: Optional[float]
    oxygen: Optional[float]
    food: Optional[float]
    weight: Optional[float]
    damage: Optional[float]
    speed: Optional[float]
    torpor: Optional[float]
    paternal_mutations: Optional[int]
    maternal_mutations: Optional[int]
    notes: Optional[str]
    archived: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DinosaurUpdate(BaseModel):
    name: Optional[str] = Field(default=None, validation_alias=AliasChoices("name", "nome"))
    species: Optional[str] = Field(default=None, validation_alias=AliasChoices("species", "especie"))
    sex: Optional[str] = Field(default=None, validation_alias=AliasChoices("sex", "sexo"))
    origin: Optional[str] = Field(default=None, validation_alias=AliasChoices("origin", "origem"))
    wild_level: Optional[int] = Field(default=None, validation_alias=AliasChoices("wild_level", "nivel_selvagem"))
    post_tame_level: Optional[int] = Field(default=None, validation_alias=AliasChoices("post_tame_level", "nivel_pos_tame"))
    current_level: Optional[int] = Field(default=None, validation_alias=AliasChoices("current_level", "nivel_atual"))
    health: Optional[float] = Field(default=None, validation_alias=AliasChoices("health", "vida"))
    stamina: Optional[float] = Field(default=None, validation_alias=AliasChoices("stamina", "estamina"))
    oxygen: Optional[float] = Field(default=None, validation_alias=AliasChoices("oxygen", "oxigenio"))
    food: Optional[float] = Field(default=None, validation_alias=AliasChoices("food", "comida"))
    weight: Optional[float] = Field(default=None, validation_alias=AliasChoices("weight", "peso"))
    damage: Optional[float] = Field(default=None, validation_alias=AliasChoices("damage", "dano"))
    speed: Optional[float] = Field(default=None, validation_alias=AliasChoices("speed", "velocidade"))
    torpor: Optional[float] = None
    paternal_mutations: Optional[int] = Field(default=None, validation_alias=AliasChoices("paternal_mutations", "mutacoes_pai"))
    maternal_mutations: Optional[int] = Field(default=None, validation_alias=AliasChoices("maternal_mutations", "mutacoes_mae"))
    notes: Optional[str] = Field(default=None, validation_alias=AliasChoices("notes", "notas"))

    model_config = ConfigDict(populate_by_name=True)


class DinosaurCreate(BaseModel):
    name: str
    species: Optional[str] = None
    sex: Optional[str] = None
    origin: Optional[str] = None
    wild_level: Optional[int] = None
    current_level: Optional[int] = None
    paternal_mutations: int = 0
    maternal_mutations: int = 0
    notes: Optional[str] = None
    health: Optional[float] = None
    stamina: Optional[float] = None
    oxygen: Optional[float] = None
    food: Optional[float] = None
    weight: Optional[float] = None
    damage: Optional[float] = None
    speed: Optional[float] = None
    torpor: Optional[float] = None
