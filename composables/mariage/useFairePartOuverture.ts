// Auteur : GUERRINF - Florian Guerrin
// Séquence d'ouverture de l'enveloppe en ligne, partagée par la page invité et l'aperçu du studio.
// Quatre mises en scène (classique, cachet brisé, carte qui glisse, retournement) ; avec un timbre,
// l'enveloppe arrive côté adresse et se retourne d'abord. `prefers-reduced-motion` : ouverture immédiate.
import { villeDepuisAdresse, type EnveloppeFairePart } from './useFairePartPage'
import { enRomains, type FairePartCompose, type MariagePourFairePart } from './useFairePart'

export interface EtatOuverture {
  face: 'dos' | 'recto'
  cachet: 'pose' | 'fissure' | 'brise' | 'saute'
  lienParti: boolean
  ouverte: boolean
  carte: 'dedans' | 'sortie' | 'devant'
  calqueLeve: boolean
  effet: boolean
  fondu: boolean
}

export function commenceParLeRecto(pE: Pick<EnveloppeFairePart, 'animation' | 'timbre'>): boolean {
  return pE.animation === 'pivote' || pE.timbre !== 'aucun'
}

export function useSequenceOuverture(pEnveloppe: () => EnveloppeFairePart, pFin?: () => void) {
  const etatInitial = (): EtatOuverture => ({
    face: commenceParLeRecto(pEnveloppe()) ? 'recto' : 'dos', cachet: 'pose', lienParti: false, ouverte: false,
    carte: 'dedans', calqueLeve: false, effet: false, fondu: false,
  })
  const etat = reactive<EtatOuverture>(etatInitial())
  const enCours = ref(false)
  const terminee = ref(false)
  let mMinuteries: ReturnType<typeof setTimeout>[] = []
  const plus = (pMs: number, pFaire: () => void) => { mMinuteries.push(setTimeout(pFaire, pMs)) }
  function annuler() { mMinuteries.forEach(clearTimeout); mMinuteries = [] }
  if (getCurrentInstance()) onBeforeUnmount(annuler)

  /** Remet l'enveloppe fermée (côté d'arrivée). */
  function reinitialiser() {
    annuler(); Object.assign(etat, etatInitial()); enCours.value = false; terminee.value = false
  }

  function ouvrir(pOptions: { sansFondu?: boolean } = {}) {
    if (enCours.value || terminee.value) return
    const lE = pEnveloppe()
    const lSobre = import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (lSobre) {
      Object.assign(etat, { face: 'dos', cachet: 'saute', lienParti: true, ouverte: true, carte: 'sortie', calqueLeve: true })
      terminee.value = true; pFin?.(); return
    }
    enCours.value = true
    let lT = 0
    if (etat.face === 'recto') {
      etat.face = 'dos'
      lT = lE.animation === 'pivote' ? 1150 : 880     // le retournement dure ≈ 740 ms, puis un temps
    }
    const lAnim = lE.animation
    if (lAnim === 'cachet') {
      plus(lT, () => { etat.cachet = 'fissure' })
      plus(lT + 230, () => { etat.cachet = 'brise' })
      lT += 380
    } else {
      plus(lT, () => { etat.cachet = 'saute' })
      lT += 120
    }
    plus(lT, () => { etat.lienParti = true })
    plus(lT + (lE.lien === 'aucun' ? 60 : 260), () => { etat.ouverte = true })
    lT += lE.lien === 'aucun' ? 60 : 260
    // la carte attend que le rabat soit ouvert : on a le temps de voir la doublure
    plus(lT + 1050, () => { etat.carte = 'sortie' })
    plus(lT + 1150, () => { if (lE.effet !== 'aucun') etat.effet = true })
    let lFin = lT + 1950
    if (lAnim === 'glisse') {
      plus(lT + 1900, () => { etat.carte = 'devant' })
      lFin = lT + 2700
    }
    plus(lFin - 250, () => { etat.calqueLeve = true })
    if (!pOptions.sansFondu) plus(lFin, () => { etat.fondu = true })
    plus(lFin + (pOptions.sansFondu ? 0 : 320), () => { enCours.value = false; terminee.value = true; pFin?.() })
  }

  /** État figé « ouverte » (aperçu du studio : voir la doublure). */
  function montrerOuverte() {
    annuler(); enCours.value = false; terminee.value = false
    Object.assign(etat, { face: 'dos', cachet: 'saute', lienParti: true, ouverte: true, carte: 'sortie', calqueLeve: false, effet: false, fondu: false })
  }

  return { etat, enCours, terminee, ouvrir, reinitialiser, montrerOuverte }
}

/** Textes portés par l'enveloppe : noms (bande, expéditeur, calque), date gravée, oblitération du timbre. */
export function infosEnveloppe(pM: MariagePourFairePart, pC: FairePartCompose) {
  const lD = pM.date && /^\d{4}-\d{2}-\d{2}$/.test(pM.date) ? pM.date.split('-').map(Number) : null
  const lCeremonie = pM.lieux.find((pL) => pL.id === 'ceremonie') ?? pM.lieux[0]
  return {
    noms: `${pC.prenom1} & ${pC.prenom2}`,
    dateGravee: lD ? `${lD[2]} · ${enRomains(lD[1])} · ${lD[0]}` : '',
    dateTimbre: lD ? `${lD[2]} · ${enRomains(lD[1])}` : '',
    annee: lD ? String(lD[0]) : '',
    ville: villeDepuisAdresse(lCeremonie?.adresse ?? ''),
  }
}
