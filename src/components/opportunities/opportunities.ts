import type { Coordinates } from '../../services/location'

export type Language = 'en' | 'nl' | 'es'

export type OpportunityRole = 'dentalHygienist' | 'dentalAssistant' | 'dentist'

export type ApplicationState =
  | 'idle'
  | 'submitting'
  | 'applied'
  | 'login-required'
  | 'profile-required'
  | 'closed'
  | 'error'

export type Opportunity = {
  id: string
  role: OpportunityRole
  clinic: string
  area: string
  coordinates: Coordinates | null
  type: 'temporary' | 'permanent'
  time: string
  rate: string
  color: string
  initials: string
}

export const opportunityCopy = {
  en: {
    roles: {
      dentalHygienist: 'Dental hygienist',
      dentalAssistant: 'Dental assistant',
      dentist: 'Dentist',
    },
    eyebrow: 'YOUR NEXT STEP IN DENTAL CARE',
    title: 'Find work that feels right.',
    intro:
      'Explore dental practices, flexible shifts and permanent roles. Find a place where you can make a difference.',
    live: 'Current vacancies published by practices.',
    search: 'Role, practice or keyword',
    location: 'City or area',
    type: 'Employment type',
    all: 'All opportunities',
    temporary: 'Temporary',
    permanent: 'Permanent',
    saved: 'Saved only',
    save: 'Save opportunity',
    unsave: 'Remove saved opportunity',
    apply: 'Apply',
    applying: 'Applying…',
    applied: 'Applied',
    loginToApply: 'Log in to apply',
    applyError: 'Application failed. Please try again.',
    results: 'opportunities shown',
    loadedOnly: 'The map, distance and saved filters use the listings loaded so far.',
    retry: 'Try again',
    more: 'Load more',
    profileRequired: 'Add a professional profile to apply',
    vacancyClosed: 'This vacancy is no longer available.',
    loading: 'Loading live vacancies…',
    loadError: 'Vacancies could not be loaded. Please try again.',
    empty: 'No opportunities match your search.',
    hint: 'Try a different keyword, location or employment type.',
    reset: 'Clear filters',
  },
  nl: {
    roles: {
      dentalHygienist: 'Mondhygiënist',
      dentalAssistant: 'Tandartsassistent',
      dentist: 'Tandarts',
    },
    eyebrow: 'JOUW VOLGENDE STAP IN DE MONDZORG',
    title: 'Vind werk dat bij je past.',
    intro:
      'Ontdek tandartspraktijken, flexibele diensten en vaste banen. Vind een plek waar jij het verschil maakt.',
    live: 'Actuele vacatures van praktijken.',
    search: 'Functie, praktijk of trefwoord',
    location: 'Stad of regio',
    type: 'Dienstverband',
    all: 'Alle kansen',
    temporary: 'Waarneming',
    permanent: 'Vaste baan',
    saved: 'Alleen bewaard',
    save: 'Bewaar vacature',
    unsave: 'Verwijder bewaarde vacature',
    apply: 'Solliciteren',
    applying: 'Bezig met solliciteren…',
    applied: 'Aangemeld',
    loginToApply: 'Log in om te solliciteren',
    applyError: 'Solliciteren is niet gelukt. Probeer het opnieuw.',
    results: 'vacatures getoond',
    loadedOnly:
      'De kaart, afstandsfilter en bewaarde vacatures gebruiken alleen geladen vacatures.',
    retry: 'Probeer opnieuw',
    more: 'Meer laden',
    profileRequired: 'Voeg een professioneel profiel toe om te solliciteren',
    vacancyClosed: 'Deze vacature is niet meer beschikbaar.',
    loading: 'Actuele vacatures laden…',
    loadError: 'Vacatures konden niet worden geladen. Probeer het opnieuw.',
    empty: 'Geen kansen gevonden voor je zoekopdracht.',
    hint: 'Probeer een ander trefwoord, een andere locatie of een ander dienstverband.',
    reset: 'Wis filters',
  },
  es: {
    roles: {
      dentalHygienist: 'Higienista dental',
      dentalAssistant: 'Auxiliar dental',
      dentist: 'Dentista',
    },
    eyebrow: 'TU PRÓXIMO PASO EN SALUD DENTAL',
    title: 'Encuentra un trabajo a tu medida.',
    intro:
      'Explora clínicas dentales, turnos flexibles y puestos fijos. Encuentra un lugar donde marcar la diferencia.',
    live: 'Vacantes actuales publicadas por clínicas.',
    search: 'Puesto, clínica o palabra clave',
    location: 'Ciudad o zona',
    type: 'Tipo de contrato',
    all: 'Todas las oportunidades',
    temporary: 'Temporal',
    permanent: 'Fijo',
    saved: 'Solo guardadas',
    save: 'Guardar oferta',
    unsave: 'Eliminar oferta guardada',
    apply: 'Solicitar',
    applying: 'Enviando solicitud…',
    applied: 'Solicitud enviada',
    loginToApply: 'Inicia sesión para solicitar',
    applyError: 'No se pudo enviar la solicitud. Inténtalo de nuevo.',
    results: 'vacantes mostradas',
    loadedOnly:
      'El mapa, la distancia y las ofertas guardadas solo usan las vacantes que ya has cargado.',
    retry: 'Reintentar',
    more: 'Cargar más',
    profileRequired: 'Añade un perfil profesional para postularte',
    vacancyClosed: 'Esta vacante ya no está disponible.',
    loading: 'Cargando vacantes actuales…',
    loadError: 'No se pudieron cargar las vacantes. Inténtalo de nuevo.',
    empty: 'No hay ofertas que coincidan con tu búsqueda.',
    hint: 'Prueba otra palabra clave, ubicación o tipo de contrato.',
    reset: 'Borrar filtros',
  },
}

export function filterOpportunities(
  items: Opportunity[],
  query: string,
  location: string,
  type: string,
  language: Language,
) {
  const copy = opportunityCopy[language]

  const normalize = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()

  return items.filter(
    (item) =>
      normalize(`${copy.roles[item.role]} ${item.clinic} ${item.area} ${copy[item.type]}`).includes(
        normalize(query),
      ) &&
      normalize(item.area).includes(normalize(location)) &&
      (type === 'all' || item.type === type),
  )
}
