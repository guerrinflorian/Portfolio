// Auteur : GUERRINF - Florian Guerrin
// Géométrie d'une table du plan (partagée par l'écran et l'impression) : boîte, plateau, sièges.
// Les sièges portent leur direction « vers l'extérieur » (degrés, repère de la table) pour y accrocher les prénoms.
import type { TableMariage } from '~/composables/mariage/useTablesMariage'

export const RAYON_SIEGE = 15
export interface Siege { x: number; y: number; angle: number }
export interface GeoTable {
  boite: { l: number; h: number }
  corps: { x: number; y: number; l: number; h: number; rond: boolean }
  places: Siege[]
}

export function rayonRonde(pCapacite: number) { return Math.max(36, 16 + pCapacite * 4.4) }
export function longueurRectangle(pCapacite: number) { return Math.max(2, Math.ceil(pCapacite / 2)) * 40 + 16 }

export function geometrieTable(pCapacite: number, pForme: 'ronde' | 'rectangle'): GeoTable {
  const lN = pCapacite
  const lS = RAYON_SIEGE
  if (pForme === 'rectangle') {
    const lHaut = Math.ceil(lN / 2)
    const lLarg = longueurRectangle(lN)
    const lHautTable = 58
    const lBoite = { l: lLarg + 8, h: lHautTable + 4 * lS + 14 }
    const lPlaces = Array.from({ length: lN }, (_, pI) => {
      const lHautRang = pI < lHaut
      const lIndex = lHautRang ? pI : pI - lHaut
      const lNbRang = lHautRang ? lHaut : lN - lHaut
      const lPas = lLarg / lNbRang
      return { x: lBoite.l / 2 - lLarg / 2 + lPas * (lIndex + 0.5), y: lHautRang ? lS + 2 : lBoite.h - lS - 2, angle: lHautRang ? -90 : 90 }
    })
    return { boite: lBoite, corps: { x: lBoite.l / 2 - lLarg / 2, y: 2 * lS + 7, l: lLarg, h: lHautTable, rond: false }, places: lPlaces }
  }
  const lR = rayonRonde(lN)
  const lD = lR + lS + 6
  const lTaille = 2 * (lD + lS) + 4
  const lPlaces = Array.from({ length: lN }, (_, pI) => {
    const lA = -90 + (pI * 360) / lN
    const lRad = (lA * Math.PI) / 180
    return { x: lTaille / 2 + lD * Math.cos(lRad), y: lTaille / 2 + lD * Math.sin(lRad), angle: lA }
  })
  return { boite: { l: lTaille, h: lTaille }, corps: { x: lTaille / 2 - lR, y: lTaille / 2 - lR, l: 2 * lR, h: 2 * lR, rond: true }, places: lPlaces }
}

/** Encombrement (largeur, hauteur) d'une table une fois pivotée, marge comprise. */
export function encombrement(pT: Pick<TableMariage, 'capacite' | 'forme' | 'rotation'>, pMarge = 0) {
  const lG = geometrieTable(pT.capacite, pT.forme)
  const lA = ((pT.rotation || 0) * Math.PI) / 180
  const lC = Math.abs(Math.cos(lA)), lS = Math.abs(Math.sin(lA))
  return { l: lG.boite.l * lC + lG.boite.h * lS + 2 * pMarge, h: lG.boite.l * lS + lG.boite.h * lC + 2 * pMarge }
}

/** Table d'honneur : par son nom, sinon la seule table rectangulaire. */
export function estHonneur(pT: TableMariage, pToutes: TableMariage[]) {
  if (/honneur/i.test(pT.nom)) return true
  return pT.forme === 'rectangle' && !pToutes.some((pX) => /honneur/i.test(pX.nom)) && pToutes.filter((pX) => pX.forme === 'rectangle').length === 1
}

/** Les deux places « centrales » d'une table (pour les mariés) : face à la salle au milieu du grand côté. */
export function placesCentrales(pCapacite: number, pForme: 'ronde' | 'rectangle'): [number, number] {
  if (pCapacite < 2) return [0, 0]
  if (pForme === 'rectangle') {
    const lHaut = Math.ceil(pCapacite / 2)
    const lG = Math.floor((lHaut - 1) / 2)
    return lHaut >= 2 ? [lG, lG + 1] : [0, lHaut]
  }
  return [0, 1]
}
