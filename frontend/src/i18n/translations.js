export const LANGUAGE_KEY = 'ark_language';

export const LANGUAGES = {
  en: {
    code: 'en',
    label: 'English',
    shortLabel: 'EN',
    flag: '🇺🇸',
  },
  pt: {
    code: 'pt',
    label: 'Português',
    shortLabel: 'PT',
    flag: '🇧🇷',
  },
};

export const STAT_FIELDS = [
  { icon: '❤️', field: 'health', labelKey: 'stats.health', shortLabelKey: 'statsShort.health', pct: false },
  { icon: '⚡', field: 'stamina', labelKey: 'stats.stamina', shortLabelKey: 'statsShort.stamina', pct: false },
  { icon: '💧', field: 'oxygen', labelKey: 'stats.oxygen', shortLabelKey: 'statsShort.oxygen', pct: false },
  { icon: '🍖', field: 'food', labelKey: 'stats.food', shortLabelKey: 'statsShort.food', pct: false },
  { icon: '⚖️', field: 'weight', labelKey: 'stats.weight', shortLabelKey: 'statsShort.weight', pct: false },
  { icon: '⚔️', field: 'damage', labelKey: 'stats.damage', shortLabelKey: 'statsShort.damage', pct: true },
  { icon: '💨', field: 'speed', labelKey: 'stats.speed', shortLabelKey: 'statsShort.speed', pct: true },
  { icon: '😴', field: 'torpor', labelKey: 'stats.torpor', shortLabelKey: 'statsShort.torpor', pct: false },
];

export const SEX_OPTIONS = [
  { value: 'Female', labelKey: 'sex.female', style: 'female', icon: '♀' },
  { value: 'Male', labelKey: 'sex.male', style: 'male', icon: '♂' },
  { value: 'Unknown', labelKey: 'sex.unknown', style: 'neutral', icon: '?' },
];

export const ORIGIN_OPTIONS = [
  { value: 'Tamed', labelKey: 'origin.tamed' },
  { value: 'Bred', labelKey: 'origin.bred' },
];

const TRANSLATIONS = {
  en: {
    app: {
      brandSecondary: 'Breeding',
      loading: 'Loading...',
      emptyTitle: 'No Records',
      emptySubtitle: 'Add your first dinosaur using the side panel',
    },
    language: {
      label: 'Page language',
    },
    actions: {
      remove: 'Remove',
    },
    dino: {
      unnamed: 'Unnamed',
      wildLevel: 'Wild Level',
      registeredAt: ({ date }) => `registered on ${date}`,
    },
    filters: {
      searchPlaceholder: 'Search dino...',
      origin: 'Origin:',
      sex: 'Sex:',
      sortBy: 'Sort by:',
      default: 'Default',
      highest: 'Highest',
      lowest: 'Lowest',
    },
    folders: {
      all: 'All',
      add: 'New Folder',
      expand: 'Expand/collapse folders',
      previous: 'Previous folders',
      next: 'Next folders',
      modalTitle: 'New Folder',
      name: 'Folder Name',
      namePlaceholder: 'Folder name',
      count: ({ count }) => `${count} ${count === 1 ? 'dino' : 'dinos'}`,
      create: 'Create',
      delete: 'Delete folder',
      deleteNamed: ({ name }) => `Delete folder ${name}`,
      deleteConfirm: ({ name, count }) => `Delete folder "${name}"? ${count} ${count === 1 ? 'dinosaur will' : 'dinosaurs will'} remain in All.`,
    },
    panel: {
      openTitle: 'Add dinosaur',
      title: 'New Record',
      close: 'Close',
      screenshotSection: 'Attribute Screenshot',
      uploadReady: 'Drag or click to select',
      uploadHint: 'PNG, JPG - game screenshot',
      identification: 'Identification',
      name: 'Name',
      sex: 'Sex',
      history: 'History',
      origin: 'Origin',
      wildLevel: 'Wild Level',
      wildLevelPlaceholder: 'Wild level',
      currentLevel: 'Current Level',
      currentLevelPlaceholder: 'Current level',
      mutations: 'Mutations',
      paternalMutations: 'Paternal Mutations',
      maternalMutations: 'Maternal Mutations',
      folder: 'Folder',
      assignFolder: 'Assign to folder',
      noFolder: 'None',
      notes: 'Notes',
      notesPlaceholder: 'Notes about this dino...',
      select: 'Select',
      process: 'Analyze & Save',
      analyze: 'Analyze screenshot',
      reviewTitle: 'Check attributes before saving',
      reviewHint: 'Compare every value with the screenshot. Fill in missing values and correct OCR errors.',
      reviewMissing: ({ fields }) => `Missing attributes: ${fields}`,
      reviewInvalid: ({ field }) => `Invalid value for ${field}.`,
      reviewIncompleteConfirm: ({ fields }) => `These attributes are blank: ${fields}. Save this dino without them?`,
      saveReviewed: 'Save checked dino',
      processing: 'Processing OCR...',
      selectScreenshotError: 'Select a screenshot.',
      nameRequiredError: 'Fill in the dino name.',
      success: ({ name }) => `${name} registered successfully`,
    },
    modal: {
      identification: 'Identification',
      mutations: 'Mutations',
      attributes: 'Attributes',
      notes: 'Notes',
      cancel: 'Cancel',
      save: 'Save Changes',
      saving: 'Saving...',
      success: 'Saved successfully!',
    },
    messages: {
      registered: 'Dino registered!',
      deleteConfirm: ({ name }) => `Remove "${name}" from the database?`,
      deleted: ({ name }) => `${name} removed.`,
      deleteError: 'Error removing dino.',
      fetchError: 'Error fetching dinos',
      uploadError: 'Error registering dino',
      updateError: 'Error updating dino',
      removeError: 'Error deleting dino',
    },
    sex: {
      female: 'Female',
      male: 'Male',
      unknown: 'Unknown',
    },
    origin: {
      tamed: 'Tamed',
      bred: 'Bred',
    },
    stats: {
      health: 'Health',
      stamina: 'Stamina',
      oxygen: 'Oxygen',
      food: 'Food',
      weight: 'Weight',
      damage: 'Damage',
      speed: 'Speed',
      torpor: 'Torpor',
    },
    statsShort: {
      health: 'HP',
      stamina: 'STM',
      oxygen: 'OXY',
      food: 'FOOD',
      weight: 'WT',
      damage: 'DMG',
      speed: 'SPD',
      torpor: 'TORPOR',
    },
  },
  pt: {
    app: {
      brandSecondary: 'Breeding',
      loading: 'Carregando...',
      emptyTitle: 'Nenhum Registro',
      emptySubtitle: 'Cadastre seu primeiro dinossauro usando o painel lateral',
    },
    language: {
      label: 'Idioma da página',
    },
    actions: {
      remove: 'Remover',
    },
    dino: {
      unnamed: 'Sem nome',
      wildLevel: 'Nv. Selvagem',
      registeredAt: ({ date }) => `cadastrado em ${date}`,
    },
    filters: {
      searchPlaceholder: 'Buscar dino...',
      origin: 'Origem:',
      sex: 'Sexo:',
      sortBy: 'Ordenar por:',
      default: 'Padrão',
      highest: 'Maior',
      lowest: 'Menor',
    },
    folders: {
      all: 'Todos',
      add: 'Nova Pasta',
      expand: 'Expandir/recolher pastas',
      previous: 'Pastas anteriores',
      next: 'Próximas pastas',
      modalTitle: 'Nova Pasta',
      name: 'Nome da Pasta',
      namePlaceholder: 'Nome da pasta',
      count: ({ count }) => `${count} ${count === 1 ? 'dino' : 'dinos'}`,
      create: 'Criar',
      delete: 'Excluir pasta',
      deleteNamed: ({ name }) => `Excluir pasta ${name}`,
      deleteConfirm: ({ name, count }) => `Excluir a pasta "${name}"? ${count} ${count === 1 ? 'dinossauro continuará' : 'dinossauros continuarão'} em Todos.`,
    },
    panel: {
      openTitle: 'Cadastrar dinossauro',
      title: 'Novo Registro',
      close: 'Fechar',
      screenshotSection: 'Screenshot dos Atributos',
      uploadReady: 'Arraste ou clique para selecionar',
      uploadHint: 'PNG, JPG - screenshot do jogo',
      identification: 'Identificação',
      name: 'Nome',
      sex: 'Sexo',
      history: 'Histórico',
      origin: 'Origem',
      wildLevel: 'Nível Selvagem',
      wildLevelPlaceholder: 'Nível selvagem',
      currentLevel: 'Nível Atual',
      currentLevelPlaceholder: 'Nível atual',
      mutations: 'Mutações',
      paternalMutations: 'Mutações Pai',
      maternalMutations: 'Mutações Mãe',
      folder: 'Pasta',
      assignFolder: 'Associar à pasta',
      noFolder: 'Nenhuma',
      notes: 'Notas',
      notesPlaceholder: 'Observações sobre este dino...',
      select: 'Selecionar',
      process: 'Analisar & Salvar',
      analyze: 'Analisar print',
      reviewTitle: 'Confira os atributos antes de salvar',
      reviewHint: 'Compare cada valor com a print. Preencha os campos vazios e corrija erros do OCR.',
      reviewMissing: ({ fields }) => `Atributos vazios: ${fields}`,
      reviewInvalid: ({ field }) => `Valor inválido em ${field}.`,
      reviewIncompleteConfirm: ({ fields }) => `Estes atributos estão vazios: ${fields}. Salvar o dino sem eles?`,
      saveReviewed: 'Salvar dino conferido',
      processing: 'Processando OCR...',
      selectScreenshotError: 'Selecione uma screenshot.',
      nameRequiredError: 'Preencha o nome do dino.',
      success: ({ name }) => `${name} cadastrado com sucesso`,
    },
    modal: {
      identification: 'Identificação',
      mutations: 'Mutações',
      attributes: 'Atributos',
      notes: 'Notas',
      cancel: 'Cancelar',
      save: 'Salvar Alterações',
      saving: 'Salvando...',
      success: 'Salvo com sucesso!',
    },
    messages: {
      registered: 'Dino cadastrado!',
      deleteConfirm: ({ name }) => `Remover "${name}" do banco de dados?`,
      deleted: ({ name }) => `${name} removido.`,
      deleteError: 'Erro ao remover dino.',
      fetchError: 'Erro ao buscar dinos',
      uploadError: 'Erro ao cadastrar dino',
      updateError: 'Erro ao atualizar dino',
      removeError: 'Erro ao deletar dino',
    },
    sex: {
      female: 'Fêmea',
      male: 'Macho',
      unknown: 'Indefinido',
    },
    origin: {
      tamed: 'Domado',
      bred: 'Nascido',
    },
    stats: {
      health: 'Vida',
      stamina: 'Estamina',
      oxygen: 'Oxigênio',
      food: 'Comida',
      weight: 'Peso',
      damage: 'Dano',
      speed: 'Velocidade',
      torpor: 'Torpor',
    },
    statsShort: {
      health: 'VIDA',
      stamina: 'ESTAM',
      oxygen: 'OXI',
      food: 'COMIDA',
      weight: 'PESO',
      damage: 'DANO',
      speed: 'VEL',
      torpor: 'TORPOR',
    },
  },
};

export function translate(language, key, params = {}) {
  const activeLanguage = TRANSLATIONS[language] ? language : 'en';
  const value = getNestedValue(TRANSLATIONS[activeLanguage], key)
    ?? getNestedValue(TRANSLATIONS.en, key)
    ?? key;

  return typeof value === 'function' ? value(params) : value;
}

export function getOptionLabel(options, value, t) {
  const option = options.find(item => item.value === value);
  return option ? t(option.labelKey) : value;
}

function getNestedValue(source, path) {
  return path.split('.').reduce((current, key) => current?.[key], source);
}
