from typing import List, Optional

from fastapi import Depends, FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app.models import DinosaurStats
from app.ocr import extract_text, repair_panel_stats
from app.schemas import DinosaurCreate, DinosaurResponse, DinosaurUpdate
from app.services import parse_attributes


Base.metadata.create_all(bind=engine)

app = FastAPI(title="ARK Breeding API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SEX_ALIASES = {
    "Male": ["Male", "Macho"],
    "Female": ["Female", "Femea", "Fêmea", "FÃªmea"],
    "Unknown": ["Unknown", "Undefined", "Indefinido"],
}

ORIGIN_ALIASES = {
    "Tamed": ["Tamed", "Domado"],
    "Bred": ["Bred", "Born", "Nascido"],
}

ORDER_FIELD_MAP = {
    "id": "id",
    "name": "name",
    "nome": "name",
    "species": "species",
    "especie": "species",
    "sex": "sex",
    "sexo": "sex",
    "origin": "origin",
    "origem": "origin",
    "wild_level": "wild_level",
    "nivel_selvagem": "wild_level",
    "post_tame_level": "post_tame_level",
    "nivel_pos_tame": "post_tame_level",
    "current_level": "current_level",
    "nivel_atual": "current_level",
    "health": "health",
    "vida": "health",
    "stamina": "stamina",
    "estamina": "stamina",
    "oxygen": "oxygen",
    "oxigenio": "oxygen",
    "food": "food",
    "comida": "food",
    "weight": "weight",
    "peso": "weight",
    "damage": "damage",
    "dano": "damage",
    "speed": "speed",
    "velocidade": "speed",
    "torpor": "torpor",
    "paternal_mutations": "paternal_mutations",
    "mutacoes_pai": "paternal_mutations",
    "maternal_mutations": "maternal_mutations",
    "mutacoes_mae": "maternal_mutations",
    "created_at": "created_at",
    "criado_em": "created_at",
}


def first_value(*values):
    for value in values:
        if value not in (None, ""):
            return value
    return None


def parse_optional_int(value, default=None):
    if value in (None, ""):
        return default
    return int(value)


def normalize_choice(value, aliases):
    if value in (None, ""):
        return None
    normalized_input = str(value).strip().lower()
    for canonical, options in aliases.items():
        if normalized_input in [option.lower() for option in options]:
            return canonical
    return value


def equivalent_values(value, aliases):
    canonical = normalize_choice(value, aliases)
    if canonical is None:
        return []
    return aliases.get(canonical, [canonical])


def serialize_dinosaur(dinosaur: DinosaurStats) -> dict:
    return {
        "id": dinosaur.id,
        "name": dinosaur.name,
        "species": dinosaur.species,
        "sex": normalize_choice(dinosaur.sex, SEX_ALIASES),
        "origin": normalize_choice(dinosaur.origin, ORIGIN_ALIASES),
        "wild_level": dinosaur.wild_level,
        "post_tame_level": dinosaur.post_tame_level,
        "current_level": dinosaur.current_level,
        "health": dinosaur.health,
        "stamina": dinosaur.stamina,
        "oxygen": dinosaur.oxygen,
        "food": dinosaur.food,
        "weight": dinosaur.weight,
        "damage": dinosaur.damage,
        "speed": dinosaur.speed,
        "torpor": dinosaur.torpor,
        "paternal_mutations": dinosaur.paternal_mutations,
        "maternal_mutations": dinosaur.maternal_mutations,
        "notes": dinosaur.notes,
        "archived": bool(dinosaur.archived),
        "created_at": dinosaur.created_at,
    }


@app.post("/analyze", response_model=dict)
async def analyze_image(file: UploadFile = File(...)):
    image_content = await file.read()
    extracted_text = extract_text(image_content)
    return repair_panel_stats(image_content, parse_attributes(extracted_text))


@app.post("/dinos", response_model=DinosaurResponse)
def create_dinosaur(data: DinosaurCreate, db: Session = Depends(get_db)):
    if not data.name.strip():
        raise HTTPException(status_code=422, detail="Dinosaur name is required")
    new_dinosaur = DinosaurStats(**data.model_dump())
    new_dinosaur.sex = normalize_choice(data.sex, SEX_ALIASES)
    new_dinosaur.origin = normalize_choice(data.origin, ORIGIN_ALIASES)
    db.add(new_dinosaur)
    db.commit()
    db.refresh(new_dinosaur)
    return serialize_dinosaur(new_dinosaur)


@app.post("/upload", response_model=dict)
async def upload_image(
    file: UploadFile = File(...),
    name: Optional[str] = Form(None),
    legacy_name: Optional[str] = Form(None, alias="nome"),
    species: Optional[str] = Form(None),
    legacy_species: Optional[str] = Form(None, alias="especie"),
    sex: Optional[str] = Form(None),
    legacy_sex: Optional[str] = Form(None, alias="sexo"),
    origin: Optional[str] = Form(None),
    legacy_origin: Optional[str] = Form(None, alias="origem"),
    wild_level: Optional[str] = Form(None),
    legacy_wild_level: Optional[str] = Form(None, alias="nivel_selvagem"),
    post_tame_level: Optional[str] = Form(None),
    legacy_post_tame_level: Optional[str] = Form(None, alias="nivel_pos_tame"),
    current_level: Optional[str] = Form(None),
    legacy_current_level: Optional[str] = Form(None, alias="nivel_atual"),
    paternal_mutations: Optional[str] = Form(None),
    legacy_paternal_mutations: Optional[str] = Form(None, alias="mutacoes_pai"),
    maternal_mutations: Optional[str] = Form(None),
    legacy_maternal_mutations: Optional[str] = Form(None, alias="mutacoes_mae"),
    notes: Optional[str] = Form(None),
    legacy_notes: Optional[str] = Form(None, alias="notas"),
    db: Session = Depends(get_db),
):
    dinosaur_name = first_value(name, legacy_name)
    if not dinosaur_name:
        raise HTTPException(status_code=422, detail="Dinosaur name is required")

    image_content = await file.read()
    extracted_text = extract_text(image_content)
    extracted_attributes = repair_panel_stats(image_content, parse_attributes(extracted_text))

    new_dinosaur = DinosaurStats(
        **extracted_attributes,
        name=dinosaur_name,
        species=first_value(species, legacy_species),
        sex=normalize_choice(first_value(sex, legacy_sex), SEX_ALIASES),
        origin=normalize_choice(first_value(origin, legacy_origin), ORIGIN_ALIASES),
        wild_level=parse_optional_int(first_value(wild_level, legacy_wild_level)),
        post_tame_level=parse_optional_int(first_value(post_tame_level, legacy_post_tame_level)),
        current_level=parse_optional_int(first_value(current_level, legacy_current_level)),
        paternal_mutations=parse_optional_int(first_value(paternal_mutations, legacy_paternal_mutations), 0),
        maternal_mutations=parse_optional_int(first_value(maternal_mutations, legacy_maternal_mutations), 0),
        notes=first_value(notes, legacy_notes),
    )

    db.add(new_dinosaur)
    db.commit()
    db.refresh(new_dinosaur)

    return {
        "id": new_dinosaur.id,
        "name": new_dinosaur.name,
        "extracted_attributes": extracted_attributes,
    }


@app.get("/dinos", response_model=List[DinosaurResponse])
def list_dinosaurs(
    name: Optional[str] = Query(None),
    legacy_name: Optional[str] = Query(None, alias="nome"),
    species: Optional[str] = Query(None),
    legacy_species: Optional[str] = Query(None, alias="especie"),
    sex: Optional[str] = Query(None),
    legacy_sex: Optional[str] = Query(None, alias="sexo"),
    origin: Optional[str] = Query(None),
    legacy_origin: Optional[str] = Query(None, alias="origem"),
    order_by: Optional[str] = None,
    desc: bool = True,
    limit: int = 50,
    db: Session = Depends(get_db),
):
    query = db.query(DinosaurStats).filter(DinosaurStats.archived.is_(False))

    name_filter = first_value(name, legacy_name)
    species_filter = first_value(species, legacy_species)
    sex_filter = first_value(sex, legacy_sex)
    origin_filter = first_value(origin, legacy_origin)

    if name_filter:
        query = query.filter(DinosaurStats.name.contains(name_filter))
    if species_filter:
        query = query.filter(DinosaurStats.species.contains(species_filter))
    if sex_filter:
        query = query.filter(DinosaurStats.sex.in_(equivalent_values(sex_filter, SEX_ALIASES)))
    if origin_filter:
        query = query.filter(DinosaurStats.origin.in_(equivalent_values(origin_filter, ORIGIN_ALIASES)))

    sort_field = ORDER_FIELD_MAP.get(order_by)
    if sort_field:
        sort_column = getattr(DinosaurStats, sort_field)
        query = query.order_by(sort_column.desc() if desc else sort_column.asc())
    else:
        query = query.order_by(DinosaurStats.id.desc())

    return [serialize_dinosaur(dinosaur) for dinosaur in query.limit(limit).all()]


@app.delete("/dinos/reset")
def delete_all_dinosaurs(db: Session = Depends(get_db)):
    try:
        deleted_count = db.query(DinosaurStats).delete()
        db.commit()
        return {"deleted_count": deleted_count}
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(exc))


@app.delete("/dinos/{dinosaur_id}")
def delete_dinosaur(dinosaur_id: int, db: Session = Depends(get_db)):
    dinosaur = db.query(DinosaurStats).filter(DinosaurStats.id == dinosaur_id).first()
    if not dinosaur:
        raise HTTPException(status_code=404, detail="Dinosaur not found")

    db.delete(dinosaur)
    db.commit()

    return {"message": "Dinosaur deleted"}


@app.put("/dinos/{dinosaur_id}", response_model=DinosaurResponse)
def update_dinosaur(dinosaur_id: int, data: DinosaurUpdate, db: Session = Depends(get_db)):
    dinosaur = db.query(DinosaurStats).filter(DinosaurStats.id == dinosaur_id).first()
    if not dinosaur:
        raise HTTPException(status_code=404, detail="Dinosaur not found")

    payload = data.model_dump(exclude_unset=True)
    if "sex" in payload:
        payload["sex"] = normalize_choice(payload["sex"], SEX_ALIASES)
    if "origin" in payload:
        payload["origin"] = normalize_choice(payload["origin"], ORIGIN_ALIASES)

    for field, value in payload.items():
        setattr(dinosaur, field, value)

    db.commit()
    db.refresh(dinosaur)
    return serialize_dinosaur(dinosaur)
