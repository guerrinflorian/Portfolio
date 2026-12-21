// Auteur : GUERRINF - Florian Guerrin
// Modèle du faire-part (parametres.fairePart), schéma version 2 : format, couleurs, typographie, cadre,
// ornements, monogramme, finitions, photo, éléments libres, verso… + composition des textes affichés
// (dates en toutes lettres, replis quand une information manque).
// Les clés `enveloppe` et `page` appartiennent à useFairePartPage.ts (fusionnerEnveloppe / fusionnerPage).
// Documentation : /srv/florian/docs/FAIRE-PART.md
import { fusionnerEnveloppe, fusionnerPage, allegerImagesPage, type EnveloppeFairePart, type PageFairePart } from './useFairePartPage'
import {
  FP_ACCORDS, FP_CADRES, FP_DORURES, FP_FORMATS, FP_MODELES, FP_PALETTES, FP_TEXTURES, estHex, recetteModele,
  type CadreCarte, type CibleDorure, type CoucheOrnement, type Dorure, type FormatCarte, type ModeleCarte, type Relief,
  type Separateur, type StyleDate, type StyleMonogramme, type Texture,
} from './useFairePartStyle'
import { motifFP } from './useFairePartMotifs'

// ─── Schéma ────────────────────────────────────────────────────────────────
export interface ImageFairePart {
  id: string                    // id du média (POST /admin/medias) : seul l'id est enregistré
  url: string                   // reconstruite à la lecture : `${base API}/medias/<id>.webp`
  largeur: number; hauteur: number
  x?: number; y?: number        // point d'intérêt en % (cadrage), 50/50 par défaut
  opacite?: number              // pour le fond seulement (0.1 → 1)
}
export interface EtapeProgramme { id: string; titre: string; heure: string; lieuId: string | null; note: string }
export type FormePhoto = 'rectangle' | 'arche' | 'ovale' | 'cercle' | 'pleine' | 'polaroid'
export type FiltrePhoto = 'aucun' | 'sepia' | 'nb' | 'delave'
export type SorteElement = 'savethedate' | 'ruban' | 'washi' | 'timbre' | 'obliteration' | 'coeur' | 'etiquette' | 'texte' | 'motif'
export interface ElementCarte {
  id: string; sorte: SorteElement; face: 'recto' | 'verso'
  x: number; y: number          // centre, en % de la carte
  l: number                     // largeur, en % de la largeur de la carte
  r: number                     // rotation en degrés
  texte: string; motif: string; couleur: string; police: 'script' | 'texte' | 'capitales'
}
export type MiseVerso = 'programme' | 'colonnes' | 'epure' | 'citation'
export type CadreQr = 'aucun' | 'filet' | 'coins' | 'cercle'

export interface FairePart {
  version: 2
  modele: ModeleCarte
  format: FormatCarte
  couleurs: { palette: string | null; papier: string; encre: string; accent: string }
  typo: {
    accord: string
    noms: 'script' | 'romaine' | 'capitales'
    echelleNoms: number; echelleTexte: number; interlignage: number; approche: number
    alignement: 'centre' | 'gauche' | 'droite'
  }
  cadre: CadreCarte
  separateur: Separateur
  date: StyleDate
  ornements: CoucheOrnement[]
  monogramme: { style: StyleMonogramme; motif: string }
  finition: { dorure: Dorure; dorureSur: CibleDorure; relief: Relief; texture: Texture; imprimerTexture: boolean; dorureAplat: boolean }
  photo: { forme: FormePhoto; filtre: FiltrePhoto; afficher: boolean }
  elements: ElementCarte[]
  verso: { mise: MiseVerso; qrCadre: CadreQr; qrCentre: boolean; qrCouleur: 'encre' | 'accent'; citation: 'recto' | 'verso' | 'aucune' }
  textes: {
    annonce: string; prenom1: string; prenom2: string; monogramme: string; invitation: string; message: string
    mentionReponse: string; mentionSansDate: string; destinataire: string; merciPresent: string; merciAbsent: string
    citation: string; citationAuteur: string; dressCode: string; hashtag: string
  }
  afficher: {
    monogramme: boolean; nomsDeFamille: boolean; dateEnLettres: boolean; heure: boolean; lieu: boolean
    programme: boolean; message: boolean; mentionReponse: boolean; dressCode: boolean; hashtag: boolean
  }
  programme: EtapeProgramme[]
  images: { photo: ImageFairePart | null; ornement: ImageFairePart | null; fond: ImageFairePart | null }
  enveloppe: EnveloppeFairePart
  page: PageFairePart
}

/** Données du mariage nécessaires au rendu (sous-ensemble des paramètres, ou bloc `mariage` de l'API publique). */
export interface MariagePourFairePart {
  maries: { prenom1: string; nom1: string; prenom2: string; nom2: string } | null
  date: string | null
  heure: string | null
  lieux: { id: string; titre: string; nom: string; adresse: string; heure: string; lienCarte: string }[]
  dateLimiteReponse: string | null
}

const mTextesDefaut = (): FairePart['textes'] => ({
  annonce: 'Avec la joie de leurs familles',
  prenom1: '', prenom2: '', monogramme: '',
  invitation: 'vous invitent à célébrer leur mariage',
  message: 'Votre présence à nos côtés sera le plus beau des cadeaux. Venez comme vous êtes, avec l’envie de danser.',
  mentionReponse: 'Réponse souhaitée avant le {date}',
  mentionSansDate: 'Réponse souhaitée dès que possible',
  destinataire: 'Pour {prenom}',
  merciPresent: 'Merci, {prenom}. Nous avons hâte de partager ce jour avec vous.',
  merciAbsent: 'Merci de nous avoir répondu, {prenom}. Vous nous manquerez, et nous penserons à vous.',
  citation: '', citationAuteur: '', dressCode: '', hashtag: '',
})

export function fairePartParDefaut(): FairePart {
  const lR = recetteModele('classique')
  const lP = FP_PALETTES[0]
  return {
    version: 2,
    modele: 'classique',
    format: 'portrait',
    couleurs: { palette: lP.id, papier: lP.papier, encre: lP.encre, accent: lP.accent },
    typo: { accord: 'classique', noms: 'script', echelleNoms: 1, echelleTexte: 1, interlignage: 1, approche: 1, alignement: 'centre' },
    cadre: lR.cadre, separateur: lR.separateur, date: lR.date,
    ornements: lR.ornements.map((pO, pI) => ({ ...pO, id: `o${pI}` })),
    monogramme: { style: lR.monogramme, motif: lR.motifMonogramme ?? 'olivier' },
    finition: { dorure: 'aucune', dorureSur: 'noms', relief: 'aucun', texture: 'grain', imprimerTexture: false, dorureAplat: true },
    photo: { forme: 'rectangle', filtre: 'aucun', afficher: false },
    elements: [],
    verso: { mise: 'programme', qrCadre: 'aucun', qrCentre: false, qrCouleur: 'encre', citation: 'verso' },
    textes: mTextesDefaut(),
    afficher: { monogramme: true, nomsDeFamille: false, dateEnLettres: true, heure: true, lieu: true, programme: true, message: true, mentionReponse: true, dressCode: true, hashtag: true },
    programme: [
      { id: 'p-ceremonie', titre: 'Cérémonie', heure: '', lieuId: 'ceremonie', note: '' },
      { id: 'p-vin', titre: 'Vin d’honneur', heure: '', lieuId: 'reception', note: '' },
      { id: 'p-diner', titre: 'Dîner & soirée', heure: '', lieuId: 'reception', note: '' },
    ],
    images: { photo: null, ornement: null, fond: null },
    enveloppe: fusionnerEnveloppe(null),
    page: fusionnerPage(null),
  }
}

// Teintes de la version 1 (nommées) → couleurs v2
const mPapiersV1: Record<string, string> = { ivoire: '#f8f2e6', coton: '#fcfaf5', coquille: '#f2eadb', kraft: '#e3d3b8', sauge: '#e5e8db' }
const mEncresV1: Record<string, [string, string]> = { brun: ['#4a3426', '#6f7f62'], encre: ['#2e211a', '#5d6d53'], terre: ['#65503f', '#7f8c70'], sauge: ['#3f4d38', '#6f7f62'] }

const dans = <T>(pListe: readonly T[], pV: any, pRepli: T): T => (pListe.includes(pV) ? pV : pRepli)
const nombre = (pV: any, pMin: number, pMax: number, pRepli: number) => (typeof pV === 'number' && Number.isFinite(pV) ? Math.min(pMax, Math.max(pMin, pV)) : pRepli)
const chaine = (pV: any, pRepli = '', pMax = 2000) => (typeof pV === 'string' ? pV.slice(0, pMax) : pRepli)
const mPlacements = ['haut', 'bas', 'coins', 'coinsHaut', 'coinsBas', 'coins4', 'cotes', 'encadrement'] as const
const mSortes: SorteElement[] = ['savethedate', 'ruban', 'washi', 'timbre', 'obliteration', 'coeur', 'etiquette', 'texte', 'motif']

/**
 * Fusionne un modèle enregistré (v1, v2, partiel ou vide) avec les valeurs par défaut : le rendu est toujours complet.
 * `pBaseApi` sert à reconstruire l'URL des images à partir de leur id (l'URL dépend de l'environnement).
 */
export function fusionnerFairePart(pSource?: Record<string, any> | null, pBaseApi = ''): FairePart {
  const lD = fairePartParDefaut()
  const lS: Record<string, any> = (pSource && typeof pSource === 'object') ? pSource : {}
  const lV1 = lS.version !== 2
  const lModele = dans(FP_MODELES.map((pM) => pM.id), lS.modele, lD.modele)
  const lR = recetteModele(lModele)

  // Couleurs
  let lCouleurs = { ...lD.couleurs }
  if (lS.couleurs && typeof lS.couleurs === 'object') {
    lCouleurs = {
      palette: typeof lS.couleurs.palette === 'string' ? lS.couleurs.palette : null,
      papier: estHex(lS.couleurs.papier) ? lS.couleurs.papier : lD.couleurs.papier,
      encre: estHex(lS.couleurs.encre) ? lS.couleurs.encre : lD.couleurs.encre,
      accent: estHex(lS.couleurs.accent) ? lS.couleurs.accent : lD.couleurs.accent,
    }
  } else if (lV1 && (lS.papier || lS.encre)) {
    const lE = mEncresV1[lS.encre] ?? mEncresV1.brun
    lCouleurs = { palette: null, papier: mPapiersV1[lS.papier] ?? lD.couleurs.papier, encre: lE[0], accent: lE[1] }
  }

  const lT = lS.typo && typeof lS.typo === 'object' ? lS.typo : {}
  const lTextes = { ...lD.textes }
  for (const lCle of Object.keys(lTextes) as (keyof FairePart['textes'])[]) if (typeof lS.textes?.[lCle] === 'string') lTextes[lCle] = lS.textes[lCle].slice(0, 2000)
  const lAfficher = { ...lD.afficher }
  for (const lCle of Object.keys(lAfficher) as (keyof FairePart['afficher'])[]) if (typeof lS.afficher?.[lCle] === 'boolean') lAfficher[lCle] = lS.afficher[lCle]

  // Ce que la v1 ne connaissait pas vient de la recette du modèle.
  const lOrnSrc = Array.isArray(lS.ornements) ? lS.ornements : lR.ornements
  const lOrnements: CoucheOrnement[] = lOrnSrc.filter((pO: any) => pO && motifFP(pO.motif)).slice(0, 6).map((pO: any, pI: number) => ({
    id: chaine(pO.id, `o${pI}`, 20) || `o${pI}`, motif: pO.motif, placement: dans(mPlacements, pO.placement, 'haut'),
    couleur: pO.couleur === 'encre' || pO.couleur === 'dorure' || estHex(pO.couleur) ? pO.couleur : 'accent',
    taille: nombre(pO.taille, 0.4, 1.8, 1), densite: nombre(pO.densite, 0.4, 2, 1),
  }))
  let lMonoStyle = dans(['aucun', 'couronne', 'cercle', 'ecusson', 'cartouche', 'entrelace', 'sceau', 'date'] as const, lS.monogramme?.style, lR.monogramme)
  if (lV1 && lModele === 'classique' && lS.afficher?.monogramme === false) lMonoStyle = 'aucun'
  let lDate = dans(['lettres', 'registre', 'romains', 'chiffres', 'ligne'] as const, lS.date, lR.date)
  if (lV1 && lS.afficher?.dateEnLettres === false && lDate === 'lettres') lDate = 'ligne'

  const lF = lS.finition && typeof lS.finition === 'object' ? lS.finition : {}
  const lPh = lS.photo && typeof lS.photo === 'object' ? lS.photo : {}
  const lVe = lS.verso && typeof lS.verso === 'object' ? lS.verso : {}

  return {
    version: 2,
    modele: lModele,
    format: dans(Object.keys(FP_FORMATS) as FormatCarte[], lS.format, lD.format),
    couleurs: lCouleurs,
    typo: {
      accord: dans(FP_ACCORDS.map((pA) => pA.id), lT.accord, lD.typo.accord),
      noms: dans(['script', 'romaine', 'capitales'] as const, lT.noms ?? lS.police, lR.noms ?? lD.typo.noms),
      echelleNoms: nombre(lT.echelleNoms, 0.6, 1.5, 1), echelleTexte: nombre(lT.echelleTexte, 0.8, 1.25, 1),
      interlignage: nombre(lT.interlignage, 0.85, 1.35, 1), approche: nombre(lT.approche, 0.5, 2, 1),
      alignement: dans(['centre', 'gauche', 'droite'] as const, lT.alignement, 'centre'),
    },
    cadre: dans(FP_CADRES.map((pC) => pC.valeur), lS.cadre, lR.cadre),
    separateur: dans(['aucun', 'fleuron', 'filet', 'losange', 'brin', 'etoile'] as const, lS.separateur, lR.separateur),
    date: lDate,
    ornements: lOrnements,
    monogramme: { style: lMonoStyle, motif: motifFP(lS.monogramme?.motif)?.sorte === 'branche' ? lS.monogramme.motif : (lR.motifMonogramme ?? 'olivier') },
    finition: {
      dorure: dans(['aucune', ...Object.keys(FP_DORURES)] as Dorure[], lF.dorure, 'aucune'),
      dorureSur: dans(['noms', 'ornements', 'noms-ornements', 'tout'] as const, lF.dorureSur, 'noms'),
      relief: dans(['aucun', 'letterpress', 'gaufrage'] as const, lF.relief, 'aucun'),
      texture: dans(FP_TEXTURES.map((pX) => pX.valeur), lF.texture, 'grain'),
      imprimerTexture: lF.imprimerTexture === true, dorureAplat: lF.dorureAplat !== false,
    },
    photo: {
      forme: dans(['rectangle', 'arche', 'ovale', 'cercle', 'pleine', 'polaroid'] as const, lPh.forme, 'rectangle'),
      filtre: dans(['aucun', 'sepia', 'nb', 'delave'] as const, lPh.filtre, 'aucun'),
      afficher: lPh.afficher === true,
    },
    elements: (Array.isArray(lS.elements) ? lS.elements : []).filter((pE: any) => pE && mSortes.includes(pE.sorte)).slice(0, 40).map((pE: any, pI: number) => ({
      id: chaine(pE.id, `e${pI}`, 20) || `e${pI}`, sorte: pE.sorte, face: pE.face === 'verso' ? 'verso' : 'recto',
      x: nombre(pE.x, -10, 110, 50), y: nombre(pE.y, -10, 110, 50), l: nombre(pE.l, 4, 100, 22), r: nombre(pE.r, -180, 180, 0),
      texte: chaine(pE.texte, '', 200), motif: motifFP(pE.motif) ? pE.motif : 'coeur',
      couleur: pE.couleur === 'encre' || pE.couleur === 'accent' || pE.couleur === 'dorure' || estHex(pE.couleur) ? pE.couleur : 'accent',
      police: dans(['script', 'texte', 'capitales'] as const, pE.police, 'script'),
    })),
    verso: {
      mise: dans(['programme', 'colonnes', 'epure', 'citation'] as const, lVe.mise, 'programme'),
      qrCadre: dans(['aucun', 'filet', 'coins', 'cercle'] as const, lVe.qrCadre, 'aucun'),
      qrCentre: lVe.qrCentre === true, qrCouleur: lVe.qrCouleur === 'accent' ? 'accent' : 'encre',
      citation: dans(['recto', 'verso', 'aucune'] as const, lVe.citation, 'verso'),
    },
    textes: lTextes,
    afficher: lAfficher,
    programme: Array.isArray(lS.programme)
      ? lS.programme.filter((pE: any) => pE && typeof pE === 'object').slice(0, 8).map((pE: any, pI: number) => ({
        id: String(pE.id ?? `p-${pI}`), titre: chaine(pE.titre, '', 120), heure: chaine(pE.heure, '', 5),
        lieuId: pE.lieuId ? String(pE.lieuId) : null, note: chaine(pE.note, '', 200),
      }))
      : lD.programme,
    images: { photo: image(lS.images?.photo, pBaseApi), ornement: image(lS.images?.ornement, pBaseApi), fond: image(lS.images?.fond, pBaseApi) },
    enveloppe: fusionnerEnveloppe(lS.enveloppe, pBaseApi),
    page: fusionnerPage(lS.page, pBaseApi),
  }
}

/** Forme enregistrée dans parametres.fairePart : les images ne gardent que leur id (pas d'URL absolue). */
export function fairePartPourEnregistrement(pFp: FairePart): Record<string, any> {
  const lCopie: any = JSON.parse(JSON.stringify(pFp))
  for (const lCle of ['photo', 'ornement', 'fond']) {
    const lI = lCopie.images[lCle]
    if (lI?.id) delete lI.url
  }
  if (lCopie.enveloppe?.doublureImage?.id) delete lCopie.enveloppe.doublureImage.url
  if (lCopie.page) lCopie.page = allegerImagesPage(lCopie.page)
  return lCopie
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

/** Applique la recette d'un modèle (cadre, ornements, monogramme, date…) en gardant couleurs, polices et textes. */
export function appliquerModele(pFp: FairePart, pId: ModeleCarte): FairePart {
  const lR = recetteModele(pId)
  return {
    ...pFp, modele: lR.id, cadre: lR.cadre, separateur: lR.separateur, date: lR.date,
    ornements: lR.ornements.map((pO, pI) => ({ ...pO, id: `o${Date.now().toString(36)}${pI}` })),
    monogramme: { style: lR.monogramme, motif: lR.motifMonogramme ?? pFp.monogramme.motif },
    typo: { ...pFp.typo, noms: lR.noms ?? (pFp.typo.noms === 'capitales' ? 'script' : pFp.typo.noms) },
    photo: { ...pFp.photo, forme: lR.squelette === 'arche' ? 'arche' : lR.squelette === 'polaroid' ? 'polaroid' : pFp.photo.forme },
  }
}

// ─── Compatibilité v1 ───────────────────────────────────────────────────────
// En v2 les couleurs de la carte sont dans fp.couleurs.papier / .encre / .accent (hexadécimal).
// FP_PAPIERS / FP_ENCRES restent exportés pour le code qui lisait encore fp.papier / fp.encre (v1) :
// à remplacer par fp.couleurs (ces clés n'existent plus dans un faire-part v2).
export const FP_PAPIERS: Record<string, { libelle: string; fond: string; filet: string }> = {
  ivoire: { libelle: 'Ivoire', fond: '#f8f2e6', filet: '#d9ccb6' }, coton: { libelle: 'Coton', fond: '#fcfaf5', filet: '#e0d7c7' },
  coquille: { libelle: 'Coquille d’œuf', fond: '#f2eadb', filet: '#d2c3a8' }, kraft: { libelle: 'Kraft', fond: '#e3d3b8', filet: '#bfa67f' },
  sauge: { libelle: 'Sauge pâle', fond: '#e5e8db', filet: '#bfc6ae' },
}
export const FP_ENCRES: Record<string, { libelle: string; texte: string; orne: string }> = {
  brun: { libelle: 'Brun sépia', texte: '#4a3426', orne: '#6f7f62' }, encre: { libelle: 'Encre de noix', texte: '#2e211a', orne: '#5d6d53' },
  terre: { libelle: 'Terre d’ombre', texte: '#65503f', orne: '#7f8c70' }, sauge: { libelle: 'Vert sauge', texte: '#3f4d38', orne: '#6f7f62' },
}
// Nuanciers d'enveloppe de la v1
export type CouleurEnveloppe = 'kraft' | 'ivoire' | 'sauge' | 'brun' | 'lin'
export type DoublureEnveloppe = 'aucune' | 'rayures' | 'feuillage' | 'quadrille' | 'semis'
export type CireCachet = 'brique' | 'brun' | 'sauge' | 'ocre' | 'ivoire'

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
  citation: string; citationAuteur: string; dressCode: string; hashtag: string
  date: {
    connue: boolean
    jour: string              // « samedi »
    ligne: string             // « vingt-cinq septembre » | « 25 septembre »
    annee: string             // « deux mille vingt-sept » | « 2027 »
    complete: string          // « Samedi 25 septembre 2027 » | « Date à venir »
    chiffres: string          // « 25 · 09 · 2027 »
    romains: string           // « XXV · IX · MMXXVII »
    j: string; m: string; a: string; mois: string
  }
  heure: string               // « à quinze heures » ou ''
  heureCourte: string         // « 15 h » ou ''
  lieu: { nom: string; adresse: string; connu: boolean; ville: string }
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
  const lLettres = pFp.date === 'lettres'

  let lDate: FairePartCompose['date']
  if (pM.date && /^\d{4}-\d{2}-\d{2}$/.test(pM.date)) {
    const lD = partiesDate(pM.date)
    lDate = {
      connue: true,
      jour: lD.jour,
      ligne: lLettres ? `${lD.j === 1 ? 'premier' : nombreEnLettres(lD.j)} ${lD.mois}` : `${lD.j === 1 ? '1er' : lD.j} ${lD.mois}`,
      annee: lLettres ? anneeEnLettres(lD.a) : String(lD.a),
      complete: `${capitaliser(lD.jour)} ${lD.j === 1 ? '1er' : lD.j} ${lD.mois} ${lD.a}`,
      chiffres: `${String(lD.j).padStart(2, '0')} · ${String(lD.m).padStart(2, '0')} · ${lD.a}`,
      romains: `${enRomains(lD.j)} · ${enRomains(lD.m)} · ${enRomains(lD.a)}`,
      j: String(lD.j).padStart(2, '0'), m: String(lD.m).padStart(2, '0'), a: String(lD.a), mois: lD.mois,
    }
  } else {
    lDate = { connue: false, jour: '', ligne: 'Date à venir', annee: '', complete: 'Date à venir', chiffres: 'Date à venir', romains: 'Date à venir', j: '', m: '', a: '', mois: '' }
  }

  const lHeureBrute = pM.heure || pM.lieux.find((pL) => pL.id === 'ceremonie')?.heure || ''
  const lHeure = pFp.afficher.heure && lHeureBrute && lDate.connue
    ? (lLettres ? `à ${heureEnLettres(lHeureBrute)}` : `à ${heureCourte(lHeureBrute)}`) : ''

  const lCeremonie = pM.lieux.find((pL) => pL.id === 'ceremonie') ?? pM.lieux[0]
  const lLieu = lCeremonie?.nom?.trim()
    ? { nom: lCeremonie.nom.trim(), adresse: lCeremonie.adresse?.trim() ?? '', connu: true, ville: villeDe(lCeremonie.adresse ?? '') }
    : { nom: mLieuInconnu, adresse: '', connu: false, ville: '' }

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
    citation: typo(pFp.textes.citation.trim()), citationAuteur: pFp.textes.citationAuteur.trim(),
    dressCode: pFp.afficher.dressCode ? typo(pFp.textes.dressCode.trim()) : '', hashtag: pFp.afficher.hashtag ? pFp.textes.hashtag.trim() : '',
    date: lDate, heure: lHeure, heureCourte: lHeureBrute && lDate.connue ? heureCourte(lHeureBrute) : '',
    lieu: lLieu, programme: lProgramme, mentionReponse: typo(lMention), dateLimite: lLimite,
  }
}
/** Ville d'une adresse « 12 chemin des Vignes, 57000 Metz » → « Metz ». */
function villeDe(pA: string): string {
  const lM = /\d{5}\s+([^,]+)$/.exec(pA.trim())
  return lM ? lM[1].trim() : ''
}

/** Typographie française : espace fine insécable avant ? ! ; : et à l'intérieur des guillemets. */
export function typo(pT: string): string {
  return (pT ?? '')
    .replace(/\s*([?!;:])(?=\s|$)/g, ' $1')
    .replace(/«\s*/g, '« ').replace(/\s*»/g, ' »')
}

/** Remplace {prenom} dans une phrase (enveloppe, remerciements). */
export function avecPrenom(pTexte: string, pPrenom: string): string {
  return typo(pTexte).replace(/\{prenom\}/g, pPrenom || '').replace(/\s+([,.])/g, '$1').replace(/,\s*\./g, '.').trim()
}
function capitaliser(pT: string) { return pT.charAt(0).toUpperCase() + pT.slice(1) }

/** Variables CSS d'une carte (papier, encre, accent, filets). */
export function stylesFairePart(pFp: FairePart): Record<string, string> {
  const { papier, encre, accent } = pFp.couleurs
  return { '--fp-papier': papier, '--fp-encre': encre, '--fp-orne': accent, '--fp-filet': `color-mix(in srgb, ${encre} 30%, ${papier})` }
}

/** Invité d'exemple : sert à l'aperçu du studio. */
export const FP_INVITE_EXEMPLE = { prenom: 'Marie', nom: 'DUPONT' }
