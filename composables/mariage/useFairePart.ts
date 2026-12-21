// Auteur : GUERRINF - Florian Guerrin
// Modèle du faire-part (parametres.fairePart) : schéma, valeurs par défaut, nuanciers,
// et composition des textes affichés (dates en toutes lettres, replis quand une information manque).
// Documentation du schéma : /srv/florian/docs/FAIRE-PART.md

// ─── Schéma ────────────────────────────────────────────────────────────────
export type ModeleFairePart = 'classique' | 'editorial' | 'botanique' | 'gravure'
export type PoliceNoms = 'script' | 'romaine' | 'capitales'
export type TeintePapier = 'ivoire' | 'coton' | 'coquille' | 'kraft' | 'sauge'
export type TeinteEncre = 'brun' | 'encre' | 'terre' | 'sauge'
export type CouleurEnveloppe = 'kraft' | 'ivoire' | 'sauge' | 'brun' | 'lin'
export type DoublureEnveloppe = 'aucune' | 'rayures' | 'feuillage' | 'quadrille' | 'semis'
export type CireCachet = 'brique' | 'brun' | 'sauge' | 'ocre' | 'ivoire'

export interface ImageFairePart {
  id: string                    // id du média (POST /admin/medias) : seul l'id est enregistré
  url: string                   // reconstruite à la lecture : `${base API}/medias/<id>.webp`
  largeur: number; hauteur: number
  x?: number; y?: number        // point d'intérêt en % (cadrage), 50/50 par défaut
  opacite?: number              // pour le fond seulement (0.1 → 1)
}
export interface EtapeProgramme { id: string; titre: string; heure: string; lieuId: string | null; note: string }

export interface FairePart {
  version: 1
  modele: ModeleFairePart
  police: PoliceNoms
  papier: TeintePapier
  encre: TeinteEncre
  textes: {
    annonce: string           // formule d'annonce, au-dessus des prénoms
    prenom1: string           // vide → parametres.maries.prenom1
    prenom2: string
    monogramme: string        // vide → initiales « F & L »
    invitation: string        // phrase d'invitation, sous les prénoms
    message: string           // message personnel (verso, page invité)
    mentionReponse: string    // {date} = date limite de réponse
    mentionSansDate: string   // quand aucune date limite n'est fixée
    destinataire: string      // écrit sur l'enveloppe, {prenom}
    merciPresent: string      // {prenom}
    merciAbsent: string
  }
  afficher: {
    monogramme: boolean
    nomsDeFamille: boolean
    dateEnLettres: boolean    // « vingt-cinq septembre deux mille vingt-sept »
    heure: boolean
    lieu: boolean             // lieu de la cérémonie au recto
    programme: boolean        // programme au verso et sur la page invité
    message: boolean
    mentionReponse: boolean
  }
  programme: EtapeProgramme[]
  images: { photo: ImageFairePart | null; ornement: ImageFairePart | null; fond: ImageFairePart | null }
  enveloppe: { couleur: CouleurEnveloppe; doublure: DoublureEnveloppe; cachet: CireCachet }
}

/** Données du mariage nécessaires au rendu (sous-ensemble des paramètres, ou bloc `mariage` de l'API publique). */
export interface MariagePourFairePart {
  maries: { prenom1: string; nom1: string; prenom2: string; nom2: string } | null
  date: string | null
  heure: string | null
  lieux: { id: string; titre: string; nom: string; adresse: string; heure: string; lienCarte: string }[]
  dateLimiteReponse: string | null
}

export function fairePartParDefaut(): FairePart {
  return {
    version: 1,
    modele: 'classique',
    police: 'script',
    papier: 'ivoire',
    encre: 'brun',
    textes: {
      annonce: 'Avec la joie de leurs familles',
      prenom1: '',
      prenom2: '',
      monogramme: '',
      invitation: 'vous invitent à célébrer leur mariage',
      message: 'Votre présence à nos côtés sera le plus beau des cadeaux. Venez comme vous êtes, avec l’envie de danser.',
      mentionReponse: 'Réponse souhaitée avant le {date}',
      mentionSansDate: 'Réponse souhaitée dès que possible',
      destinataire: 'Pour {prenom}',
      merciPresent: 'Merci, {prenom}. Nous avons hâte de partager ce jour avec vous.',
      merciAbsent: 'Merci de nous avoir répondu, {prenom}. Vous nous manquerez, et nous penserons à vous.',
    },
    afficher: {
      monogramme: true, nomsDeFamille: false, dateEnLettres: true, heure: true,
      lieu: true, programme: true, message: true, mentionReponse: true,
    },
    programme: [
      { id: 'p-ceremonie', titre: 'Cérémonie', heure: '', lieuId: 'ceremonie', note: '' },
      { id: 'p-vin', titre: 'Vin d’honneur', heure: '', lieuId: 'reception', note: '' },
      { id: 'p-diner', titre: 'Dîner & soirée', heure: '', lieuId: 'reception', note: '' },
    ],
    images: { photo: null, ornement: null, fond: null },
    enveloppe: { couleur: 'kraft', doublure: 'feuillage', cachet: 'brique' },
  }
}

/**
 * Fusionne un modèle enregistré (éventuellement partiel ou ancien) avec les valeurs par défaut.
 * `pBaseApi` sert à reconstruire l'URL des images à partir de leur id (l'URL dépend de l'environnement).
 */
export function fusionnerFairePart(pSource?: Record<string, any> | null, pBaseApi = ''): FairePart {
  const lD = fairePartParDefaut()
  const lS = (pSource && typeof pSource === 'object') ? pSource : {}
  const lDans = <T>(pListe: readonly T[], pV: any, pRepli: T): T => (pListe.includes(pV) ? pV : pRepli)
  return {
    version: 1,
    modele: lDans(['classique', 'editorial', 'botanique', 'gravure'] as const, lS.modele, lD.modele),
    police: lDans(['script', 'romaine', 'capitales'] as const, lS.police, lD.police),
    papier: lDans(Object.keys(FP_PAPIERS) as TeintePapier[], lS.papier, lD.papier),
    encre: lDans(Object.keys(FP_ENCRES) as TeinteEncre[], lS.encre, lD.encre),
    textes: { ...lD.textes, ...pick(lS.textes, lD.textes, 'string') },
    afficher: { ...lD.afficher, ...pick(lS.afficher, lD.afficher, 'boolean') },
    programme: Array.isArray(lS.programme)
      ? lS.programme.filter((pE: any) => pE && typeof pE === 'object').map((pE: any, pI: number) => ({
        id: String(pE.id ?? `p-${pI}`), titre: String(pE.titre ?? ''), heure: String(pE.heure ?? ''),
        lieuId: pE.lieuId ? String(pE.lieuId) : null, note: String(pE.note ?? ''),
      }))
      : lD.programme,
    images: {
      photo: image(lS.images?.photo, pBaseApi), ornement: image(lS.images?.ornement, pBaseApi), fond: image(lS.images?.fond, pBaseApi),
    },
    enveloppe: {
      couleur: lDans(Object.keys(FP_ENVELOPPES) as CouleurEnveloppe[], lS.enveloppe?.couleur, lD.enveloppe.couleur),
      doublure: lDans(['aucune', 'rayures', 'feuillage', 'quadrille', 'semis'] as const, lS.enveloppe?.doublure, lD.enveloppe.doublure),
      cachet: lDans(Object.keys(FP_CIRES) as CireCachet[], lS.enveloppe?.cachet, lD.enveloppe.cachet),
    },
  }
}
/** Forme enregistrée dans parametres.fairePart : les images ne gardent que leur id (pas d'URL absolue). */
export function fairePartPourEnregistrement(pFp: FairePart): Record<string, any> {
  const lCopie: any = JSON.parse(JSON.stringify(pFp))
  for (const lCle of ['photo', 'ornement', 'fond']) {
    const lI = lCopie.images[lCle]
    if (lI?.id) delete lI.url
  }
  return lCopie
}
function pick(pSource: any, pModele: Record<string, any>, pType: string) {
  const lR: Record<string, any> = {}
  if (!pSource || typeof pSource !== 'object') return lR
  for (const lCle of Object.keys(pModele)) if (typeof pSource[lCle] === pType) lR[lCle] = pSource[lCle]
  return lR
}
function image(pI: any, pBase: string): ImageFairePart | null {
  if (!pI || typeof pI !== 'object') return null
  const lId = typeof pI.id === 'string' ? pI.id : ''
  const lUrl = lId && /^[A-Za-z0-9_-]+$/.test(lId) ? `${pBase.replace(/\/$/, '')}/medias/${lId}.webp` : (typeof pI.url === 'string' ? pI.url : '')
  if (!lUrl) return null
  return {
    id: lId, url: lUrl, largeur: Number(pI.largeur) || 0, hauteur: Number(pI.hauteur) || 0,
    x: Number.isFinite(pI.x) ? pI.x : 50, y: Number.isFinite(pI.y) ? pI.y : 50,
    opacite: Number.isFinite(pI.opacite) ? pI.opacite : 1,
  }
}

// ─── Nuanciers (tirés de la palette du carnet) ──────────────────────────────
export const FP_PAPIERS: Record<TeintePapier, { libelle: string; fond: string; filet: string }> = {
  ivoire: { libelle: 'Ivoire', fond: '#f8f2e6', filet: '#d9ccb6' },
  coton: { libelle: 'Coton', fond: '#fcfaf5', filet: '#e0d7c7' },
  coquille: { libelle: 'Coquille d’œuf', fond: '#f2eadb', filet: '#d2c3a8' },
  kraft: { libelle: 'Kraft', fond: '#e3d3b8', filet: '#bfa67f' },
  sauge: { libelle: 'Sauge pâle', fond: '#e5e8db', filet: '#bfc6ae' },
}
export const FP_ENCRES: Record<TeinteEncre, { libelle: string; texte: string; orne: string }> = {
  brun: { libelle: 'Brun sépia', texte: '#4a3426', orne: '#6f7f62' },
  encre: { libelle: 'Encre de noix', texte: '#2e211a', orne: '#5d6d53' },
  terre: { libelle: 'Terre d’ombre', texte: '#65503f', orne: '#7f8c70' },
  sauge: { libelle: 'Vert sauge', texte: '#3f4d38', orne: '#6f7f62' },
}
export const FP_ENVELOPPES: Record<CouleurEnveloppe, { libelle: string; fond: string; pli: string; ecriture: string }> = {
  kraft: { libelle: 'Kraft', fond: '#d9c3a0', pli: '#b89c74', ecriture: '#4a3426' },
  ivoire: { libelle: 'Ivoire', fond: '#f3ead9', pli: '#d6c6aa', ecriture: '#4a3426' },
  lin: { libelle: 'Lin', fond: '#e6dccb', pli: '#c7b597', ecriture: '#4a3426' },
  sauge: { libelle: 'Sauge', fond: '#b9c2a8', pli: '#97a284', ecriture: '#33402e' },
  brun: { libelle: 'Chocolat', fond: '#5e4535', pli: '#4a3528', ecriture: '#f1e7d6' },
}
export const FP_CIRES: Record<CireCachet, { libelle: string; cire: string; ombre: string; reflet: string }> = {
  brique: { libelle: 'Brique', cire: '#8f3f30', ombre: '#6c2c21', reflet: '#b0604d' },
  brun: { libelle: 'Brun', cire: '#5a3f2e', ombre: '#3f2b1f', reflet: '#7f6049' },
  sauge: { libelle: 'Sauge', cire: '#66765a', ombre: '#4b5841', reflet: '#8a9a7c' },
  ocre: { libelle: 'Ocre doré', cire: '#a87d36', ombre: '#7f5c23', reflet: '#c9a35c' },
  ivoire: { libelle: 'Ivoire', cire: '#e6dcc8', ombre: '#bfae90', reflet: '#f7f1e5' },
}
export const FP_MODELES: { valeur: ModeleFairePart; libelle: string; description: string }[] = [
  { valeur: 'classique', libelle: 'Classique', description: 'Centré, monogramme couronné, double filet.' },
  { valeur: 'editorial', libelle: 'Éditorial', description: 'Asymétrique, photo pleine page, grande date.' },
  { valeur: 'botanique', libelle: 'Botanique', description: 'Rameaux de sauge dessinés au trait.' },
  { valeur: 'gravure', libelle: 'Gravure', description: 'Tout en capitales, date en chiffres romains.' },
]
export const FP_POLICES: { valeur: PoliceNoms; libelle: string }[] = [
  { valeur: 'script', libelle: 'Écriture' },
  { valeur: 'romaine', libelle: 'Romaine italique' },
  { valeur: 'capitales', libelle: 'Capitales' },
]

// ─── Nombres et dates en toutes lettres ─────────────────────────────────────
const mUnites = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf']
const mDizaines = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante']

/** 0 → 99 en lettres (orthographe traditionnelle : « vingt et un », « soixante-dix »). */
export function nombreEnLettres(pN: number): string {
  if (pN < 20) return mUnites[pN]
  if (pN < 70) {
    const lD = Math.floor(pN / 10); const lU = pN % 10
    if (lU === 0) return mDizaines[lD]
    return lU === 1 ? `${mDizaines[lD]} et un` : `${mDizaines[lD]}-${mUnites[lU]}`
  }
  if (pN < 80) return pN === 71 ? 'soixante et onze' : `soixante-${mUnites[pN - 60]}`
  if (pN === 80) return 'quatre-vingts'
  return `quatre-vingt-${mUnites[pN - 80]}`
}
function anneeEnLettres(pA: number): string {
  const lMilliers = Math.floor(pA / 1000); const lReste = pA % 1000
  const lCentaines = Math.floor(lReste / 100); const lFin = lReste % 100
  let lT = lMilliers === 1 ? 'mille' : `${nombreEnLettres(lMilliers)} mille`
  if (lCentaines) lT += lCentaines === 1 ? ' cent' : ` ${nombreEnLettres(lCentaines)} cent${lFin ? '' : 's'}`
  if (lFin) lT += ` ${nombreEnLettres(lFin)}`
  return lT
}
const mRomains: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
export function enRomains(pN: number): string {
  let lN = pN; let lT = ''
  for (const [lV, lS] of mRomains) while (lN >= lV) { lT += lS; lN -= lV }
  return lT
}
const mMois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
const mJours = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']

/** « 15:00 » → « quinze heures », « 15:30 » → « quinze heures trente », « 12:00 » → « midi ». */
export function heureEnLettres(pH: string): string {
  const lM = /^(\d{1,2}):(\d{2})/.exec(pH ?? ''); if (!lM) return ''
  const lH = Number(lM[1]); const lMin = Number(lM[2])
  const lBase = lH === 12 ? 'midi' : lH === 0 ? 'minuit' : `${nombreEnLettres(lH)} heure${lH > 1 ? 's' : ''}`
  return lMin ? `${lBase} ${nombreEnLettres(lMin)}` : lBase
}
/** « 15:00 » → « 15 h », « 15:30 » → « 15 h 30 » (espaces fines insécables). */
export function heureCourte(pH: string): string {
  const lM = /^(\d{1,2}):(\d{2})/.exec(pH ?? ''); if (!lM) return pH ?? ''
  return `${Number(lM[1])} h${lM[2] !== '00' ? ` ${lM[2]}` : ''}`
}
function partiesDate(pD: string) {
  const [lA, lM, lJ] = pD.split('-').map(Number)
  const lJourSemaine = new Date(Date.UTC(lA, lM - 1, lJ)).getUTCDay()
  return { a: lA, m: lM, j: lJ, jour: mJours[lJourSemaine], mois: mMois[lM - 1] }
}

// ─── Composition du faire-part ──────────────────────────────────────────────
export interface FairePartCompose {
  prenom1: string; prenom2: string; nom1: string; nom2: string
  monogramme: [string, string]
  annonce: string; invitation: string; message: string
  date: {
    connue: boolean
    jour: string              // « samedi »
    ligne: string             // « vingt-cinq septembre » | « 25 septembre »
    annee: string             // « deux mille vingt-sept » | « 2027 »
    complete: string          // « Samedi 25 septembre 2027 » | « Date à venir »
    chiffres: string          // « 25 · 09 · 2027 »
    romains: string           // « XXV · IX · MMXXVII »
    j: string; m: string; a: string
  }
  heure: string               // « à quinze heures » ou ''
  heureCourte: string         // « 15 h » ou ''
  lieu: { nom: string; adresse: string; connu: boolean }
  programme: { id: string; titre: string; heure: string; lieuNom: string; adresse: string; lienCarte: string; note: string; lieuConnu: boolean }[]
  mentionReponse: string
  dateLimite: string          // « 1er juillet 2027 » ou ''
}

const mLieuInconnu = 'Lieu dévoilé prochainement'

/** Assemble tout ce qu'affichent le recto, le verso et la page invité, avec des replis élégants. */
export function composerFairePart(pFp: FairePart, pM: MariagePourFairePart): FairePartCompose {
  const lMaries = pM.maries ?? { prenom1: 'Florian', nom1: 'GUERRIN', prenom2: 'Lisa', nom2: 'RAVAGLI' }
  const lP1 = pFp.textes.prenom1.trim() || lMaries.prenom1 || 'Florian'
  const lP2 = pFp.textes.prenom2.trim() || lMaries.prenom2 || 'Lisa'
  const lMono = pFp.textes.monogramme.trim()
  const lMonogramme: [string, string] = lMono
    ? [lMono.charAt(0), lMono.replace(/[\s&]+/g, '').charAt(1) || lP2.charAt(0)]
    : [lP1.charAt(0).toUpperCase(), lP2.charAt(0).toUpperCase()]

  let lDate: FairePartCompose['date']
  if (pM.date && /^\d{4}-\d{2}-\d{2}$/.test(pM.date)) {
    const lD = partiesDate(pM.date)
    const lLettres = pFp.afficher.dateEnLettres
    lDate = {
      connue: true,
      jour: lD.jour,
      ligne: lLettres ? `${lD.j === 1 ? 'premier' : nombreEnLettres(lD.j)} ${lD.mois}` : `${lD.j === 1 ? '1er' : lD.j} ${lD.mois}`,
      annee: lLettres ? anneeEnLettres(lD.a) : String(lD.a),
      complete: `${capitaliser(lD.jour)} ${lD.j === 1 ? '1er' : lD.j} ${lD.mois} ${lD.a}`,
      chiffres: `${String(lD.j).padStart(2, '0')} · ${String(lD.m).padStart(2, '0')} · ${lD.a}`,
      romains: `${enRomains(lD.j)} · ${enRomains(lD.m)} · ${enRomains(lD.a)}`,
      j: String(lD.j).padStart(2, '0'), m: String(lD.m).padStart(2, '0'), a: String(lD.a),
    }
  } else {
    lDate = { connue: false, jour: '', ligne: 'Date à venir', annee: '', complete: 'Date à venir', chiffres: 'Date à venir', romains: 'Date à venir', j: '', m: '', a: '' }
  }

  const lHeureBrute = pM.heure || pM.lieux.find((pL) => pL.id === 'ceremonie')?.heure || ''
  const lHeure = pFp.afficher.heure && lHeureBrute && lDate.connue
    ? (pFp.afficher.dateEnLettres ? `à ${heureEnLettres(lHeureBrute)}` : `à ${heureCourte(lHeureBrute)}`) : ''

  const lCeremonie = pM.lieux.find((pL) => pL.id === 'ceremonie') ?? pM.lieux[0]
  const lLieu = lCeremonie?.nom?.trim()
    ? { nom: lCeremonie.nom.trim(), adresse: lCeremonie.adresse?.trim() ?? '', connu: true }
    : { nom: mLieuInconnu, adresse: '', connu: false }

  const lProgramme = pFp.programme.filter((pE) => pE.titre.trim()).map((pE) => {
    const lL = pE.lieuId ? pM.lieux.find((pX) => pX.id === pE.lieuId) : undefined
    const lConnu = !!lL?.nom?.trim()
    return {
      id: pE.id, titre: pE.titre.trim(), note: pE.note.trim(),
      heure: heureCourte(pE.heure || (lL && pFp.programme.find((pX) => pX.lieuId === lL.id)?.id === pE.id ? lL.heure : '') || ''),
      lieuNom: pE.lieuId ? (lConnu ? lL!.nom.trim() : mLieuInconnu) : '',
      adresse: lConnu ? (lL!.adresse?.trim() ?? '') : '',
      lienCarte: lConnu ? (lL!.lienCarte?.trim() || (lL!.adresse?.trim() ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${lL!.nom} ${lL!.adresse}`)}` : '')) : '',
      lieuConnu: lConnu,
    }
  })

  const lLimite = pM.dateLimiteReponse && /^\d{4}-\d{2}-\d{2}$/.test(pM.dateLimiteReponse)
    ? (() => { const lD = partiesDate(pM.dateLimiteReponse!); return `${lD.j === 1 ? '1er' : lD.j} ${lD.mois} ${lD.a}` })()
    : ''
  const lMention = lLimite ? pFp.textes.mentionReponse.replace(/\{date\}/g, lLimite) : pFp.textes.mentionSansDate

  return {
    prenom1: lP1, prenom2: lP2, nom1: lMaries.nom1 ?? '', nom2: lMaries.nom2 ?? '',
    monogramme: lMonogramme,
    annonce: typo(pFp.textes.annonce.trim()), invitation: typo(pFp.textes.invitation.trim()), message: typo(pFp.textes.message.trim()),
    date: lDate, heure: lHeure, heureCourte: lHeureBrute && lDate.connue ? heureCourte(lHeureBrute) : '',
    lieu: lLieu, programme: lProgramme, mentionReponse: typo(lMention), dateLimite: lLimite,
  }
}

/** Typographie française : espace fine insécable avant ? ! ; : et à l'intérieur des guillemets. */
export function typo(pT: string): string {
  return (pT ?? '')
    .replace(/\s*([?!;:])(?=\s|$)/g, '\u202F$1')
    .replace(/«\s*/g, '«\u202F').replace(/\s*»/g, '\u202F»')
}

/** Remplace {prenom} dans une phrase (enveloppe, remerciements). */
export function avecPrenom(pTexte: string, pPrenom: string): string {
  return typo(pTexte).replace(/\{prenom\}/g, pPrenom || '').replace(/\s+([,.])/g, '$1').replace(/,\s*\./g, '.').trim()
}
function capitaliser(pT: string) { return pT.charAt(0).toUpperCase() + pT.slice(1) }

/** Variables CSS d'une carte (papier, encre, filets, ornements). */
export function stylesFairePart(pFp: FairePart): Record<string, string> {
  const lP = FP_PAPIERS[pFp.papier]; const lE = FP_ENCRES[pFp.encre]
  return { '--fp-papier': lP.fond, '--fp-filet': lP.filet, '--fp-encre': lE.texte, '--fp-orne': lE.orne }
}

/** Mariage d'exemple : sert à l'aperçu quand les réglages sont encore vides. */
export const FP_INVITE_EXEMPLE = { prenom: 'Marie', nom: 'DUPONT' }
