// Auteur : GUERRINF - Florian Guerrin
// Éléments décoratifs de la salle (piste, buffet, bar…), stockés dans parametres.salle (tableau JSON libre).

export type SorteElement = 'piste' | 'buffet' | 'bar' | 'musique' | 'entree' | 'photobooth' | 'scene' | 'cheminee' | 'libre'
export interface ElementSalle { id: string; sorte: SorteElement; x: number; y: number; l: number; h: number; rotation: number; libelle: string }

export const CATALOGUE_ELEMENTS: { sorte: SorteElement; libelle: string; l: number; h: number }[] = [
  { sorte: 'piste', libelle: 'Piste de danse', l: 220, h: 200 },
  { sorte: 'buffet', libelle: 'Buffet', l: 240, h: 60 },
  { sorte: 'bar', libelle: 'Bar', l: 180, h: 70 },
  { sorte: 'musique', libelle: 'Musique', l: 120, h: 70 },
  { sorte: 'entree', libelle: 'Entrée', l: 120, h: 40 },
  { sorte: 'photobooth', libelle: 'Photobooth', l: 100, h: 100 },
  { sorte: 'scene', libelle: 'Scène', l: 260, h: 90 },
  { sorte: 'cheminee', libelle: 'Cheminée', l: 130, h: 44 },
  { sorte: 'libre', libelle: 'Libellé libre', l: 150, h: 60 },
]

/** Lecture tolérante de parametres.salle (les données viennent d'un objet libre). */
export function lireElements(pBrut: unknown): ElementSalle[] {
  if (!Array.isArray(pBrut)) return []
  const lSortes = new Set(CATALOGUE_ELEMENTS.map((pC) => pC.sorte))
  return pBrut
    .filter((pE: any) => pE && typeof pE === 'object' && lSortes.has(pE.sorte))
    .map((pE: any) => ({
      id: String(pE.id ?? Math.random().toString(36).slice(2, 10)),
      sorte: pE.sorte,
      x: Number(pE.x) || 0, y: Number(pE.y) || 0,
      l: Math.min(800, Math.max(30, Number(pE.l) || 100)), h: Math.min(800, Math.max(20, Number(pE.h) || 60)),
      rotation: Number(pE.rotation) || 0,
      libelle: String(pE.libelle ?? ''),
    }))
}

export function nouvelIdElement() { return Math.random().toString(36).slice(2, 10) }
