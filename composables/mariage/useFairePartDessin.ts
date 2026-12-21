// Auteur : GUERRINF - Florian Guerrin
// Dessin au trait des ornements du faire-part : rameaux de feuillage posés le long d'une courbe.
// Les variations (angle, longueur) viennent d'un générateur pseudo-aléatoire à graine fixe :
// le dessin a l'irrégularité d'un tracé à la main, mais il est identique à chaque rendu (écran, impression, SSR).

type Point = [number, number]

export interface OptionsRameau {
  points: [Point, Point, Point, Point]   // courbe de Bézier cubique de la tige
  feuilles?: number                       // nombre de paires (ou de feuilles si `alternees`)
  longueur?: number                       // longueur de la plus grande feuille
  largeur?: number                        // rapport largeur / longueur (0.22 olivier, 0.45 eucalyptus)
  ouverture?: number                      // angle des feuilles par rapport à la tige, en degrés
  alternees?: boolean                     // feuilles alternées (true) ou opposées (false)
  graine?: number
  debut?: number                          // t de la première feuille (0..1)
  bourgeon?: boolean                      // feuille terminale dans l'axe
  nervures?: boolean
}

export interface Feuille { d: string; nervure: string; transform: string }
export interface Rameau { tige: string; feuilles: Feuille[] }

function hasard(pGraine: number) {
  let lA = pGraine >>> 0
  return () => {
    lA = (lA + 0x6D2B79F5) >>> 0
    let lT = lA
    lT = Math.imul(lT ^ (lT >>> 15), lT | 1)
    lT ^= lT + Math.imul(lT ^ (lT >>> 7), lT | 61)
    return ((lT ^ (lT >>> 14)) >>> 0) / 4294967296
  }
}
function bezier(pP: OptionsRameau['points'], pT: number): Point {
  const lU = 1 - pT
  const lA = lU * lU * lU; const lB = 3 * lU * lU * pT; const lC = 3 * lU * pT * pT; const lD = pT * pT * pT
  return [lA * pP[0][0] + lB * pP[1][0] + lC * pP[2][0] + lD * pP[3][0], lA * pP[0][1] + lB * pP[1][1] + lC * pP[2][1] + lD * pP[3][1]]
}
function tangente(pP: OptionsRameau['points'], pT: number): number {
  const lU = 1 - pT
  const lX = 3 * lU * lU * (pP[1][0] - pP[0][0]) + 6 * lU * pT * (pP[2][0] - pP[1][0]) + 3 * pT * pT * (pP[3][0] - pP[2][0])
  const lY = 3 * lU * lU * (pP[1][1] - pP[0][1]) + 6 * lU * pT * (pP[2][1] - pP[1][1]) + 3 * pT * pT * (pP[3][1] - pP[2][1])
  return (Math.atan2(lY, lX) * 180) / Math.PI
}
const r = (pN: number) => Math.round(pN * 100) / 100

/** Feuille en amande, base en (0,0), pointe vers +x. Bords légèrement dissymétriques (main humaine). */
function formeFeuille(pL: number, pW: number, pAsym: number): { d: string; nervure: string } {
  const lW1 = pW * (1 + pAsym); const lW2 = pW * (1 - pAsym)
  return {
    d: `M0 0C${r(pL * 0.28)} ${r(-lW1)} ${r(pL * 0.72)} ${r(-lW1 * 0.86)} ${r(pL)} 0C${r(pL * 0.7)} ${r(lW2 * 0.82)} ${r(pL * 0.3)} ${r(lW2)} 0 0Z`,
    nervure: `M${r(pL * 0.06)} 0Q${r(pL * 0.5)} ${r(-pW * 0.14)} ${r(pL * 0.82)} ${r(-pW * 0.04)}`,
  }
}

export function tracerRameau(pO: OptionsRameau): Rameau {
  const lN = pO.feuilles ?? 7
  const lL = pO.longueur ?? 14
  const lRapport = pO.largeur ?? 0.26
  const lOuv = pO.ouverture ?? 42
  const lDebut = pO.debut ?? 0.12
  const lAlea = hasard(pO.graine ?? 7)
  const [p0, p1, p2, p3] = pO.points
  const lTige = `M${r(p0[0])} ${r(p0[1])}C${r(p1[0])} ${r(p1[1])} ${r(p2[0])} ${r(p2[1])} ${r(p3[0])} ${r(p3[1])}`
  const lFeuilles: Feuille[] = []
  const poser = (pT: number, pCote: 1 | -1, pEchelle: number) => {
    const [lX, lY] = bezier(pO.points, pT)
    const lAngle = tangente(pO.points, pT) + pCote * (lOuv + (lAlea() - 0.5) * 12)
    const lLong = lL * pEchelle * (0.9 + lAlea() * 0.22)
    const lF = formeFeuille(lLong, lLong * lRapport, (lAlea() - 0.5) * 0.3)
    lFeuilles.push({ ...lF, transform: `translate(${r(lX)} ${r(lY)}) rotate(${r(lAngle)})` })
  }
  for (let lI = 0; lI < lN; lI++) {
    const lT = lDebut + ((0.94 - lDebut) * lI) / Math.max(1, lN - 1)
    const lEchelle = 1 - 0.5 * Math.pow(lT, 1.6)       // les feuilles rapetissent vers la pointe
    if (pO.alternees ?? true) poser(lT, lI % 2 ? 1 : -1, lEchelle)
    else { poser(lT, 1, lEchelle); poser(Math.min(1, lT + 0.015), -1, lEchelle * 0.96) }
  }
  if (pO.bourgeon ?? true) {
    const lAngle = tangente(pO.points, 1)
    const lF = formeFeuille(lL * 0.5, lL * 0.5 * lRapport, 0.05)
    lFeuilles.push({ ...lF, transform: `translate(${r(p3[0])} ${r(p3[1])}) rotate(${r(lAngle)})` })
  }
  if (pO.nervures === false) lFeuilles.forEach((pF) => { pF.nervure = '' })
  return { tige: lTige, feuilles: lFeuilles }
}

/** Symétrique horizontale d'une liste de points autour de x = pAxe. */
export function miroir(pPoints: OptionsRameau['points'], pAxe: number): OptionsRameau['points'] {
  return pPoints.map(([lX, lY]) => [2 * pAxe - lX, lY]) as OptionsRameau['points']
}
