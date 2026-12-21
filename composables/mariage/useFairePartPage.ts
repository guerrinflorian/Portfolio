// Auteur : GUERRINF - Florian Guerrin
// Faire-part en ligne : schéma de l'ENVELOPPE (parametres.fairePart.enveloppe) et de la PAGE INVITÉ
// (parametres.fairePart.page), valeurs par défaut, nuanciers et fusion tolérante.
// `fusionnerEnveloppe(src)` / `fusionnerPage(src)` : tout objet vide, partiel ou ancien donne un rendu complet.
// Documentation : /srv/florian/docs/FAIRE-PART.md (section « Enveloppe et page invité »).
//
// L'enveloppe est volontairement « à plat » (clés préfixées : cachetForme, timbreValeur…) : une ambiance
// peut n'en fournir qu'une partie et être fusionnée clé par clé sans écraser un sous-objet.

import type { ImageFairePart } from './useFairePart'

// ─── Couleurs ────────────────────────────────────────────────────────────────
const mHex = /^#[0-9a-f]{6}$/i
export function estCouleur(pV: unknown): pV is string { return typeof pV === 'string' && mHex.test(pV) }

function hexVersRvb(pHex: string): [number, number, number] {
  const lN = parseInt(pHex.slice(1), 16)
  return [(lN >> 16) & 255, (lN >> 8) & 255, lN & 255]
}
function rvbVersHex(pR: number, pV: number, pB: number) {
  const lC = (pX: number) => Math.round(Math.min(255, Math.max(0, pX))).toString(16).padStart(2, '0')
  return `#${lC(pR)}${lC(pV)}${lC(pB)}`
}
/** Mélange deux couleurs (pT = part de la seconde). */
export function melangerTeintes(pA: string, pB: string, pT: number): string {
  const lA = hexVersRvb(pA); const lB = hexVersRvb(pB)
  return rvbVersHex(lA[0] + (lB[0] - lA[0]) * pT, lA[1] + (lB[1] - lA[1]) * pT, lA[2] + (lB[2] - lA[2]) * pT)
}
/** Luminance relative (0 noir → 1 blanc). */
export function luminance(pHex: string): number {
  const [lR, lV, lB] = hexVersRvb(pHex).map((pX) => { const lC = pX / 255; return lC <= 0.03928 ? lC / 12.92 : ((lC + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * lR + 0.7152 * lV + 0.0722 * lB
}
export const estSombre = (pHex: string) => luminance(pHex) < 0.22

// ─── Enveloppe : nuanciers ──────────────────────────────────────────────────
export type FormeEnveloppe = 'pointe' | 'droit' | 'arrondi' | 'feston'
export type TextureEnveloppe = 'lisse' | 'velin' | 'verge' | 'coton' | 'lin' | 'kraft'
export type MotifDoublure =
  | 'feuillage' | 'liberty' | 'citrons' | 'mirabelles' | 'jouy' | 'deco' | 'pois' | 'chevrons' | 'ciment'
  | 'marbre' | 'rayures' | 'semis' | 'olivier' | 'vichy' | 'ecailles' | 'quadrille' | 'image' | 'aucune'
export type FormeCachet = 'rond' | 'ovale' | 'fleur'
export type EmpreinteCachet = 'monogramme' | 'initiales' | 'couronne' | 'coeur' | 'feuille' | 'anneaux' | 'etoile' | 'abeille' | 'fleur'
export type TailleCachet = 'petit' | 'moyen' | 'grand'
export type DessinTimbre = 'aucun' | 'mirabelles' | 'citrons' | 'toscane' | 'moselle' | 'colombes' | 'pivoine' | 'olivier' | 'lavande'
export type LienEnveloppe = 'aucun' | 'ficelle' | 'satin' | 'velours' | 'bande'
export type BrinSeche = 'aucun' | 'lavande' | 'olivier' | 'eucalyptus' | 'gypsophile' | 'ble' | 'fougere'
export type EcritureEnveloppe = 'anglaise' | 'ornee' | 'calligraphie' | 'parisienne' | 'plume' | 'romaine' | 'capitales'
export type EncreEcriture = 'auto' | 'brun' | 'noir' | 'sauge' | 'or' | 'blanc'
export type AnimationOuverture = 'classique' | 'cachet' | 'glisse' | 'pivote'
export type EffetOuverture = 'aucun' | 'petales' | 'confettis'

export const FP_ENV_COULEURS: Record<string, { libelle: string; fond: string }> = {
  kraft: { libelle: 'Kraft', fond: '#d9c3a0' },
  ivoire: { libelle: 'Ivoire', fond: '#f3ead9' },
  coton: { libelle: 'Coton', fond: '#f8f5ee' },
  lin: { libelle: 'Lin', fond: '#e6dccb' },
  cipria: { libelle: 'Rose poudré', fond: '#ead5cb' },
  mirabelle: { libelle: 'Mirabelle', fond: '#efdfa9' },
  terracotta: { libelle: 'Terre cuite', fond: '#c58a6c' },
  sauge: { libelle: 'Sauge', fond: '#b9c2a8' },
  olive: { libelle: 'Olive', fond: '#7f8159' },
  brume: { libelle: 'Bleu brume', fond: '#b9c6cb' },
  nuit: { libelle: 'Bleu nuit', fond: '#2f3a4b' },
  bordeaux: { libelle: 'Bordeaux', fond: '#6a2b30' },
  sapin: { libelle: 'Vert sapin', fond: '#3c4d3d' },
  brun: { libelle: 'Chocolat', fond: '#5e4535' },
}
export const FP_ENV_TEXTURES: { valeur: TextureEnveloppe; libelle: string }[] = [
  { valeur: 'velin', libelle: 'Vélin' }, { valeur: 'verge', libelle: 'Vergé' }, { valeur: 'coton', libelle: 'Coton' },
  { valeur: 'lin', libelle: 'Toilé lin' }, { valeur: 'kraft', libelle: 'Fibré' }, { valeur: 'lisse', libelle: 'Lisse' },
]
export const FP_ENV_FORMES: { valeur: FormeEnveloppe; libelle: string }[] = [
  { valeur: 'pointe', libelle: 'À pointe' }, { valeur: 'droit', libelle: 'Rabat droit' },
  { valeur: 'arrondi', libelle: 'Arrondi' }, { valeur: 'feston', libelle: 'Festonné' },
]
export const FP_DOUBLURES: { valeur: MotifDoublure; libelle: string }[] = [
  { valeur: 'feuillage', libelle: 'Feuillage' }, { valeur: 'liberty', libelle: 'Liberty' },
  { valeur: 'citrons', libelle: 'Citrons' }, { valeur: 'mirabelles', libelle: 'Mirabelles' },
  { valeur: 'olivier', libelle: 'Olivier' }, { valeur: 'jouy', libelle: 'Toile de Jouy' },
  { valeur: 'deco', libelle: 'Art déco' }, { valeur: 'ciment', libelle: 'Carreaux' },
  { valeur: 'marbre', libelle: 'Marbré' }, { valeur: 'ecailles', libelle: 'Écailles' },
  { valeur: 'pois', libelle: 'Pois' }, { valeur: 'chevrons', libelle: 'Chevrons' },
  { valeur: 'rayures', libelle: 'Rayures' }, { valeur: 'vichy', libelle: 'Vichy' },
  { valeur: 'semis', libelle: 'Semis' }, { valeur: 'quadrille', libelle: 'Quadrillé' },
  { valeur: 'image', libelle: 'Votre image' }, { valeur: 'aucune', libelle: 'Sans' },
]
/** Encres proposées pour le motif de la doublure (+ couleur libre). */
export const FP_DOUBLURE_ENCRES: { valeur: string; libelle: string }[] = [
  { valeur: '#6f7f62', libelle: 'Sauge' }, { valeur: '#4a3426', libelle: 'Sépia' }, { valeur: '#a87d36', libelle: 'Ocre' },
  { valeur: '#b5654d', libelle: 'Terre cuite' }, { valeur: '#c98f95', libelle: 'Rose ancien' }, { valeur: '#2f4a6b', libelle: 'Bleu de Jouy' },
  { valeur: '#7b2d33', libelle: 'Bordeaux' }, { valeur: '#c7a15a', libelle: 'Or pâle' },
]
export const FP_DOUBLURE_FONDS: { valeur: string; libelle: string }[] = [
  { valeur: '#f6f0e4', libelle: 'Ivoire' }, { valeur: '#fbf9f4', libelle: 'Blanc' }, { valeur: '#efe3cf', libelle: 'Crème' },
  { valeur: '#e6eadc', libelle: 'Sauge pâle' }, { valeur: '#f1e0d8', libelle: 'Poudre' }, { valeur: '#e3e9ec', libelle: 'Brume' },
  { valeur: '#2f3a4b', libelle: 'Nuit' }, { valeur: '#4a3528', libelle: 'Chocolat' },
]

export const FP_CIRES_PLUS: Record<string, { libelle: string; cire: string; metal?: boolean }> = {
  brique: { libelle: 'Brique', cire: '#8f3f30' },
  bordeaux: { libelle: 'Bordeaux', cire: '#6b2330' },
  rose: { libelle: 'Vieux rose', cire: '#b67c78' },
  ocre: { libelle: 'Ocre doré', cire: '#a87d36' },
  brun: { libelle: 'Brun', cire: '#5a3f2e' },
  sauge: { libelle: 'Sauge', cire: '#66765a' },
  olive: { libelle: 'Olive', cire: '#5c6136' },
  nuit: { libelle: 'Bleu nuit', cire: '#2c3a55' },
  noir: { libelle: 'Noir', cire: '#2b2725' },
  ivoire: { libelle: 'Ivoire', cire: '#e8dfcb' },
  or: { libelle: 'Or', cire: '#b8943f', metal: true },
  argent: { libelle: 'Argent', cire: '#a9aba6', metal: true },
}
export const FP_CACHET_FORMES: { valeur: FormeCachet; libelle: string }[] = [
  { valeur: 'rond', libelle: 'Rond' }, { valeur: 'ovale', libelle: 'Ovale' }, { valeur: 'fleur', libelle: 'Fleur' },
]
export const FP_EMPREINTES: { valeur: EmpreinteCachet; libelle: string }[] = [
  { valeur: 'monogramme', libelle: 'Monogramme' }, { valeur: 'initiales', libelle: 'Initiales' }, { valeur: 'couronne', libelle: 'Couronne' },
  { valeur: 'coeur', libelle: 'Cœur' }, { valeur: 'feuille', libelle: 'Feuille' }, { valeur: 'anneaux', libelle: 'Anneaux' },
  { valeur: 'etoile', libelle: 'Étoile' }, { valeur: 'abeille', libelle: 'Abeille' }, { valeur: 'fleur', libelle: 'Fleur' },
]
export const FP_TIMBRES: { valeur: DessinTimbre; libelle: string; legende: string }[] = [
  { valeur: 'mirabelles', libelle: 'Mirabelles', legende: 'Mirabelles de Lorraine' },
  { valeur: 'citrons', libelle: 'Citrons', legende: 'Limoni d’Amalfi' },
  { valeur: 'toscane', libelle: 'Toscane', legende: 'Colline toscane' },
  { valeur: 'moselle', libelle: 'Moselle', legende: 'Vallée de la Moselle' },
  { valeur: 'colombes', libelle: 'Colombes', legende: 'Deux colombes' },
  { valeur: 'pivoine', libelle: 'Pivoine', legende: 'Pivoine' },
  { valeur: 'olivier', libelle: 'Olivier', legende: 'Rameau d’olivier' },
  { valeur: 'lavande', libelle: 'Lavande', legende: 'Lavande' },
]
export const FP_LIENS: { valeur: LienEnveloppe; libelle: string }[] = [
  { valeur: 'aucun', libelle: 'Aucun' }, { valeur: 'ficelle', libelle: 'Ficelle' }, { valeur: 'satin', libelle: 'Ruban satin' },
  { valeur: 'velours', libelle: 'Ruban velours' }, { valeur: 'bande', libelle: 'Bande de papier' },
]
export const FP_LIEN_COULEURS: { valeur: string; libelle: string }[] = [
  { valeur: '', libelle: 'Naturel' }, { valeur: '#f2ebdd', libelle: 'Ivoire' }, { valeur: '#9aa68a', libelle: 'Sauge' },
  { valeur: '#d8b8ad', libelle: 'Poudre' }, { valeur: '#c2a061', libelle: 'Or' }, { valeur: '#6b2a31', libelle: 'Bordeaux' },
  { valeur: '#2f3b50', libelle: 'Nuit' }, { valeur: '#5a4030', libelle: 'Chocolat' },
]
export const FP_BRINS: { valeur: BrinSeche; libelle: string }[] = [
  { valeur: 'aucun', libelle: 'Aucun' }, { valeur: 'lavande', libelle: 'Lavande' }, { valeur: 'olivier', libelle: 'Olivier' },
  { valeur: 'eucalyptus', libelle: 'Eucalyptus' }, { valeur: 'gypsophile', libelle: 'Gypsophile' }, { valeur: 'ble', libelle: 'Blé' },
  { valeur: 'fougere', libelle: 'Fougère' },
]
export const FP_ECRITURES: { valeur: EcritureEnveloppe; libelle: string; police: string; echelle: number }[] = [
  { valeur: 'anglaise', libelle: 'Anglaise', police: '\'Pinyon Script\', cursive', echelle: 1 },
  { valeur: 'ornee', libelle: 'Ornée', police: '\'Mrs Saint Delafield\', cursive', echelle: 1.22 },
  { valeur: 'calligraphie', libelle: 'Calligraphie', police: '\'Great Vibes\', cursive', echelle: 1.08 },
  { valeur: 'parisienne', libelle: 'Parisienne', police: '\'Parisienne\', cursive', echelle: 0.98 },
  { valeur: 'plume', libelle: 'À la plume', police: '\'La Belle Aurore\', cursive', echelle: 0.92 },
  { valeur: 'romaine', libelle: 'Romaine', police: '\'Cormorant Garamond\', serif', echelle: 0.92 },
  { valeur: 'capitales', libelle: 'Capitales', police: '\'Cormorant Garamond\', serif', echelle: 0.5 },
]
export const FP_ENCRES_ECRITURE: { valeur: EncreEcriture; libelle: string; couleur: string }[] = [
  { valeur: 'auto', libelle: 'Assortie', couleur: '' }, { valeur: 'brun', libelle: 'Sépia', couleur: '#4a3426' },
  { valeur: 'noir', libelle: 'Encre noire', couleur: '#26221f' }, { valeur: 'sauge', libelle: 'Sauge', couleur: '#3f4d38' },
  { valeur: 'or', libelle: 'Or', couleur: '#a8843a' }, { valeur: 'blanc', libelle: 'Blanc', couleur: '#f6f1e7' },
]
export const FP_ANIMATIONS: { valeur: AnimationOuverture; libelle: string; description: string }[] = [
  { valeur: 'classique', libelle: 'Classique', description: 'Le cachet saute, le rabat bascule, la carte monte.' },
  { valeur: 'cachet', libelle: 'Cachet brisé', description: 'La cire se fend en deux, puis l’enveloppe s’ouvre.' },
  { valeur: 'glisse', libelle: 'Carte qui glisse', description: 'La carte sort et vient se poser devant l’enveloppe.' },
  { valeur: 'pivote', libelle: 'Retournement', description: 'L’enveloppe arrive côté adresse, se retourne, puis s’ouvre.' },
]
export const FP_EFFETS: { valeur: EffetOuverture; libelle: string }[] = [
  { valeur: 'aucun', libelle: 'Aucun' }, { valeur: 'petales', libelle: 'Pétales' }, { valeur: 'confettis', libelle: 'Confettis de papier' },
]

// ─── Enveloppe : schéma ─────────────────────────────────────────────────────
export interface EnveloppeFairePart {
  forme: FormeEnveloppe
  couleur: string               // clé de FP_ENV_COULEURS ou 'perso'
  couleurPerso: string          // #rrggbb (si couleur = 'perso')
  texture: TextureEnveloppe
  doublure: MotifDoublure
  doublureEncre: string         // '' = assortie à l'enveloppe ; sinon #rrggbb
  doublureFond: string          // '' = ivoire ; sinon #rrggbb
  doublureImage: ImageFairePart | null
  doublureEchelle: number       // 0.6 → 1.6 (taille du motif)
  cachet: string                // cire : clé de FP_CIRES_PLUS
  cachetForme: FormeCachet
  cachetEmpreinte: EmpreinteCachet
  cachetTexte: string           // initiales libres (1 à 3 lettres) ; '' = monogramme du faire-part
  cachetTaille: TailleCachet
  timbre: DessinTimbre
  timbreValeur: string
  timbreOblitere: boolean
  lien: LienEnveloppe
  lienCouleur: string           // '' = naturel ; sinon #rrggbb
  brin: BrinSeche
  calque: boolean               // feuille de calque (vélin translucide) sur la carte
  ecriture: EcritureEnveloppe
  ecritureEncre: EncreEcriture
  animation: AnimationOuverture
  effet: EffetOuverture
}

export function enveloppeParDefaut(): EnveloppeFairePart {
  return {
    forme: 'pointe', couleur: 'kraft', couleurPerso: '#c9b79c', texture: 'velin',
    doublure: 'feuillage', doublureEncre: '', doublureFond: '', doublureImage: null, doublureEchelle: 1,
    cachet: 'brique', cachetForme: 'rond', cachetEmpreinte: 'monogramme', cachetTexte: '', cachetTaille: 'moyen',
    timbre: 'aucun', timbreValeur: '2,10 €', timbreOblitere: true,
    lien: 'aucun', lienCouleur: '', brin: 'aucun', calque: false,
    ecriture: 'anglaise', ecritureEncre: 'auto', animation: 'classique', effet: 'aucun',
  }
}

const dans = <T>(pListe: readonly T[], pV: any, pRepli: T): T => (pListe.includes(pV) ? pV : pRepli)
const valeurs = <T extends { valeur: any }>(pL: T[]) => pL.map((pX) => pX.valeur as T['valeur'])
const texte = (pV: any, pRepli: string, pMax = 2000) => (typeof pV === 'string' ? pV.slice(0, pMax) : pRepli)
const booleen = (pV: any, pRepli: boolean) => (typeof pV === 'boolean' ? pV : pRepli)
const couleurOuVide = (pV: any, pRepli: string) => (pV === '' || estCouleur(pV) ? pV : pRepli)
const nombre = (pV: any, pMin: number, pMax: number, pRepli: number) => (Number.isFinite(pV) ? Math.min(pMax, Math.max(pMin, pV)) : pRepli)

/** Image enregistrée (id de média) → objet complet avec URL reconstruite. */
export function imageMedia(pI: any, pBase = ''): ImageFairePart | null {
  if (!pI || typeof pI !== 'object') return null
  const lId = typeof pI.id === 'string' && /^[A-Za-z0-9_-]+$/.test(pI.id) ? pI.id : ''
  const lUrl = lId ? `${pBase.replace(/\/$/, '')}/medias/${lId}.webp` : (typeof pI.url === 'string' ? pI.url : '')
  if (!lUrl) return null
  return {
    id: lId, url: lUrl, largeur: Number(pI.largeur) || 0, hauteur: Number(pI.hauteur) || 0,
    x: Number.isFinite(pI.x) ? pI.x : 50, y: Number.isFinite(pI.y) ? pI.y : 50,
    opacite: Number.isFinite(pI.opacite) ? pI.opacite : 1,
  }
}

/**
 * Enveloppe enregistrée (éventuellement ancienne : { couleur, doublure, cachet }) → enveloppe complète.
 * Les anciennes valeurs restent valides (kraft/ivoire/lin/sauge/brun, feuillage/rayures/semis/quadrille, brique/brun/sauge/ocre/ivoire).
 */
export function fusionnerEnveloppe(pSource?: any, pBaseApi = ''): EnveloppeFairePart {
  const lD = enveloppeParDefaut()
  const lS = pSource && typeof pSource === 'object' ? pSource : {}
  return {
    forme: dans(valeurs(FP_ENV_FORMES), lS.forme, lD.forme),
    couleur: lS.couleur === 'perso' || lS.couleur in FP_ENV_COULEURS ? lS.couleur : lD.couleur,
    couleurPerso: estCouleur(lS.couleurPerso) ? lS.couleurPerso : lD.couleurPerso,
    texture: dans(valeurs(FP_ENV_TEXTURES), lS.texture, lD.texture),
    doublure: dans(valeurs(FP_DOUBLURES), lS.doublure, lD.doublure),
    doublureEncre: couleurOuVide(lS.doublureEncre, lD.doublureEncre),
    doublureFond: couleurOuVide(lS.doublureFond, lD.doublureFond),
    doublureImage: imageMedia(lS.doublureImage, pBaseApi),
    doublureEchelle: nombre(lS.doublureEchelle, 0.6, 1.6, lD.doublureEchelle),
    cachet: typeof lS.cachet === 'string' && lS.cachet in FP_CIRES_PLUS ? lS.cachet : lD.cachet,
    cachetForme: dans(valeurs(FP_CACHET_FORMES), lS.cachetForme, lD.cachetForme),
    cachetEmpreinte: dans(valeurs(FP_EMPREINTES), lS.cachetEmpreinte, lD.cachetEmpreinte),
    cachetTexte: texte(lS.cachetTexte, '', 3),
    cachetTaille: dans(['petit', 'moyen', 'grand'] as const, lS.cachetTaille, lD.cachetTaille),
    timbre: dans(['aucun', ...valeurs(FP_TIMBRES)] as DessinTimbre[], lS.timbre, lD.timbre),
    timbreValeur: texte(lS.timbreValeur, lD.timbreValeur, 12),
    timbreOblitere: booleen(lS.timbreOblitere, lD.timbreOblitere),
    lien: dans(valeurs(FP_LIENS), lS.lien, lD.lien),
    lienCouleur: couleurOuVide(lS.lienCouleur, lD.lienCouleur),
    brin: dans(valeurs(FP_BRINS), lS.brin, lD.brin),
    calque: booleen(lS.calque, lD.calque),
    ecriture: dans(valeurs(FP_ECRITURES), lS.ecriture, lD.ecriture),
    ecritureEncre: dans(valeurs(FP_ENCRES_ECRITURE), lS.ecritureEncre, lD.ecritureEncre),
    animation: dans(valeurs(FP_ANIMATIONS), lS.animation, lD.animation),
    effet: dans(valeurs(FP_EFFETS), lS.effet, lD.effet),
  }
}

/** Teintes calculées d'une enveloppe : papier, pli, voile d'ombre, écriture, doublure. */
export function teintesEnveloppe(pE: EnveloppeFairePart) {
  const lFond = pE.couleur === 'perso' ? pE.couleurPerso : (FP_ENV_COULEURS[pE.couleur]?.fond ?? FP_ENV_COULEURS.kraft.fond)
  const lSombre = estSombre(lFond)
  const lPli = lSombre ? melangerTeintes(lFond, '#000000', 0.22) : melangerTeintes(lFond, '#3a2a1c', 0.2)
  const lEncreAuto = lSombre ? '#f3ebdd' : (luminance(lFond) < 0.4 ? '#2e211a' : '#4a3426')
  const lEncre = FP_ENCRES_ECRITURE.find((pX) => pX.valeur === pE.ecritureEncre)?.couleur || lEncreAuto
  const lDoublureFond = pE.doublureFond || (lSombre ? '#efe4d0' : '#f6f0e4')
  const lDoublureEncre = pE.doublureEncre || (estSombre(lDoublureFond) ? '#c7a15a' : (lSombre ? '#a87d36' : '#6f7f62'))
  return { fond: lFond, pli: lPli, sombre: lSombre, ecriture: lEncre, doublureFond: lDoublureFond, doublureEncre: lDoublureEncre }
}

/** Rabat de l'enveloppe (unités : enveloppe 162 × 114) : tracé, hauteur de la pointe (= centre du cachet), type de poche. */
export function geometrieRabat(pForme: FormeEnveloppe): { rabat: string; y: number; poche: 'pointe' | 'droite' } {
  switch (pForme) {
    case 'droit': return { rabat: 'M0 0h162v30.4c0 1.7-1.2 2.8-2.9 2.8H2.9C1.2 33.2 0 32.1 0 30.4Z', y: 33.2, poche: 'droite' }
    case 'arrondi': return { rabat: 'M0 0h162c-9.4 31.6-42 50.6-81 50.6S9.4 31.6 0 0Z', y: 50.2, poche: 'droite' }
    case 'feston': {
      // festons posés le long d'un arc (parabole de 50 de profondeur), bombés vers l'extérieur
      const lD = 50; const lN = 13
      const lPt = (pT: number): [number, number] => [162 * pT, 4 * lD * pT * (1 - pT)]
      let lP = 'M0 0H162'
      for (let lI = lN; lI > 0; lI--) {
        const [lX1, lY1] = lPt(lI / lN); const [lX0, lY0] = lPt((lI - 1) / lN)
        const lMx = (lX0 + lX1) / 2; const lMy = (lY0 + lY1) / 2
        const lL = Math.hypot(lX0 - lX1, lY0 - lY1)
        const lNx = -(lY0 - lY1) / lL; const lNy = (lX0 - lX1) / lL
        lP += `Q${(lMx - lNx * 5.2).toFixed(2)} ${(lMy - lNy * 5.2).toFixed(2)} ${lX0.toFixed(2)} ${lY0.toFixed(2)}`
      }
      return { rabat: `${lP}Z`, y: 53.6, poche: 'droite' }
    }
    default: return { rabat: 'M0 0h162L90.5 59.3c-5.4 4.5-13.6 4.5-19 0Z', y: 62.2, poche: 'pointe' }
  }
}

// ─── Page invité : schéma ───────────────────────────────────────────────────
export type FondPage = 'papier' | 'lin' | 'aquarelle' | 'photo' | 'couleur'
export type IdSection = 'compte' | 'accueil' | 'histoire' | 'programme' | 'infos' | 'reponse' | 'liste' | 'galerie' | 'faq' | 'carte' | 'fin'
export interface LienPage { id: string; nom: string; detail: string; url: string }
export interface EtapeHistoire { id: string; date: string; titre: string; texte: string; image: ImageFairePart | null }
export interface TemoinPage { id: string; nom: string; role: string; telephone: string; email: string }
export interface QuestionFaq { id: string; question: string; reponse: string }

export interface PageFairePart {
  fond: FondPage
  fondCouleur: string                 // '' = assortie au papier du faire-part
  fondImage: ImageFairePart | null    // fond « photo floutée »
  fondVoile: number                   // 0.3 → 0.9 : voile de papier sur la photo
  boutonRepondre: boolean             // bouton « Répondre » persistant
  sommaire: boolean                   // petit sommaire sous la carte
  sections: { id: IdSection; actif: boolean }[]
  compte: { titre: string; style: 'jours' | 'complet'; legende: string }
  accueil: { titre: string; texte: string; photo: boolean }
  histoire: { titre: string; intro: string; etapes: EtapeHistoire[] }
  programme: { titre: string }
  infos: {
    titre: string
    hebergement: string; hebergementLiens: LienPage[]
    transport: string
    dressCode: string; dressCodeCouleurs: string[]
    enfants: string
    temoinsTexte: string; temoins: TemoinPage[]
  }
  liste: { titre: string; texte: string; liens: LienPage[] }
  galerie: { titre: string; texte: string; disposition: 'mosaique' | 'polaroids' | 'bande'; images: ImageFairePart[] }
  faq: { titre: string; questions: QuestionFaq[] }
  carte: { titre: string; texte: string; plan: boolean; points: Record<string, { lat: number; lon: number }> }
  fin: { titre: string; texte: string; signature: string }
}

export const FP_FONDS_PAGE: { valeur: FondPage; libelle: string }[] = [
  { valeur: 'papier', libelle: 'Papier' }, { valeur: 'lin', libelle: 'Lin' }, { valeur: 'aquarelle', libelle: 'Aquarelle' },
  { valeur: 'photo', libelle: 'Photo floutée' }, { valeur: 'couleur', libelle: 'Couleur' },
]
export const FP_FONDS_COULEURS: { valeur: string; libelle: string }[] = [
  { valeur: '#f3ece0', libelle: 'Ivoire' }, { valeur: '#f7f4ee', libelle: 'Coton' }, { valeur: '#e9ece0', libelle: 'Sauge' },
  { valeur: '#f2e5de', libelle: 'Poudre' }, { valeur: '#f3ead0', libelle: 'Mirabelle' }, { valeur: '#e6ebec', libelle: 'Brume' },
  { valeur: '#ede3d3', libelle: 'Lin' }, { valeur: '#e9ddd0', libelle: 'Argile' },
]
export const FP_SECTIONS: { id: IdSection; libelle: string; description: string; icone: string; fixe?: boolean }[] = [
  { id: 'accueil', libelle: 'Mot d’accueil', description: 'Quelques lignes pour accueillir vos invités.', icone: 'mail' },
  { id: 'compte', libelle: 'Compte à rebours', description: 'Les jours qui restent avant le mariage.', icone: 'horloge' },
  { id: 'programme', libelle: 'Programme', description: 'La date et les étapes de la journée (onglet Textes).', icone: 'calendrier' },
  { id: 'histoire', libelle: 'Notre histoire', description: 'Une frise de dates, avec photos.', icone: 'coeur' },
  { id: 'infos', libelle: 'Infos pratiques', description: 'Hébergement, transport, tenue, enfants, témoins.', icone: 'info' },
  { id: 'reponse', libelle: 'Réponse', description: 'Le formulaire : toujours présent.', icone: 'reponses', fixe: true },
  { id: 'liste', libelle: 'Liste de mariage', description: 'Cagnotte ou liste : des liens.', icone: 'lien' },
  { id: 'galerie', libelle: 'Galerie photos', description: 'Vos images, avec visionneuse.', icone: 'image' },
  { id: 'faq', libelle: 'Questions', description: 'Les réponses aux questions fréquentes.', icone: 'reponses' },
  { id: 'carte', libelle: 'Plan & itinéraires', description: 'Les lieux, la carte, les trajets.', icone: 'lieu' },
  { id: 'fin', libelle: 'Mot de la fin', description: 'Votre message et votre signature.', icone: 'crayon' },
]
const mOrdreDefaut: { id: IdSection; actif: boolean }[] = [
  { id: 'accueil', actif: true }, { id: 'compte', actif: true }, { id: 'programme', actif: true },
  { id: 'histoire', actif: false }, { id: 'infos', actif: false }, { id: 'reponse', actif: true },
  { id: 'liste', actif: false }, { id: 'galerie', actif: false }, { id: 'faq', actif: false },
  { id: 'carte', actif: true }, { id: 'fin', actif: true },
]

export function pageParDefaut(): PageFairePart {
  return {
    fond: 'papier', fondCouleur: '', fondImage: null, fondVoile: 0.62, boutonRepondre: true, sommaire: true,
    sections: mOrdreDefaut.map((pS) => ({ ...pS })),
    compte: { titre: 'Le compte à rebours', style: 'jours', legende: 'avant de nous dire oui' },
    accueil: {
      titre: 'Bienvenue',
      texte: 'Chère famille, chers amis,\nvous trouverez ici tout ce qu’il faut savoir pour vivre ce jour avec nous : le programme, les adresses, quelques conseils… et de quoi nous répondre en un instant.',
      photo: true,
    },
    histoire: {
      titre: 'Notre histoire',
      intro: 'Quelques dates, avant celle qui compte le plus.',
      etapes: [
        { id: 'h-1', date: 'Printemps 2019', titre: 'La rencontre', texte: 'Un dîner chez des amis communs, une conversation qui ne voulait pas finir.', image: null },
        { id: 'h-2', date: 'Été 2021', titre: 'L’Italie, ensemble', texte: 'Premier grand voyage dans les Pouilles, sur les traces de la famille de Lisa.', image: null },
        { id: 'h-3', date: 'Hiver 2025', titre: 'La demande', texte: 'Un genou à terre, un oui, et beaucoup d’émotion.', image: null },
      ],
    },
    programme: { titre: 'Le jour J' },
    infos: {
      titre: 'Infos pratiques',
      hebergement: 'Septembre est très demandé en Moselle : pensez à réserver tôt. Voici quelques adresses proches du lieu de réception.',
      hebergementLiens: [
        { id: 'l-1', nom: 'Un hôtel en centre-ville', detail: 'À 10 minutes en voiture', url: '' },
        { id: 'l-2', nom: 'Une maison d’hôtes', detail: 'À 5 minutes, idéal en famille', url: '' },
      ],
      transport: 'Un parking est prévu sur place. Pour le retour, pensez au covoiturage : nous vous mettrons en relation volontiers.',
      dressCode: 'Tenue de fête, dans des tons doux. Prévoyez des chaussures confortables : une partie de la soirée se passe dans l’herbe.',
      dressCodeCouleurs: ['#b9c2a8', '#ead5cb', '#efdfa9', '#b9c6cb', '#d9c3a0'],
      enfants: 'Les enfants sont les bienvenus ; un espace leur sera réservé pendant le dîner.',
      temoinsTexte: 'Une surprise, une question ? Nos témoins sont là pour vous.',
      temoins: [
        { id: 't-1', nom: 'Prénom du témoin', role: 'Témoin de Florian', telephone: '', email: '' },
        { id: 't-2', nom: 'Prénom de la témoin', role: 'Témoin de Lisa', telephone: '', email: '' },
      ],
    },
    liste: {
      titre: 'Liste de mariage',
      texte: 'Votre présence est notre plus beau cadeau. Si vous souhaitez nous gâter malgré tout, une cagnotte participera à notre voyage de noces.',
      liens: [{ id: 'c-1', nom: 'Notre cagnotte', detail: 'Pour un voyage en Sicile', url: '' }],
    },
    galerie: { titre: 'Quelques images', texte: '', disposition: 'mosaique', images: [] },
    faq: {
      titre: 'Vos questions',
      questions: [
        { id: 'q-1', question: 'Jusqu’à quand pouvons-nous répondre ?', reponse: 'Jusqu’à la date indiquée sur votre faire-part. Vous pourrez modifier votre réponse jusque-là, depuis cette même page.' },
        { id: 'q-2', question: 'Peut-on venir avec ses enfants ?', reponse: 'Bien sûr : indiquez-le simplement dans votre réponse, afin que nous prévoyions une place pour chacun.' },
        { id: 'q-3', question: 'Quel temps fait-il fin septembre en Moselle ?', reponse: 'Souvent doux en journée, plus frais le soir : prévoyez une petite laine pour la nuit.' },
      ],
    },
    carte: { titre: 'Plan & itinéraires', texte: '', plan: true, points: {} },
    fin: { titre: '', texte: '', signature: '' },
  }
}

/** Couleur de base du fond de la page invité (le papier du faire-part sert de repère). */
export function couleurFondPage(pP: Pick<PageFairePart, 'fond' | 'fondCouleur'>, pPapier: string): string {
  if (pP.fondCouleur) return pP.fondCouleur
  if (pP.fond === 'couleur') return melangerTeintes(pPapier, '#c9b79c', 0.28)
  return '#f3ece0'
}

/**
 * Lavis d'aquarelle (image SVG en data-URI) dans les teintes du faire-part : ornement, enveloppe, cire.
 * `pFp` : le faire-part (on n'en lit que la couleur d'accent et l'enveloppe).
 */
export function aquarellePage(pFp: { couleurs?: { accent?: string }; enveloppe: EnveloppeFairePart }): string {
  const lOrne = estCouleur(pFp.couleurs?.accent) ? pFp.couleurs!.accent! : '#6f7f62'
  const lCire = FP_CIRES_PLUS[pFp.enveloppe.cachet]?.cire ?? '#8f3f30'
  const lEnv = teintesEnveloppe(pFp.enveloppe).fond
  const lTaches = [
    { x: 90, y: 120, rx: 260, ry: 190, c: lOrne, o: 0.16 }, { x: 760, y: 260, rx: 220, ry: 260, c: lEnv, o: 0.22 },
    { x: 140, y: 980, rx: 280, ry: 220, c: lEnv, o: 0.2 }, { x: 720, y: 1130, rx: 260, ry: 200, c: lOrne, o: 0.14 },
    { x: 820, y: 640, rx: 120, ry: 150, c: lCire, o: 0.07 }, { x: 60, y: 560, rx: 110, ry: 160, c: lCire, o: 0.06 },
  ]
  const lSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='900' height='1300' viewBox='0 0 900 1300'><filter id='a' x='-30%' y='-30%' width='160%' height='160%'><feTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='3' seed='5'/><feDisplacementMap in='SourceGraphic' scale='120'/><feGaussianBlur stdDeviation='6'/></filter><filter id='b' x='-30%' y='-30%' width='160%' height='160%'><feTurbulence type='fractalNoise' baseFrequency='.03' numOctaves='2' seed='9'/><feDisplacementMap in='SourceGraphic' scale='40'/></filter><g filter='url(#a)'>${lTaches.map((pT) => `<ellipse cx='${pT.x}' cy='${pT.y}' rx='${pT.rx}' ry='${pT.ry}' fill='${pT.c}' fill-opacity='${pT.o}'/>`).join('')}</g><g filter='url(#b)' fill='none' stroke-opacity='.10'>${lTaches.slice(0, 4).map((pT) => `<ellipse cx='${pT.x}' cy='${pT.y}' rx='${(pT.rx * 0.98).toFixed(0)}' ry='${(pT.ry * 0.98).toFixed(0)}' stroke='${pT.c}' stroke-width='3'/>`).join('')}</g></svg>`
  return `data:image/svg+xml,${encodeURIComponent(lSvg)}`
}

let mCompteur = 0
/** Identifiant court pour les éléments de liste (étapes, liens, questions…). */
export function idCourt(pPrefixe = 'e'): string {
  mCompteur = (mCompteur + 1) % 1000
  return `${pPrefixe}-${Date.now().toString(36)}${mCompteur.toString(36)}`
}

function listeObjets<T>(pV: any, pRepli: T[], pFaire: (pX: any, pI: number) => T | null, pMax = 60): T[] {
  if (!Array.isArray(pV)) return pRepli
  return pV.slice(0, pMax).map((pX, pI) => (pX && typeof pX === 'object' ? pFaire(pX, pI) : null)).filter((pX): pX is T => pX !== null)
}
const lien = (pX: any, pI: number): LienPage => ({ id: texte(pX.id, `l-${pI}`, 40) || `l-${pI}`, nom: texte(pX.nom, '', 120), detail: texte(pX.detail, '', 200), url: texte(pX.url, '', 600) })

/** Page enregistrée (partielle, ancienne ou absente) → page complète. */
export function fusionnerPage(pSource?: any, pBaseApi = ''): PageFairePart {
  const lD = pageParDefaut()
  const lS = pSource && typeof pSource === 'object' ? pSource : {}
  const lObj = (pV: any) => (pV && typeof pV === 'object' && !Array.isArray(pV) ? pV : {})

  // Sections : ordre enregistré, doublons et inconnues retirés, sections nouvelles ajoutées à leur place par défaut.
  const lIds = mOrdreDefaut.map((pS) => pS.id)
  let lSections: { id: IdSection; actif: boolean }[] = lD.sections
  if (Array.isArray(lS.sections)) {
    const lVues = new Set<string>()
    lSections = []
    for (const lX of lS.sections) {
      const lId = typeof lX === 'string' ? lX : lX?.id
      if (!lIds.includes(lId) || lVues.has(lId)) continue
      lVues.add(lId)
      lSections.push({ id: lId, actif: lId === 'reponse' ? true : (typeof lX === 'object' ? booleen(lX.actif, true) : true) })
    }
    mOrdreDefaut.forEach((pS, pI) => {
      if (lVues.has(pS.id)) return
      const lAvant = mOrdreDefaut.slice(0, pI).reverse().find((pX) => lVues.has(pX.id))
      const lPos = lAvant ? lSections.findIndex((pX) => pX.id === lAvant.id) + 1 : 0
      lSections.splice(lPos, 0, { id: pS.id, actif: pS.id === 'reponse' ? true : pS.actif })
      lVues.add(pS.id)
    })
  }

  const lC = lObj(lS.compte); const lA = lObj(lS.accueil); const lH = lObj(lS.histoire); const lP = lObj(lS.programme)
  const lI = lObj(lS.infos); const lL = lObj(lS.liste); const lG = lObj(lS.galerie); const lF = lObj(lS.faq)
  const lCa = lObj(lS.carte); const lFi = lObj(lS.fin)
  const lPoints: Record<string, { lat: number; lon: number }> = {}
  for (const [lK, lV] of Object.entries(lObj(lCa.points))) {
    const lPt = lV as any
    if (Number.isFinite(lPt?.lat) && Number.isFinite(lPt?.lon)) lPoints[lK.slice(0, 40)] = { lat: lPt.lat, lon: lPt.lon }
  }

  return {
    fond: dans(valeurs(FP_FONDS_PAGE), lS.fond, lD.fond),
    fondCouleur: couleurOuVide(lS.fondCouleur, lD.fondCouleur),
    fondImage: imageMedia(lS.fondImage, pBaseApi),
    fondVoile: nombre(lS.fondVoile, 0.3, 0.9, lD.fondVoile),
    boutonRepondre: booleen(lS.boutonRepondre, lD.boutonRepondre),
    sommaire: booleen(lS.sommaire, lD.sommaire),
    sections: lSections,
    compte: { titre: texte(lC.titre, lD.compte.titre, 120), style: dans(['jours', 'complet'] as const, lC.style, lD.compte.style), legende: texte(lC.legende, lD.compte.legende, 160) },
    accueil: { titre: texte(lA.titre, lD.accueil.titre, 120), texte: texte(lA.texte, lD.accueil.texte), photo: booleen(lA.photo, lD.accueil.photo) },
    histoire: {
      titre: texte(lH.titre, lD.histoire.titre, 120), intro: texte(lH.intro, lD.histoire.intro, 600),
      etapes: listeObjets(lH.etapes, lD.histoire.etapes, (pX, pN) => ({
        id: texte(pX.id, `h-${pN}`, 40) || `h-${pN}`, date: texte(pX.date, '', 60), titre: texte(pX.titre, '', 120),
        texte: texte(pX.texte, '', 1200), image: imageMedia(pX.image, pBaseApi),
      }), 30),
    },
    programme: { titre: texte(lP.titre, lD.programme.titre, 120) },
    infos: {
      titre: texte(lI.titre, lD.infos.titre, 120),
      hebergement: texte(lI.hebergement, lD.infos.hebergement), hebergementLiens: listeObjets(lI.hebergementLiens, lD.infos.hebergementLiens, lien, 20),
      transport: texte(lI.transport, lD.infos.transport),
      dressCode: texte(lI.dressCode, lD.infos.dressCode),
      dressCodeCouleurs: Array.isArray(lI.dressCodeCouleurs) ? lI.dressCodeCouleurs.filter(estCouleur).slice(0, 8) : lD.infos.dressCodeCouleurs,
      enfants: texte(lI.enfants, lD.infos.enfants),
      temoinsTexte: texte(lI.temoinsTexte, lD.infos.temoinsTexte, 400),
      temoins: listeObjets(lI.temoins, lD.infos.temoins, (pX, pN) => ({
        id: texte(pX.id, `t-${pN}`, 40) || `t-${pN}`, nom: texte(pX.nom, '', 120), role: texte(pX.role, '', 120),
        telephone: texte(pX.telephone, '', 40), email: texte(pX.email, '', 160),
      }), 8),
    },
    liste: { titre: texte(lL.titre, lD.liste.titre, 120), texte: texte(lL.texte, lD.liste.texte), liens: listeObjets(lL.liens, lD.liste.liens, lien, 12) },
    galerie: {
      titre: texte(lG.titre, lD.galerie.titre, 120), texte: texte(lG.texte, lD.galerie.texte, 600),
      disposition: dans(['mosaique', 'polaroids', 'bande'] as const, lG.disposition, lD.galerie.disposition),
      images: Array.isArray(lG.images) ? lG.images.slice(0, 40).map((pX: any) => imageMedia(pX, pBaseApi)).filter(Boolean) as ImageFairePart[] : [],
    },
    faq: {
      titre: texte(lF.titre, lD.faq.titre, 120),
      questions: listeObjets(lF.questions, lD.faq.questions, (pX, pN) => ({
        id: texte(pX.id, `q-${pN}`, 40) || `q-${pN}`, question: texte(pX.question, '', 300), reponse: texte(pX.reponse, '', 1500),
      }), 30),
    },
    carte: { titre: texte(lCa.titre, lD.carte.titre, 120), texte: texte(lCa.texte, lD.carte.texte, 1000), plan: booleen(lCa.plan, lD.carte.plan), points: lPoints },
    fin: { titre: texte(lFi.titre, '', 120), texte: texte(lFi.texte, '', 2000), signature: texte(lFi.signature, '', 120) },
  }
}

/**
 * Forme enregistrée : les images (enveloppe, page) ne gardent que leur id, sans URL absolue
 * (l'URL dépend de l'environnement). Modifie l'objet reçu (une copie) et le renvoie.
 */
export function allegerImagesPage<T>(pObj: T): T {
  const lVisiter = (pX: any) => {
    if (Array.isArray(pX)) { pX.forEach(lVisiter); return }
    if (!pX || typeof pX !== 'object') return
    if (typeof pX.id === 'string' && typeof pX.url === 'string' && 'largeur' in pX && pX.id) delete pX.url
    Object.values(pX).forEach(lVisiter)
  }
  lVisiter(pObj)
  return pObj
}

/** Envoie une image à l'API des médias (POST /admin/medias). Rejette le HEIC avec un message clair. */
export async function televerserMedia(pFichier: File): Promise<ImageFairePart> {
  const lFormats = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  if (!lFormats.includes(pFichier.type)) {
    throw new Error(/hei[cf]/i.test(pFichier.type + pFichier.name) ? 'Format non pris en charge : exportez la photo en JPEG.' : 'Format non pris en charge : JPEG, PNG, WebP ou AVIF.')
  }
  if (pFichier.size > 15 * 1024 * 1024) throw new Error('Image trop lourde : 15 Mo au maximum.')
  const lForm = new FormData()
  lForm.append('fichier', pFichier)
  try {
    const lR = await useApiMariage().appel<{ id: string; url: string; largeur: number; hauteur: number }>('/admin/medias', { method: 'POST', body: lForm })
    return { id: lR.id, url: lR.url, largeur: lR.largeur, hauteur: lR.hauteur, x: 50, y: 50, opacite: 1 }
  } catch (pErr: any) {
    if (pErr?.statut === 415) throw new Error('Format non pris en charge : exportez la photo en JPEG.')
    if (pErr?.statut === 413) throw new Error('Image trop lourde : 15 Mo au maximum.')
    throw pErr
  }
}

/** Ville tirée d'une adresse « …, 57100 Thionville » (pour l'oblitération du timbre). */
export function villeDepuisAdresse(pAdresse: string): string {
  const lM = /\b\d{5}\s+([^,]+)$/.exec((pAdresse ?? '').trim())
  return lM ? lM[1].trim() : ''
}
