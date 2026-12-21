// Auteur : GUERRINF - Florian Guerrin
// Catalogues de style de la carte : palettes, accords typographiques, formats, cadres, finitions,
// textures, et « recettes » des mises en page (ce qu'un modèle règle quand on le choisit).

// ─── Formats ────────────────────────────────────────────────────────────────
export type FormatCarte = 'portrait' | 'paysage' | 'carre' | 'a6' | 'allonge'
/** largeur × hauteur en mm ; k = unité de mise en page en % de la largeur (1 = composition de référence 5 × 7). */
export const FP_FORMATS: Record<FormatCarte, { libelle: string; detail: string; l: number; h: number; k: number }> = {
  portrait: { libelle: 'Portrait', detail: '5 × 7 po · 127 × 178 mm', l: 127, h: 178, k: 1 },
  a6: { libelle: 'A6', detail: '105 × 148 mm', l: 105, h: 148, k: 1 },
  allonge: { libelle: 'Allongée', detail: '10 × 21 cm', l: 100, h: 210, k: 1.04 },
  carre: { libelle: 'Carré', detail: '15 × 15 cm', l: 150, h: 150, k: 0.75 },
  paysage: { libelle: 'Paysage', detail: '7 × 5 po · 178 × 127 mm', l: 178, h: 127, k: 0.7 },
}

// ─── Palettes (papier, encre, accent) ───────────────────────────────────────
export interface Palette { id: string; nom: string; papier: string; encre: string; accent: string }
export const FP_PALETTES: Palette[] = [
  { id: 'ivoire', nom: 'Ivoire & sépia', papier: '#f8f2e6', encre: '#4a3426', accent: '#6f7f62' },
  { id: 'coton', nom: 'Coton & encre de noix', papier: '#fcfaf5', encre: '#2e211a', accent: '#5d6d53' },
  { id: 'kraft', nom: 'Kraft & sauge', papier: '#e4d4b9', encre: '#3d3024', accent: '#55664a' },
  { id: 'sauge', nom: 'Sauge tendre', papier: '#e6e9dc', encre: '#3b4934', accent: '#8a6a48' },
  { id: 'champagne', nom: 'Champagne', papier: '#f6efe2', encre: '#56452f', accent: '#b0915a' },
  { id: 'poudre', nom: 'Rose poudré', papier: '#f7ece7', encre: '#5a3a3a', accent: '#b27c76' },
  { id: 'terracotta', nom: 'Terre cuite', papier: '#f4e7d9', encre: '#62341f', accent: '#b45d3b' },
  { id: 'mediterranee', nom: 'Méditerranée', papier: '#f8f3e5', encre: '#1f3c5a', accent: '#cf9b1d' },
  { id: 'mirabelle', nom: 'Mirabelle', papier: '#fbf5e5', encre: '#4a3a20', accent: '#c4922a' },
  { id: 'lavande', nom: 'Lavande', papier: '#f3f0f4', encre: '#3d3450', accent: '#8a78a6' },
  { id: 'olive', nom: 'Olive', papier: '#eff0e3', encre: '#383c24', accent: '#7a824c' },
  { id: 'pierre', nom: 'Pierre bleue', papier: '#eceff1', encre: '#283744', accent: '#7c8c9b' },
  { id: 'bordeaux', nom: 'Bordeaux', papier: '#f6efe7', encre: '#5a1d28', accent: '#9c6a46' },
  { id: 'craie', nom: 'Encre & craie', papier: '#f5f3ef', encre: '#1c1c1a', accent: '#8a8375' },
  { id: 'nuit', nom: 'Nuit dorée', papier: '#1e2935', encre: '#efe5cf', accent: '#c5a46a' },
  { id: 'anglais', nom: 'Vert anglais', papier: '#233a2f', encre: '#f0e8d6', accent: '#c8a868' },
]

// ─── Accords typographiques ─────────────────────────────────────────────────
// texte : romain avec italique (formules, adresses) · capitales : petites capitales et noms en capitales
// script : prénoms en écriture
export interface Accord { id: string; nom: string; texte: string; capitales: string; script: string; esprit: string }
export const FP_ACCORDS: Accord[] = [
  { id: 'classique', nom: 'Classique', texte: 'Cormorant Garamond', capitales: 'Cormorant Garamond', script: 'Pinyon Script', esprit: 'Garamond & écriture anglaise' },
  { id: 'ceremonie', nom: 'Cérémonie', texte: 'EB Garamond', capitales: 'Cinzel', script: 'Great Vibes', esprit: 'Capitales romaines, écriture déliée' },
  { id: 'parisien', nom: 'Parisien', texte: 'Playfair Display', capitales: 'Playfair Display', script: 'Parisienne', esprit: 'Contrastes de mode, script fin' },
  { id: 'couture', nom: 'Couture', texte: 'Bodoni Moda', capitales: 'Bodoni Moda', script: 'Allura', esprit: 'Didone haute couture' },
  { id: 'deco', nom: 'Art déco', texte: 'Cormorant Garamond', capitales: 'Italiana', script: 'Great Vibes', esprit: 'Capitales filiformes des années folles' },
  { id: 'lapidaire', nom: 'Lapidaire', texte: 'EB Garamond', capitales: 'Cinzel', script: 'Pinyon Script', esprit: 'Gravé dans la pierre' },
  { id: 'antique', nom: 'Antique', texte: 'Cormorant Garamond', capitales: 'Marcellus', script: 'Allura', esprit: 'Inscription douce, tracé ancien' },
  { id: 'plume', nom: 'Plume', texte: 'Libre Caslon Text', capitales: 'Libre Caslon Text', script: 'Mrs Saint Delafield', esprit: 'Caslon et grande plume' },
  { id: 'boheme', nom: 'Bohème', texte: 'Fraunces', capitales: 'Fraunces', script: 'La Belle Aurore', esprit: 'Main libre, romain chaleureux' },
  { id: 'galerie', nom: 'Galerie', texte: 'Cormorant Garamond', capitales: 'Tenor Sans', script: 'Parisienne', esprit: 'Moderne, épuré, cartels de musée' },
  { id: 'bal', nom: 'Bal', texte: 'Playfair Display', capitales: 'Italiana', script: 'Great Vibes', esprit: 'Grand soir, arabesques' },
  { id: 'bibliotheque', nom: 'Bibliothèque', texte: 'Libre Caslon Text', capitales: 'Cinzel', script: 'Pinyon Script', esprit: 'Livre ancien, ex-libris' },
]

// ─── Cadres ─────────────────────────────────────────────────────────────────
export type CadreCarte = 'aucun' | 'filet' | 'double' | 'anglais' | 'coins' | 'artdeco' | 'arche' | 'feston' | 'pointilles' | 'frange' | 'timbre' | 'ticket'
export const FP_CADRES: { valeur: CadreCarte; libelle: string }[] = [
  { valeur: 'aucun', libelle: 'Aucun' }, { valeur: 'filet', libelle: 'Filet' }, { valeur: 'double', libelle: 'Double filet' },
  { valeur: 'anglais', libelle: 'Filets anglais' }, { valeur: 'coins', libelle: 'Coins ornés' }, { valeur: 'artdeco', libelle: 'Art déco' },
  { valeur: 'arche', libelle: 'Arche' }, { valeur: 'feston', libelle: 'Festonné' }, { valeur: 'pointilles', libelle: 'Pointillés' },
  { valeur: 'frange', libelle: 'Bord frangé' }, { valeur: 'timbre', libelle: 'Timbre dentelé' }, { valeur: 'ticket', libelle: 'Ticket perforé' },
]

// ─── Finitions ──────────────────────────────────────────────────────────────
export type Dorure = 'aucune' | 'or' | 'orRose' | 'argent' | 'cuivre'
export const FP_DORURES: Record<Exclude<Dorure, 'aucune'>, { libelle: string; clair: string; moyen: string; fonce: string; aplat: string }> = {
  or: { libelle: 'Or', clair: '#e9d29a', moyen: '#c3a05a', fonce: '#8f6f33', aplat: '#b18c4c' },
  orRose: { libelle: 'Or rose', clair: '#f0cbbb', moyen: '#c98f7c', fonce: '#93604f', aplat: '#b97e6c' },
  argent: { libelle: 'Argent', clair: '#eef0f1', moyen: '#b9bec2', fonce: '#7d8388', aplat: '#a3a9ad' },
  cuivre: { libelle: 'Cuivre', clair: '#ecb989', moyen: '#bf7a46', fonce: '#874d27', aplat: '#a96a3d' },
}
export type CibleDorure = 'noms' | 'ornements' | 'noms-ornements' | 'tout'
export type Relief = 'aucun' | 'letterpress' | 'gaufrage'
export type Texture = 'lisse' | 'grain' | 'verge' | 'coton' | 'aquarelle'
export const FP_TEXTURES: { valeur: Texture; libelle: string }[] = [
  { valeur: 'lisse', libelle: 'Lisse' }, { valeur: 'grain', libelle: 'Grain fin' }, { valeur: 'verge', libelle: 'Vergé' },
  { valeur: 'coton', libelle: 'Coton' }, { valeur: 'aquarelle', libelle: 'Aquarelle' },
]

// ─── Modèles (squelettes de mise en page + recette appliquée au choix) ──────
export type ModeleCarte =
  | 'classique' | 'botanique' | 'gravure' | 'editorial' | 'artdeco' | 'arche' | 'minimal' | 'aquarelle' | 'boheme'
  | 'mediterranee' | 'lorraine' | 'provence' | 'champetre' | 'blason' | 'typographique' | 'retro' | 'polaroid'
export type Squelette = 'centre' | 'editorial' | 'arche' | 'minimal' | 'typographique' | 'postale' | 'polaroid'
export type StyleDate = 'lettres' | 'registre' | 'romains' | 'chiffres' | 'ligne'
export type StyleMonogramme = 'aucun' | 'couronne' | 'cercle' | 'ecusson' | 'cartouche' | 'entrelace' | 'sceau' | 'date'
export type Separateur = 'aucun' | 'fleuron' | 'filet' | 'losange' | 'brin' | 'etoile'
export type PlacementOrnement = 'haut' | 'bas' | 'coins' | 'coinsHaut' | 'coinsBas' | 'coins4' | 'cotes' | 'encadrement'
export interface CoucheOrnement { id: string; motif: string; placement: PlacementOrnement; couleur: string; taille: number; densite: number }

export interface RecetteModele {
  id: ModeleCarte; nom: string; description: string; squelette: Squelette
  cadre: CadreCarte; ornements: Omit<CoucheOrnement, 'id'>[]; monogramme: StyleMonogramme; motifMonogramme?: string
  date: StyleDate; separateur: Separateur; noms?: 'script' | 'romaine' | 'capitales'
}
const o = (motif: string, placement: PlacementOrnement, taille = 1, densite = 1, couleur = 'accent') => ({ motif, placement, taille, densite, couleur })

export const FP_MODELES: RecetteModele[] = [
  { id: 'classique', nom: 'Classique', description: 'Centré, monogramme couronné, double filet.', squelette: 'centre', cadre: 'double', ornements: [], monogramme: 'couronne', motifMonogramme: 'olivier', date: 'lettres', separateur: 'fleuron' },
  { id: 'botanique', nom: 'Botanique', description: 'Guirlande d’olivier, date en registre.', squelette: 'centre', cadre: 'aucun', ornements: [o('olivier', 'haut'), o('olivier', 'coinsBas', 0.7)], monogramme: 'aucun', date: 'registre', separateur: 'aucun' },
  { id: 'gravure', nom: 'Gravure', description: 'Capitales, filets anglais, chiffres romains.', squelette: 'centre', cadre: 'anglais', ornements: [o('brin', 'haut', 0.8)], monogramme: 'aucun', date: 'romains', separateur: 'aucun', noms: 'capitales' },
  { id: 'editorial', nom: 'Éditorial', description: 'Photo posée comme un tirage, grande date.', squelette: 'editorial', cadre: 'aucun', ornements: [], monogramme: 'aucun', date: 'chiffres', separateur: 'aucun' },
  { id: 'artdeco', nom: 'Art déco', description: 'Éventails, gradins, filets dorés.', squelette: 'centre', cadre: 'artdeco', ornements: [o('eventail', 'haut', 0.9), o('eventail', 'bas', 0.7)], monogramme: 'aucun', date: 'chiffres', separateur: 'losange', noms: 'capitales' },
  { id: 'arche', nom: 'Arche', description: 'Une fenêtre en arche : photo ou monogramme.', squelette: 'arche', cadre: 'filet', ornements: [], monogramme: 'entrelace', date: 'ligne', separateur: 'aucun' },
  { id: 'minimal', nom: 'Minimal moderne', description: 'Typographie massive, asymétrique.', squelette: 'minimal', cadre: 'aucun', ornements: [], monogramme: 'aucun', date: 'chiffres', separateur: 'aucun', noms: 'capitales' },
  { id: 'aquarelle', nom: 'Aquarelle', description: 'Lavis peints, feuillage au pinceau.', squelette: 'centre', cadre: 'aucun', ornements: [o('lavis', 'haut', 1.1), o('eucalyptus', 'haut', 0.95), o('eucalyptus', 'coinsBas', 0.6)], monogramme: 'aucun', date: 'lettres', separateur: 'aucun' },
  { id: 'boheme', nom: 'Bohème', description: 'Pampas et herbes folles, main libre.', squelette: 'centre', cadre: 'arche', ornements: [o('pampas', 'coins', 1.05), o('herbes', 'bas', 0.8)], monogramme: 'aucun', date: 'registre', separateur: 'aucun' },
  { id: 'mediterranee', nom: 'Méditerranée', description: 'Citronnier et olivier, pour la Toscane de Lisa.', squelette: 'centre', cadre: 'feston', ornements: [o('citronnier', 'haut', 1, 1, 'encre'), o('olivier', 'coinsBas', 0.7, 1, 'encre')], monogramme: 'aucun', date: 'registre', separateur: 'aucun' },
  { id: 'lorraine', nom: 'Lorraine', description: 'Mirabelliers dans les coins, comme en Moselle.', squelette: 'centre', cadre: 'filet', ornements: [o('mirabellier', 'coins', 1, 1, 'encre')], monogramme: 'cercle', date: 'lettres', separateur: 'fleuron' },
  { id: 'provence', nom: 'Provence', description: 'Deux brassées de lavande de part et d’autre.', squelette: 'centre', cadre: 'aucun', ornements: [o('lavande', 'cotes', 1)], monogramme: 'aucun', date: 'lettres', separateur: 'brin' },
  { id: 'champetre', nom: 'Champêtre', description: 'Prairie de fleurs des champs, bord frangé.', squelette: 'centre', cadre: 'frange', ornements: [o('prairie', 'bas', 1)], monogramme: 'aucun', date: 'registre', separateur: 'aucun' },
  { id: 'blason', nom: 'Blason', description: 'Écusson aux initiales, rameaux de laurier.', squelette: 'centre', cadre: 'coins', ornements: [], monogramme: 'ecusson', motifMonogramme: 'laurier', date: 'romains', separateur: 'losange' },
  { id: 'typographique', nom: 'Typographique', description: 'Une grande esperluette pour tout décor.', squelette: 'typographique', cadre: 'aucun', ornements: [], monogramme: 'aucun', date: 'ligne', separateur: 'aucun' },
  { id: 'retro', nom: 'Rétro', description: 'Carte postale, timbre et oblitération.', squelette: 'postale', cadre: 'aucun', ornements: [], monogramme: 'aucun', date: 'ligne', separateur: 'aucun' },
  { id: 'polaroid', nom: 'Polaroid', description: 'Un instantané scotché, légende à la main.', squelette: 'polaroid', cadre: 'aucun', ornements: [], monogramme: 'aucun', date: 'ligne', separateur: 'aucun' },
]
export const recetteModele = (pId: string) => FP_MODELES.find((pM) => pM.id === pId) ?? FP_MODELES[0]

// ─── Couleurs : contraste et petites aides ──────────────────────────────────
function lumi(pHex: string): number {
  const lH = pHex.replace('#', '')
  const lC = [0, 2, 4].map((pI) => parseInt(lH.length === 3 ? lH[pI / 2] + lH[pI / 2] : lH.slice(pI, pI + 2), 16) / 255)
  const [lR, lG, lB] = lC.map((pV) => (pV <= 0.03928 ? pV / 12.92 : ((pV + 0.055) / 1.055) ** 2.4))
  return 0.2126 * lR + 0.7152 * lG + 0.0722 * lB
}
/** Rapport de contraste WCAG entre deux couleurs hexadécimales (1 → 21). */
export function contraste(pA: string, pB: string): number {
  try {
    const lA = lumi(pA); const lB = lumi(pB)
    return (Math.max(lA, lB) + 0.05) / (Math.min(lA, lB) + 0.05)
  } catch { return 21 }
}
export const estHex = (pV: unknown): pV is string => typeof pV === 'string' && /^#[0-9a-fA-F]{6}$/.test(pV)
/** Papier sombre ? (texte clair, ombres inversées) */
export const papierSombre = (pHex: string) => lumi(pHex) < 0.2
/** Mélange deux couleurs hex (t = part de B). */
export function melangeFP(pA: string, pB: string, pT: number): string {
  const lA = [1, 3, 5].map((pI) => parseInt(pA.slice(pI, pI + 2), 16)); const lB = [1, 3, 5].map((pI) => parseInt(pB.slice(pI, pI + 2), 16))
  return `#${lA.map((pV, pI) => Math.round(pV + (lB[pI] - pV) * pT).toString(16).padStart(2, '0')).join('')}`
}
