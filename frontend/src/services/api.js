const API_URL = 'http://127.0.0.1:8000';
const LEGACY_MOJIBAKE_FEMALE = 'F\u00c3\u00aamea';

const LEGACY_FIELDS = {
  name: 'nome',
  species: 'especie',
  sex: 'sexo',
  origin: 'origem',
  wild_level: 'nivel_selvagem',
  post_tame_level: 'nivel_pos_tame',
  current_level: 'nivel_atual',
  health: 'vida',
  stamina: 'estamina',
  oxygen: 'oxigenio',
  food: 'comida',
  weight: 'peso',
  damage: 'dano',
  speed: 'velocidade',
  paternal_mutations: 'mutacoes_pai',
  maternal_mutations: 'mutacoes_mae',
  notes: 'notas',
  archived: 'arquivado',
  created_at: 'criado_em',
};

function toLegacySex(value) {
  if (value === 'Male') return 'Macho';
  if (value === 'Female') return 'Fêmea';
  if (value === 'Unknown') return 'Indefinido';
  return value;
}

function toLegacyOrigin(value) {
  if (value === 'Tamed') return 'Domado';
  if (value === 'Bred') return 'Nascido';
  return value;
}

function toLegacyValue(field, value) {
  if (field === 'sex') return toLegacySex(value);
  if (field === 'origin') return toLegacyOrigin(value);
  return value;
}

function toLegacyField(field) {
  return LEGACY_FIELDS[field] || field;
}

function normalizeSex(value) {
  if (['Male', 'Macho'].includes(value)) return 'Male';
  if (['Female', 'Fêmea', 'Femea', LEGACY_MOJIBAKE_FEMALE].includes(value)) return 'Female';
  if (['Unknown', 'Undefined', 'Indefinido'].includes(value)) return 'Unknown';
  return value;
}

function normalizeOrigin(value) {
  if (['Tamed', 'Domado'].includes(value)) return 'Tamed';
  if (['Bred', 'Born', 'Nascido'].includes(value)) return 'Bred';
  return value;
}

function normalizeDino(dino) {
  return {
    ...dino,
    name: dino.name ?? dino.nome,
    species: dino.species ?? dino.especie,
    sex: normalizeSex(dino.sex ?? dino.sexo),
    origin: normalizeOrigin(dino.origin ?? dino.origem),
    wild_level: dino.wild_level ?? dino.nivel_selvagem,
    post_tame_level: dino.post_tame_level ?? dino.nivel_pos_tame,
    current_level: dino.current_level ?? dino.nivel_atual,
    health: dino.health ?? dino.vida,
    stamina: dino.stamina ?? dino.estamina,
    oxygen: dino.oxygen ?? dino.oxigenio,
    food: dino.food ?? dino.comida,
    weight: dino.weight ?? dino.peso,
    damage: dino.damage ?? dino.dano,
    speed: dino.speed ?? dino.velocidade,
    torpor: dino.torpor,
    paternal_mutations: dino.paternal_mutations ?? dino.mutacoes_pai,
    maternal_mutations: dino.maternal_mutations ?? dino.mutacoes_mae,
    notes: dino.notes ?? dino.notas,
    archived: dino.archived ?? dino.arquivado ?? false,
    created_at: dino.created_at ?? dino.criado_em,
  };
}

function appendQueryAlias(query, field, value) {
  if (value === undefined || value === null || value === '') return;

  query.append(field, value);
  const legacyField = LEGACY_FIELDS[field];
  if (legacyField) query.append(legacyField, toLegacyValue(field, value));
}

function appendFormAlias(formData, field) {
  const legacyField = LEGACY_FIELDS[field];
  if (!legacyField || !formData.has(field) || formData.has(legacyField)) return;

  formData.append(legacyField, toLegacyValue(field, formData.get(field)));
}

function withLegacyFormAliases(formData) {
  Object.keys(LEGACY_FIELDS).forEach(field => appendFormAlias(formData, field));
  return formData;
}

function withLegacyJsonAliases(data) {
  const payload = { ...data };

  Object.entries(LEGACY_FIELDS).forEach(([field, legacyField]) => {
    if (field in data && !(legacyField in payload)) {
      payload[legacyField] = toLegacyValue(field, data[field]);
    }
  });

  return payload;
}

function getApiErrorMessage(error, fallback) {
  if (Array.isArray(error?.detail)) {
    return error.detail
      .map(item => {
        const field = Array.isArray(item.loc) ? item.loc.join('.') : 'request';
        return `${field}: ${item.msg}`;
      })
      .join(' | ');
  }

  return error?.detail || fallback;
}

export async function fetchDinos(params = {}) {
  const query = new URLSearchParams();

  appendQueryAlias(query, 'name', params.name);
  appendQueryAlias(query, 'species', params.species);
  appendQueryAlias(query, 'sex', params.sex);
  appendQueryAlias(query, 'origin', params.origin);

  if (params.order_by) {
    query.append('order_by', toLegacyField(params.order_by));
    query.append('desc', params.desc ?? true);
  }

  const response = await fetch(`${API_URL}/dinos?${query.toString()}`);
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(getApiErrorMessage(error, 'Error fetching dinos'));
  }

  const data = await response.json();
  return data.map(normalizeDino);
}

export async function uploadDino(formData) {
  const response = await fetch(`${API_URL}/upload`, {
    method: 'POST',
    body: withLegacyFormAliases(formData),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(getApiErrorMessage(error, 'Error registering dino'));
  }

  return response.json();
}

export async function analyzeDino(file) {
  const formData = new FormData();
  formData.append('file', file);
  const response = await fetch(`${API_URL}/analyze`, { method: 'POST', body: formData });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(getApiErrorMessage(error, 'Error analyzing screenshot'));
  }
  return response.json();
}

export async function createDino(data) {
  const response = await fetch(`${API_URL}/dinos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(getApiErrorMessage(error, 'Error saving dino'));
  }
  return response.json();
}

export async function deleteDino(id) {
  const response = await fetch(`${API_URL}/dinos/${id}`, { method: 'DELETE' });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(getApiErrorMessage(error, 'Error deleting dino'));
  }
  return response.json();
}

export async function updateDino(id, data) {
  const response = await fetch(`${API_URL}/dinos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(withLegacyJsonAliases(data)),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(getApiErrorMessage(error, 'Error updating dino'));
  }

  return normalizeDino(await response.json());
}
