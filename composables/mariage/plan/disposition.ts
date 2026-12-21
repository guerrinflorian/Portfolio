// Auteur : GUERRINF - Florian Guerrin
// Disposition de la salle : aimantation, recherche d'un espace libre, rangement automatique en grille aérée.
// Coordonnées : (x, y) = centre de la table ou de l'élément, en « pixels de salle ».
import type { TableMariage } from '~/composables/mariage/useTablesMariage'
import type { ElementSalle } from './elements'
import { encombrement, estHonneur } from './geometrie'

export const GRILLE = 20
export const aimanter = (pV: number) => Math.round(pV / GRILLE) * GRILLE

export interface Rect { x0: number; y0: number; x1: number; y1: number }
const chevauche = (pA: Rect, pB: Rect) => pA.x0 < pB.x1 && pB.x0 < pA.x1 && pA.y0 < pB.y1 && pB.y0 < pA.y1

/** Rectangle occupé par une table (avec une marge pour circuler et lire les prénoms). */
export function rectTable(pT: TableMariage, pMarge = 34): Rect {
  const lE = encombrement(pT, pMarge)
  return { x0: pT.x - lE.l / 2, y0: pT.y - lE.h / 2, x1: pT.x + lE.l / 2, y1: pT.y + lE.h / 2 }
}
export function rectElement(pE: ElementSalle, pMarge = 20): Rect {
  const lA = (pE.rotation * Math.PI) / 180
  const lC = Math.abs(Math.cos(lA)), lS = Math.abs(Math.sin(lA))
  const lL = pE.l * lC + pE.h * lS + 2 * pMarge, lH = pE.l * lS + pE.h * lC + 2 * pMarge
  return { x0: pE.x - lL / 2, y0: pE.y - lH / 2, x1: pE.x + lL / 2, y1: pE.y + lH / 2 }
}

/**
 * Cherche où poser un bloc de n objets de même taille (cellules l × h) disposés en grille de `colonnes` :
 * on balaie la salle de haut en bas puis de gauche à droite et on prend la première zone libre.
 * Renvoie les centres des n cellules, aimantés.
 */
export function placerBloc(pOccupes: Rect[], pN: number, pCellule: { l: number; h: number }, pLargeurSalle: number, pColonnes?: number): { x: number; y: number }[] {
  const lCols = Math.max(1, Math.min(pN, pColonnes ?? Math.max(1, Math.floor((pLargeurSalle - 60) / pCellule.l))))
  const lRangs = Math.ceil(pN / lCols)
  const lBloc = { l: lCols * pCellule.l, h: lRangs * pCellule.h }
  const lLargeur = Math.max(pLargeurSalle, lBloc.l + 80)
  const lBas = Math.max(0, ...pOccupes.map((pR) => pR.y1))
  let lOrigine: { x: number; y: number } | null = null
  for (let lY = 40; lY <= lBas + GRILLE && !lOrigine; lY += GRILLE) {
    for (let lX = 40; lX + lBloc.l <= lLargeur - 20; lX += GRILLE) {
      const lR = { x0: lX, y0: lY, x1: lX + lBloc.l, y1: lY + lBloc.h }
      if (!pOccupes.some((pO) => chevauche(pO, lR))) { lOrigine = { x: lX, y: lY }; break }
    }
  }
  lOrigine ??= { x: 40, y: lBas + 40 }
  return Array.from({ length: pN }, (_, pI) => ({
    x: aimanter(lOrigine!.x + ((pI % lCols) + 0.5) * pCellule.l),
    y: aimanter(lOrigine!.y + (Math.floor(pI / lCols) + 0.5) * pCellule.h),
  }))
}

/** Une seule position libre pour un objet de taille donnée (ex. table dupliquée, élément ajouté). */
export function placeLibre(pOccupes: Rect[], pTaille: { l: number; h: number }, pLargeurSalle: number, pPres?: { x: number; y: number }) {
  if (pPres) {
    // Au plus près d'un point (à droite, dessous, à gauche, dessus, puis en spirale)
    for (let lRayon = 0; lRayon < 1200; lRayon += GRILLE * 2) {
      for (let lK = 0; lK < 16; lK++) {
        const lA = (lK / 16) * Math.PI * 2
        const lX = aimanter(pPres.x + Math.cos(lA) * lRayon), lY = aimanter(pPres.y + Math.sin(lA) * lRayon)
        const lR = { x0: lX - pTaille.l / 2, y0: lY - pTaille.h / 2, x1: lX + pTaille.l / 2, y1: lY + pTaille.h / 2 }
        if (lR.x0 >= 20 && lR.y0 >= 20 && !pOccupes.some((pO) => chevauche(pO, lR))) return { x: lX, y: lY }
      }
    }
  }
  return placerBloc(pOccupes, 1, pTaille, pLargeurSalle)[0]
}

/**
 * Range la salle : table(s) d'honneur en haut au centre, les autres en grille aérée et centrée dessous.
 * Les éléments de salle restent où ils sont ; une table qui tomberait dessus est reposée à côté.
 */
export function rangerSalle(pTables: TableMariage[], pElements: ElementSalle[]): Map<number, { x: number; y: number }> {
  const lRes = new Map<number, { x: number; y: number }>()
  if (!pTables.length) return lRes
  const lHonneur = pTables.filter((pT) => estHonneur(pT, pTables))
  const lAutres = pTables
    .filter((pT) => !lHonneur.includes(pT))
    .sort((pA, pB) => pA.nom.localeCompare(pB.nom, 'fr', { numeric: true }) || pA.ordre - pB.ordre)
  const lEcart = 80
  const lCell = {
    l: Math.max(200, ...lAutres.map((pT) => encombrement({ ...pT, rotation: 0 }).l)) + lEcart,
    h: Math.max(200, ...lAutres.map((pT) => encombrement({ ...pT, rotation: 0 }).h)) + lEcart,
  }
  const lCols = Math.max(1, Math.min(6, Math.round(Math.sqrt(lAutres.length * 1.6))))
  const lLargeurHonneur = lHonneur.reduce((pS, pT) => pS + encombrement({ ...pT, rotation: 0 }).l + lEcart, 0)
  const lLargeur = Math.max(lCols * lCell.l, lLargeurHonneur)
  const lMarge = 60
  let lY = lMarge
  if (lHonneur.length) {
    const lHaut = Math.max(...lHonneur.map((pT) => encombrement({ ...pT, rotation: 0 }).h))
    let lX = lMarge + (lLargeur - lLargeurHonneur) / 2
    for (const lT of lHonneur) {
      const lL = encombrement({ ...lT, rotation: 0 }).l + lEcart
      lRes.set(lT.id, { x: aimanter(lX + lL / 2), y: aimanter(lY + lHaut / 2 + 20) })
      lX += lL
    }
    lY += lHaut + lEcart + 40
  }
  for (let lI = 0; lI < lAutres.length; lI += lCols) {
    const lRang = lAutres.slice(lI, lI + lCols)
    const lX0 = lMarge + (lLargeur - lRang.length * lCell.l) / 2
    lRang.forEach((pT, pK) => lRes.set(pT.id, { x: aimanter(lX0 + (pK + 0.5) * lCell.l), y: aimanter(lY + lCell.h / 2) }))
    lY += lCell.h
  }
  // Éviter les éléments de salle
  const lObstacles = pElements.map((pE) => rectElement(pE))
  if (lObstacles.length) {
    const lPoses: Rect[] = [...lObstacles]
    for (const lT of [...lHonneur, ...lAutres]) {
      const lP = lRes.get(lT.id)!
      const lR = rectTable({ ...lT, rotation: 0, ...lP })
      if (lPoses.some((pO) => chevauche(pO, lR))) {
        const lE = encombrement({ ...lT, rotation: 0 }, 34)
        const lN = placeLibre(lPoses, lE, lLargeur + 2 * lMarge, lP)
        lRes.set(lT.id, lN)
        lPoses.push({ x0: lN.x - lE.l / 2, y0: lN.y - lE.h / 2, x1: lN.x + lE.l / 2, y1: lN.y + lE.h / 2 })
      } else lPoses.push(lR)
    }
  }
  return lRes
}
