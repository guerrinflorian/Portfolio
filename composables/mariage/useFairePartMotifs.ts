// Auteur : GUERRINF - Florian Guerrin
// Bibliothèque de motifs dessinés au trait pour le faire-part.
//  · « branches » : végétaux générés le long d'une courbe (olivier, eucalyptus, lavande, blé, pampas…) —
//    ils épousent n'importe quelle position : guirlande, coins, côtés, encadrement, couronne.
//  · « objets » : dessins composés à la main (fleurs, fruits, coquillage, colombe, éventail, cartouche…).
// Tous les tracés sont en coordonnées absolues ; l'irrégularité « faite main » vient d'un hasard à graine fixe,
// donc identique à l'écran, à l'impression et d'un rendu à l'autre.

export type P = [number, number]
export type Courbe = [P, P, P, P]
/** Un tracé : trait (défaut), fin (demi-trait), plein (aplat), lavis (voile pâle + trait), papier (bouche-trou couleur du papier). */
export interface Trace { d: string; t?: 'fin' | 'plein' | 'lavis' | 'lavisSeul' | 'papier' | 'fruit' }
export interface Groupe { traces: Trace[]; transform?: string; echelle?: number }
export interface Motif {
  id: string; nom: string; famille: 'Feuillages' | 'Fleurs' | 'Fruits' | 'Symboles' | 'Ornements'
  sorte: 'branche' | 'objet'
  branche?: (pC: Courbe, pO: OptionsBranche) => Trace[]
  objet?: () => { vue: [number, number, number, number]; traces: Trace[] }
}
export interface OptionsBranche { echelle: number; densite: number; graine: number }

// ─── Outils géométriques ───────────────────────────────────────────────────
const r2 = (pN: number) => Math.round(pN * 100) / 100
export function hasardFP(pGraine: number) {
  let lA = (pGraine * 2654435761) >>> 0
  return () => {
    lA = (lA + 0x6D2B79F5) >>> 0
    let lT = lA
    lT = Math.imul(lT ^ (lT >>> 15), lT | 1)
    lT ^= lT + Math.imul(lT ^ (lT >>> 7), lT | 61)
    return ((lT ^ (lT >>> 14)) >>> 0) / 4294967296
  }
}
export function bez(pC: Courbe, pT: number): P {
  const lU = 1 - pT; const a = lU * lU * lU; const b = 3 * lU * lU * pT; const c = 3 * lU * pT * pT; const d = pT * pT * pT
  return [a * pC[0][0] + b * pC[1][0] + c * pC[2][0] + d * pC[3][0], a * pC[0][1] + b * pC[1][1] + c * pC[2][1] + d * pC[3][1]]
}
export function angleBez(pC: Courbe, pT: number): number {
  const lU = 1 - pT
  const x = 3 * lU * lU * (pC[1][0] - pC[0][0]) + 6 * lU * pT * (pC[2][0] - pC[1][0]) + 3 * pT * pT * (pC[3][0] - pC[2][0])
  const y = 3 * lU * lU * (pC[1][1] - pC[0][1]) + 6 * lU * pT * (pC[2][1] - pC[1][1]) + 3 * pT * pT * (pC[3][1] - pC[2][1])
  return Math.atan2(y, x)
}
const tourner = (pP: P, pA: number, pO: P): P => [pO[0] + pP[0] * Math.cos(pA) - pP[1] * Math.sin(pA), pO[1] + pP[0] * Math.sin(pA) + pP[1] * Math.cos(pA)]
const pt = (pP: P) => `${r2(pP[0])} ${r2(pP[1])}`
/** Chemin depuis une liste de segments locaux [M p] [C a b c]… tournés de pA autour de pO. */
function chemin(pSeg: (P | 'M' | 'C' | 'L' | 'Q' | 'Z')[], pA = 0, pO: P = [0, 0]): string {
  let lD = ''
  for (const lS of pSeg) lD += typeof lS === 'string' ? lS : `${pt(tourner(lS, pA, pO))} `
  return lD.trim()
}
const courbeD = (pC: Courbe) => `M${pt(pC[0])}C${pt(pC[1])} ${pt(pC[2])} ${pt(pC[3])}`
const cercle = (pC: P, pR: number) => `M${r2(pC[0] - pR)} ${r2(pC[1])}a${r2(pR)} ${r2(pR)} 0 1 0 ${r2(2 * pR)} 0a${r2(pR)} ${r2(pR)} 0 1 0 ${r2(-2 * pR)} 0Z`
const ellipse = (pC: P, pRx: number, pRy: number, pA = 0) => {
  const lN = 24; let lD = ''
  for (let i = 0; i <= lN; i++) { const lT = (i / lN) * Math.PI * 2; lD += `${i ? 'L' : 'M'}${pt(tourner([pRx * Math.cos(lT), pRy * Math.sin(lT)], pA, pC))}` }
  return `${lD}Z`
}

// ─── Feuilles ───────────────────────────────────────────────────────────────
type FormeFeuille = 'amande' | 'rond' | 'lance' | 'foliole' | 'lame'
/** Feuille posée en pO, orientée selon pA (radians), longueur pL. Retourne contour + nervure. */
function feuille(pForme: FormeFeuille, pO: P, pA: number, pL: number, pAsym: number): Trace[] {
  const lRap = { amande: 0.25, rond: 0.5, lance: 0.3, foliole: 0.33, lame: 0.07 }[pForme]
  const W = pL * lRap; const W1 = W * (1 + pAsym); const W2 = W * (1 - pAsym)
  if (pForme === 'rond') {
    return [{ d: chemin(['M', [0, 0], 'C', [pL * 0.05, -W1 * 1.1], [pL * 0.95, -W1 * 1.15], [pL, 0], 'C', [pL * 0.95, W2 * 1.1], [pL * 0.1, W2 * 1.05], [0, 0], 'Z'], pA, pO), t: 'lavis' },
      { d: chemin(['M', [pL * 0.12, 0], 'L', [pL * 0.7, -W * 0.05]], pA, pO), t: 'fin' }]
  }
  if (pForme === 'lame') {
    return [{ d: chemin(['M', [0, 0], 'C', [pL * 0.3, -W1 * 1.6], [pL * 0.7, -W1 * 1.8], [pL, -W * 3], 'C', [pL * 0.68, -W2 * 0.4], [pL * 0.3, W2 * 0.9], [0, 0], 'Z'], pA, pO), t: 'lavis' }]
  }
  const lPointe = pForme === 'lance' ? 0.78 : 0.72
  return [
    { d: chemin(['M', [0, 0], 'C', [pL * 0.28, -W1], [pL * lPointe, -W1 * 0.86], [pL, 0], 'C', [pL * 0.7, W2 * 0.82], [pL * 0.3, W2], [0, 0], 'Z'], pA, pO), t: 'lavis' },
    ...(pForme === 'foliole' ? [] : [{ d: chemin(['M', [pL * 0.06, 0], 'Q', [pL * 0.5, -W * 0.14], [pL * 0.82, -W * 0.04]], pA, pO), t: 'fin' as const }]),
  ]
}

/** Feuilles réparties le long d'une courbe (moteur commun aux branches). */
function feuillage(pC: Courbe, pO: OptionsBranche, pR: {
  forme: FormeFeuille; n: number; L: number; ouv: number; opposees?: boolean; debut?: number; fin?: number; decroit?: number; bourgeon?: boolean
}): Trace[] {
  const lAlea = hasardFP(pO.graine)
  const lN = Math.max(2, Math.round(pR.n * pO.densite))
  const lT: Trace[] = []
  const lDebut = pR.debut ?? 0.1; const lFin = pR.fin ?? 0.94
  for (let i = 0; i < lN; i++) {
    const t = lDebut + ((lFin - lDebut) * i) / Math.max(1, lN - 1)
    const lEch = (1 - (pR.decroit ?? 0.5) * Math.pow(t, 1.5)) * pO.echelle
    const lP = bez(pC, t); const lA = angleBez(pC, t)
    const lCotes: (1 | -1)[] = pR.opposees ? [1, -1] : [i % 2 ? 1 : -1]
    for (const s of lCotes) {
      const lAng = lA + s * ((pR.ouv + (lAlea() - 0.5) * 14) * Math.PI) / 180
      lT.push(...feuille(pR.forme, lP, lAng, pR.L * lEch * (0.88 + lAlea() * 0.24), (lAlea() - 0.5) * 0.3))
    }
  }
  if (pR.bourgeon ?? true) lT.push(...feuille(pR.forme, pC[3], angleBez(pC, 1), pR.L * 0.55 * pO.echelle, 0.05))
  return lT
}

// ─── Branches ───────────────────────────────────────────────────────────────
function olivier(pC: Courbe, pO: OptionsBranche): Trace[] {
  const lT: Trace[] = [{ d: courbeD(pC) }, ...feuillage(pC, pO, { forme: 'amande', n: 11, L: 8.5, ouv: 34 })]
  const lAlea = hasardFP(pO.graine + 5)
  for (const t of [0.38, 0.66]) {           // deux olives sous la tige
    const lP = bez(pC, t); const lA = angleBez(pC, t) + Math.PI / 2 * (lAlea() > 0.5 ? 1 : -1)
    const lQ = tourner([2.4 * pO.echelle, 0], lA, lP)
    lT.push({ d: `M${pt(lP)}L${pt(lQ)}`, t: 'fin' }, { d: ellipse(tourner([4.1 * pO.echelle, 0], lA, lP), 1.7 * pO.echelle, 1.15 * pO.echelle, lA), t: 'fruit' })
  }
  return lT
}
const eucalyptus = (pC: Courbe, pO: OptionsBranche): Trace[] => [{ d: courbeD(pC) }, ...feuillage(pC, pO, { forme: 'rond', n: 7, L: 6.4, ouv: 48, opposees: true, decroit: 0.55 })]
function laurier(pC: Courbe, pO: OptionsBranche): Trace[] {
  const lT: Trace[] = [{ d: courbeD(pC) }, ...feuillage(pC, pO, { forme: 'lance', n: 8, L: 9.5, ouv: 30, opposees: true })]
  for (const t of [0.3, 0.55, 0.78]) { const lP = bez(pC, t); lT.push({ d: cercle(tourner([0, 1.6 * pO.echelle], angleBez(pC, t), lP), 0.9 * pO.echelle), t: 'plein' }) }
  return lT
}
const fougere = (pC: Courbe, pO: OptionsBranche): Trace[] => [{ d: courbeD(pC) }, ...feuillage(pC, pO, { forme: 'foliole', n: 20, L: 6, ouv: 68, decroit: 0.8, debut: 0.06, fin: 0.97 })]
function lavande(pC: Courbe, pO: OptionsBranche): Trace[] {
  const lT: Trace[] = [{ d: courbeD(pC) }]
  const lAlea = hasardFP(pO.graine)
  const lN = Math.round(13 * pO.densite)
  for (let i = 0; i < lN; i++) {             // épi : boutons par paires, de plus en plus petits
    const t = 0.5 + (0.5 * i) / lN; const lP = bez(pC, t); const lA = angleBez(pC, t)
    const lE = (1 - 0.45 * ((t - 0.5) / 0.5)) * pO.echelle
    for (const s of [1, -1]) {
      const lAng = lA + s * (0.55 + lAlea() * 0.2)
      lT.push({ d: ellipse(tourner([1.7 * lE, 0], lAng, lP), 1.6 * lE, 0.85 * lE, lAng), t: 'lavis' })
    }
  }
  lT.push({ d: ellipse(pC[3], 1.1 * pO.echelle, 0.6 * pO.echelle, angleBez(pC, 1)), t: 'lavis' })
  for (const [t, s] of [[0.12, 1], [0.2, -1]] as const) {    // deux feuilles étroites en bas
    lT.push(...feuille('lame', bez(pC, t), angleBez(pC, t) + s * 0.35, 12 * pO.echelle, 0))
  }
  return lT
}
function ble(pC: Courbe, pO: OptionsBranche): Trace[] {
  const lT: Trace[] = [{ d: courbeD(pC) }]
  const lN = Math.round(9 * pO.densite)
  for (let i = 0; i < lN; i++) {
    const t = 0.52 + (0.46 * i) / lN; const lP = bez(pC, t); const lA = angleBez(pC, t)
    for (const s of [1, -1]) {
      const lAng = lA + s * 0.42
      const lL = 3.6 * pO.echelle
      lT.push({ d: chemin(['M', [0, 0], 'C', [lL * 0.3, -lL * 0.42], [lL * 0.8, -lL * 0.38], [lL, 0], 'C', [lL * 0.8, lL * 0.36], [lL * 0.3, lL * 0.4], [0, 0], 'Z'], lAng, lP), t: 'lavis' })
      lT.push({ d: chemin(['M', [lL, 0], 'L', [lL * 2.9, -lL * 0.18 * s]], lAng, lP), t: 'fin' })   // barbe
    }
  }
  lT.push(...feuille('lame', bez(pC, 0.25), angleBez(pC, 0.25) - 0.3, 14 * pO.echelle, 0))
  return lT
}
function pampas(pC: Courbe, pO: OptionsBranche): Trace[] {
  const lT: Trace[] = [{ d: courbeD(pC) }]
  const lAlea = hasardFP(pO.graine)
  const lN = Math.round(74 * pO.densite)
  for (let i = 0; i < lN; i++) {             // plumet : brins fins, plus longs au milieu
    const t = 0.32 + (0.68 * i) / lN; const lP = bez(pC, t); const lA = angleBez(pC, t)
    const lProfil = Math.sin(((t - 0.32) / 0.68) * Math.PI) * 0.85 + 0.15
    const s = i % 2 ? 1 : -1
    const lAng = lA + s * (0.32 + lAlea() * 0.38)
    const lL = (5 + lAlea() * 5.5) * lProfil * pO.echelle
    const lFin = tourner([lL, 0], lAng, lP); const lMil = tourner([lL * 0.55, -s * lL * 0.12], lAng, lP)
    lT.push({ d: `M${pt(lP)}Q${pt(lMil)} ${pt(lFin)}`, t: 'fin' })
  }
  lT.push(...feuille('lame', bez(pC, 0.12), angleBez(pC, 0.12) + 0.32, 13 * pO.echelle, 0))
  return lT
}
function gypsophile(pC: Courbe, pO: OptionsBranche): Trace[] {
  const lT: Trace[] = [{ d: courbeD(pC) }]
  const lAlea = hasardFP(pO.graine)
  const lN = Math.round(6 * pO.densite)
  const grappe = (pP: P, pE: number) => {
    for (let k = 0; k < 4; k++) {
      const lQ = tourner([1.6 * pE, 0], lAlea() * Math.PI * 2, pP)
      lT.push({ d: `M${pt(pP)}L${pt(lQ)}`, t: 'fin' }, { d: cercle(lQ, (0.55 + lAlea() * 0.3) * pE), t: 'lavis' })
    }
  }
  for (let i = 0; i < lN; i++) {
    const t = 0.25 + (0.7 * i) / lN; const lP = bez(pC, t); const s = i % 2 ? 1 : -1
    const lAng = angleBez(pC, t) + s * 0.7
    const lF = tourner([6 * pO.echelle, 0], lAng, lP)
    lT.push({ d: `M${pt(lP)}Q${pt(tourner([3 * pO.echelle, s * 1.2], lAng, lP))} ${pt(lF)}`, t: 'fin' })
    grappe(lF, pO.echelle)
  }
  grappe(pC[3], pO.echelle)
  return lT
}
function mirabellier(pC: Courbe, pO: OptionsBranche): Trace[] {
  const lT: Trace[] = [{ d: courbeD(pC) }, ...feuillage(pC, pO, { forme: 'amande', n: 9, L: 8.5, ouv: 38 })]
  lT[0] = { d: courbeD(pC) }
  for (const [t, dx] of [[0.42, -0.4], [0.47, 0.5], [0.72, 0.1]] as const) {   // mirabelles : petites prunes rondes
    const lP = bez(pC, t); const lA = angleBez(pC, t) + Math.PI / 2 + dx
    const lQ = tourner([3.4 * pO.echelle, 0], lA, lP); const lC = tourner([5.6 * pO.echelle, 0], lA, lP)
    lT.unshift({ d: `M${pt(lP)}Q${pt(tourner([1.8 * pO.echelle, 0.6], lA, lP))} ${pt(lQ)}`, t: 'fin' }, { d: cercle(lC, 2.3 * pO.echelle), t: 'fruit' },
      { d: `M${pt(tourner([-1.2, -1.3].map((v) => v * pO.echelle) as P, 0, lC))}a${r2(1.6 * pO.echelle)} ${r2(1.6 * pO.echelle)} 0 0 1 ${r2(1.5 * pO.echelle)} -0.5`, t: 'fin' })
  }
  return lT
}
function citronnier(pC: Courbe, pO: OptionsBranche): Trace[] {
  const lT: Trace[] = [{ d: courbeD(pC) }, ...feuillage(pC, pO, { forme: 'lance', n: 9, L: 7.6, ouv: 40 })]
  for (const [t, dx] of [[0.38, 0.2], [0.62, -0.25]] as const) {
    const lP = bez(pC, t); const lA = angleBez(pC, t) + Math.PI / 2 + dx; const e = pO.echelle
    const lC = tourner([7.2 * e, 0], lA, lP)
    lT.unshift({ d: `M${pt(lP)}L${pt(tourner([2.6 * e, 0], lA, lP))}`, t: 'fin' },
      { d: chemin(['M', [-5.4 * e, 0], 'C', [-4.6 * e, -3.6 * e], [3.8 * e, -4 * e], [5 * e, -0.6 * e], 'L', [6.1 * e, 0], 'L', [5 * e, 0.6 * e], 'C', [3.8 * e, 4 * e], [-4.6 * e, 3.6 * e], [-5.4 * e, 0], 'Z'], lA, lC), t: 'fruit' },
      { d: chemin(['M', [-2.6 * e, -1.9 * e], 'Q', [0, -2.6 * e], [2.4 * e, -1.8 * e]], lA, lC), t: 'fin' })
  }
  return lT
}

// ─── Objets ─────────────────────────────────────────────────────────────────
/** Pétale en éventail à bord ondulé : base en pO, direction pA, rayon pR, ouverture pOuv (rad). */
function petale(pO: P, pA: number, pR: number, pOuv: number, pOndes = 3, pAlea = 0.08, pGraine = 1): string {
  const lAlea = hasardFP(pGraine)
  const lPts: P[] = []
  const lN = pOndes * 4
  for (let i = 0; i <= lN; i++) {
    const a = -pOuv / 2 + (pOuv * i) / lN
    const lOnde = i % 4 === 2 ? 1.04 : i % 4 === 0 ? 0.97 : 1
    lPts.push([pR * lOnde * (1 + (lAlea() - 0.5) * pAlea) * Math.cos(a), pR * lOnde * Math.sin(a)])
  }
  let lD = `M${pt(pO)}C${pt(tourner([pR * 0.35, -pR * 0.42], pA, pO))} ${pt(tourner([lPts[0][0] * 0.8, lPts[0][1] * 0.95], pA, pO))} ${pt(tourner(lPts[0], pA, pO))}`
  for (let i = 1; i < lPts.length; i++) {
    const lM: P = [(lPts[i - 1][0] + lPts[i][0]) / 2 * 1.02, (lPts[i - 1][1] + lPts[i][1]) / 2 * 1.02]
    lD += `Q${pt(tourner(lM, pA, pO))} ${pt(tourner(lPts[i], pA, pO))}`
  }
  const lDer = lPts[lPts.length - 1]
  lD += `C${pt(tourner([lDer[0] * 0.8, lDer[1] * 0.95], pA, pO))} ${pt(tourner([pR * 0.35, pR * 0.42], pA, pO))} ${pt(pO)}Z`
  return lD
}
const brinObjet = (pC: Courbe, pG: number, pE = 1) => [{ d: courbeD(pC) } as Trace, ...feuillage(pC, { echelle: pE, densite: 1, graine: pG }, { forme: 'amande', n: 5, L: 7, ouv: 40 })]
const deg = (pD: number) => (pD * Math.PI) / 180

function marguerite(pC: P, pR: number, pG: number): Trace[] {
  const lT: Trace[] = []
  const lAlea = hasardFP(pG)
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + lAlea() * 0.1; const L = pR * (0.9 + lAlea() * 0.18); const w = pR * 0.2
    lT.push({ d: chemin(['M', [pR * 0.25, -w * 0.4], 'C', [L * 0.55, -w], [L, -w * 0.7], [L, 0], 'C', [L, w * 0.7], [L * 0.55, w], [pR * 0.25, w * 0.4]], a, pC) })
  }
  lT.push({ d: cercle(pC, pR * 0.27), t: 'lavis' })
  for (let i = 0; i < 6; i++) lT.push({ d: cercle(tourner([pR * 0.12, 0], (i / 6) * 6.28, pC), pR * 0.035), t: 'plein' })
  return lT
}
function coquelicot(pC: P, pR: number, pG: number): Trace[] {
  const lT: Trace[] = []
  for (const [a, r, o] of [[-62, 0.92, 1.25], [62, 0.9, 1.25], [-24, 1.05, 1.2], [24, 1, 1.15]] as const) {
    lT.push({ d: petale(pC, deg(a - 90), pR * r, o, 3, 0.1, pG + a), t: 'lavis' })
  }
  lT.push({ d: petale(pC, deg(-90), pR * 0.62, 1.4, 2, 0.06, pG + 9), t: 'lavis' })
  lT.push({ d: cercle([pC[0], pC[1] - pR * 0.32], pR * 0.16), t: 'plein' })
  for (let i = 0; i < 7; i++) lT.push({ d: chemin(['M', [0, 0], 'L', [pR * 0.26, 0]], deg(-90 + (i - 3) * 22), [pC[0], pC[1] - pR * 0.32]), t: 'fin' })
  return lT
}
function rose(pC: P, pR: number, pG: number): Trace[] {
  const lT: Trace[] = []
  const lAlea = hasardFP(pG)
  for (let k = 0; k < 7; k++) {          // pétales extérieurs, en coupes qui se chevauchent
    const a = deg(k * 51 + lAlea() * 10)
    lT.push({ d: chemin(['M', [pR * 0.35, -pR * 0.55], 'C', [pR * 1.15, -pR * 0.6], [pR * 1.2, pR * 0.55], [pR * 0.35, pR * 0.6]], a, pC), t: 'lavis' })
  }
  let lD = `M${pt(pC)}`          // cœur en spirale
  for (let i = 1; i <= 34; i++) { const a = i * 0.42; const r = pR * 0.05 + pR * 0.016 * i; lD += `L${pt(tourner([r, 0], a, pC))}` }
  lT.push({ d: lD })
  lT.push({ d: cercle(pC, pR * 0.62), t: 'lavisSeul' })
  return lT
}
function pivoine(pC: P, pR: number, pG: number): Trace[] {
  // Vue de trois quarts : pétales en coupe, irréguliers, aplatis ; cœur froissé.
  const lT: Trace[] = []; const lAlea = hasardFP(pG)
  const aplatir = (pD: string) => pD.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_m, x, y) => `${x} ${r2(pC[1] + (Number(y) - pC[1]) * 0.78)}`)
  const lExt = [-160, -118, -72, -30, 12, 58, 104, 150]
  for (const a of lExt) lT.push({ d: aplatir(petale(pC, deg(a + (lAlea() - 0.5) * 16), pR * (0.86 + lAlea() * 0.2), 0.9 + lAlea() * 0.3, 3, 0.16, pG + a)), t: 'lavis' })
  for (const a of [-140, -80, -20, 40, 100]) lT.push({ d: aplatir(petale([pC[0], pC[1] - pR * 0.08], deg(a + (lAlea() - 0.5) * 20), pR * (0.56 + lAlea() * 0.12), 1.15, 3, 0.18, pG + 50 + a)), t: 'lavis' })
  for (const a of [-110, -50, 10, 70]) lT.push({ d: aplatir(petale([pC[0], pC[1] - pR * 0.14], deg(a), pR * 0.3, 1.5, 2, 0.2, pG + 90 + a)), t: 'lavis' })
  for (let k = 0; k < 5; k++) lT.push({ d: aplatir(chemin(['M', [pR * 0.05, 0], 'Q', [pR * 0.14, pR * 0.07], [pR * 0.2, -pR * 0.02]], deg(k * 72 + lAlea() * 20), [pC[0], pC[1] - pR * 0.12])), t: 'fin' })
  return lT
}
function feuilleObjet(pO: P, pA: number, pL: number, pForme: FormeFeuille = 'amande') { return feuille(pForme, pO, pA, pL, 0.08) }

/** Brin d'herbes : lames courbes partant d'un même point, quelques épillets. */
function touffe(pO: P, pH: number, pG: number, pN = 9): Trace[] {
  const lAlea = hasardFP(pG); const lT: Trace[] = []
  for (let i = 0; i < pN; i++) {
    const a = deg(-90 + (i - (pN - 1) / 2) * 11 + (lAlea() - 0.5) * 8); const h = pH * (0.55 + lAlea() * 0.5)
    const lF = tourner([h, 0], a, pO); const lM = tourner([h * 0.55, (lAlea() - 0.5) * h * 0.35], a, pO)
    lT.push({ d: `M${pt(pO)}Q${pt(lM)} ${pt(lF)}`, t: i % 3 ? 'fin' : undefined })
    if (i % 4 === 1) for (let k = 0; k < 3; k++) lT.push({ d: ellipse(tourner([h * (0.7 + k * 0.1), 1.2], a, pO), 1.1, 0.45, a + 0.5), t: 'lavis' })
  }
  return lT
}
/** Spirale (volute) de rayon pR, pTours tours, partant de pO vers l'intérieur. */
function volute(pO: P, pR: number, pA: number, pSens: 1 | -1, pTours = 1.4): string {
  let lD = ''
  const lN = 40
  for (let i = 0; i <= lN; i++) {
    const t = i / lN; const a = pA + pSens * t * pTours * Math.PI * 2; const r = pR * (1 - t * 0.82)
    const lP: P = [pO[0] + r * Math.cos(a), pO[1] + r * Math.sin(a)]
    lD += `${i ? 'L' : 'M'}${pt(lP)}`
  }
  return lD
}

const mObjets: Record<string, () => { vue: [number, number, number, number]; traces: Trace[] }> = {
  brin: () => ({ vue: [0, 0, 40, 80], traces: [{ d: 'M20 78C23 58 17 32 20 6' }, ...feuillage([[20, 78], [23, 58], [17, 32], [20, 6]], { echelle: 1, densite: 1, graine: 2 }, { forme: 'amande', n: 6, L: 10, ouv: 44, opposees: true })] }),
  fleuron: () => ({ vue: [0, 0, 200, 24], traces: [{ d: 'M100 7.5 104.5 12 100 16.5 95.5 12Z' }, { d: 'M84 12H34c-5 0-8.5-3.4-6-6 2-2 5.2-.4 4.4 2' }, { d: 'M116 12h50c5 0 8.5-3.4 6-6-2-2-5.2-.4-4.4 2' }, { d: cercle([88, 12], 0.9), t: 'plein' }, { d: cercle([112, 12], 0.9), t: 'plein' }] }),
  citron: () => ({ vue: [0, 0, 60, 60], traces: [
    { d: 'M14 10C22 12 28 16 32 22' }, ...feuilleObjet([22, 14], deg(-40), 18, 'lance'), ...feuilleObjet([27, 18], deg(30), 15, 'lance'),
    { d: chemin(['M', [-14, 0], 'C', [-12, -10], [10, -11], [13, -1.5], 'L', [16, 0], 'L', [13, 1.5], 'C', [10, 11], [-12, 10], [-14, 0], 'Z'], deg(60), [36, 38]), t: 'fruit' },
    { d: chemin(['M', [-7, -5], 'Q', [0, -7], [6, -5]], deg(60), [36, 38]), t: 'fin' }] }),
  mirabelles: () => ({ vue: [0, 0, 60, 60], traces: [
    { d: 'M6 12C18 10 30 14 40 22' }, ...feuilleObjet([16, 11], deg(-35), 16), ...feuilleObjet([30, 16], deg(-10), 14), ...feuilleObjet([36, 20], deg(60), 13),
    { d: 'M24 13Q24 22 22 30' }, { d: 'M27 14Q31 24 34 30' }, { d: 'M25 14Q26 30 28 40', t: 'fin' },
    { d: cercle([21, 35], 6), t: 'fruit' }, { d: cercle([35, 35], 5.6), t: 'fruit' }, { d: cercle([28, 45], 6), t: 'fruit' },
    { d: 'M17 32a4 4 0 0 1 3-2.4', t: 'fin' }, { d: 'M31.5 32a4 4 0 0 1 3-2.2', t: 'fin' }, { d: 'M24.5 42a4 4 0 0 1 3-2.4', t: 'fin' }] }),
  coquelicot: () => ({ vue: [0, 0, 70, 100], traces: [
    { d: 'M36 98C34 80 38 66 35 44' }, { d: 'M35 72C42 64 47 58 48 46', t: 'fin' },
    { d: ellipse([49, 41], 3.2, 5.2, deg(20)), t: 'lavis' }, { d: 'M47 37l-1.4-1.6M50 36l.6-1.8M52 39l1.6-.8', t: 'fin' },
    ...feuilleObjet([35, 86], deg(-150), 16, 'lance'), ...feuilleObjet([36, 78], deg(-25), 13, 'lance'),
    ...coquelicot([35, 44], 22, 3)] }),
  marguerite: () => ({ vue: [0, 0, 60, 100], traces: [{ d: 'M30 98C29 80 33 60 30 34' }, ...feuilleObjet([30, 80], deg(-140), 13, 'lance'), ...feuilleObjet([31, 70], deg(-35), 11, 'lance'), ...marguerite([30, 30], 17, 4)] }),
  rose: () => ({ vue: [0, 0, 70, 100], traces: [
    { d: 'M34 98C33 80 36 64 34 46' }, { d: 'M34 80l-2-1.6M35 68l2-1.4', t: 'fin' }, { d: 'M34 72C42 66 48 62 52 52', t: 'fin' },
    { d: chemin(['M', [0, 0], 'C', [3, -5], [8, -5], [9, 1], 'C', [8, 6], [2, 6], [0, 0], 'Z'], deg(-70), [52, 52]), t: 'lavis' },
    ...feuilleObjet([34, 86], deg(-155), 14, 'lance'), ...feuilleObjet([34, 76], deg(-30), 12, 'lance'), ...rose([34, 32], 17, 5)] }),
  pivoine: () => ({ vue: [0, 0, 80, 90], traces: [
    { d: 'M40 88C40 76 41 66 40 56' }, ...feuilleObjet([40, 74], deg(-160), 20, 'lance'), ...feuilleObjet([40, 70], deg(-20), 20, 'lance'), ...feuilleObjet([40, 80], deg(-110), 14, 'lance'),
    ...pivoine([40, 36], 24, 7)] }),
  herbes: () => ({ vue: [0, 0, 60, 60], traces: touffe([30, 58], 46, 3, 11) }),
  prairie: () => {
    const lT: Trace[] = []
    lT.push(...touffe([22, 78], 34, 1, 8), ...touffe([118, 78], 30, 6, 7), ...touffe([232, 78], 34, 11, 9), ...touffe([290, 78], 22, 13, 6))
    lT.push({ d: 'M70 80C69 64 72 52 70 36' }, ...coquelicot([70, 36], 13, 8))
    lT.push({ d: 'M178 80C179 60 175 44 178 26' }, ...coquelicot([178, 26], 15, 2))
    lT.push({ d: 'M44 80C45 66 41 56 44 44' }, ...marguerite([44, 42], 9, 3), { d: 'M148 80C147 68 150 56 148 48' }, ...marguerite([148, 46], 8, 5), { d: 'M262 80C263 66 259 58 262 48' }, ...marguerite([262, 46], 9, 9))
    lT.push(...ble([[96, 80], [97, 64], [94, 46], [98, 22]], { echelle: 0.9, densite: 0.8, graine: 2 }), ...ble([[206, 80], [205, 62], [209, 44], [205, 24]], { echelle: 0.85, densite: 0.8, graine: 4 }))
    lT.push(...gypsophile([[124, 80], [124, 66], [128, 54], [126, 44]], { echelle: 0.8, densite: 0.6, graine: 7 }))
    lT.push({ d: 'M6 80H296', t: 'fin' })
    return { vue: [0, 14, 302, 68], traces: lT }
  },
  coquillage: () => {
    const lT: Trace[] = []; const O: P = [50, 78]; const R = 44
    let lBord = ''
    for (let i = 0; i <= 12; i++) {
      const a = deg(-165 + (150 * i) / 12); const lP = tourner([R, 0], a, O)
      if (i < 12) lT.push({ d: `M${pt(tourner([6, 0], a + deg(6), O))}L${pt(lP)}`, t: i % 2 ? 'fin' : undefined })
      if (i) { const lPrec = tourner([R, 0], deg(-165 + (150 * (i - 1)) / 12), O); const lMil = tourner([R + 3.4, 0], a - deg(6.25), O); lBord += `${i === 1 ? `M${pt(lPrec)}` : ''}Q${pt(lMil)} ${pt(lP)}` }
    }
    lT.unshift({ d: `${lBord}L${pt(O)}Z`, t: 'lavis' })
    lT.push({ d: 'M40 78L30 86H70L60 78' }, { d: 'M34 82H66', t: 'fin' })
    return { vue: [0, 26, 100, 64], traces: lT }
  },
  anneaux: () => ({ vue: [0, 0, 100, 70], traces: [
    { d: cercle([38, 42], 20) }, { d: cercle([38, 42], 17.4), t: 'fin' }, { d: cercle([62, 42], 20) }, { d: cercle([62, 42], 17.4), t: 'fin' },
    { d: 'M62 14l-4.4 5 4.4 5 4.4-5z', t: 'lavis' }, { d: 'M57.6 19h8.8M62 14v10', t: 'fin' },
    { d: 'M62 8v-3M55 11l-2-2M69 11l2-2', t: 'fin' }] }),
  coeur: () => ({ vue: [6, 8, 88, 80], traces: [
    { d: 'M50 80C30 66 13 50 15 34C17 20 31 14 42 20C46 22 48.5 26 50 30.5C52 25 56 20.5 62 18.6C74 15 86 22 85 36C84 52 68 66 50 80' },
    { d: 'M51.5 77C33 64 18 49 18.5 35C19.5 23 31 18 41 23', t: 'fin' }, { d: 'M50 30.5C51 33 51 34 50.6 36', t: 'fin' },
    { d: 'M71 26C76 28 79 32 79 37', t: 'fin' }] }),
  etoiles: () => {
    const lT: Trace[] = []
    const etoile = (c: P, R: number) => `M${pt([c[0], c[1] - R])}Q${pt(c)} ${pt([c[0] + R, c[1]])}Q${pt(c)} ${pt([c[0], c[1] + R])}Q${pt(c)} ${pt([c[0] - R, c[1]])}Q${pt(c)} ${pt([c[0], c[1] - R])}Z`
    for (const [x, y, R] of [[50, 34, 15], [24, 52, 8], [78, 20, 7], [80, 56, 5], [18, 20, 4.5]] as const) lT.push({ d: etoile([x, y], R), t: 'lavis' })
    for (const [x, y] of [[36, 16], [66, 64], [92, 38], [8, 38], [40, 62]] as const) lT.push({ d: cercle([x, y], 0.9), t: 'plein' })
    return { vue: [0, 0, 100, 72], traces: lT }
  },
  eventail: () => {
    const lT: Trace[] = []; const O: P = [50, 58]
    for (const R of [44, 36, 20]) lT.push({ d: `M${pt([O[0] - R, O[1]])}A${R} ${R} 0 0 1 ${pt([O[0] + R, O[1]])}`, t: R === 36 ? 'fin' : undefined })
    for (let i = 0; i <= 12; i++) { const a = deg(-180 + i * 15); lT.push({ d: `M${pt(tourner([20, 0], a, O))}L${pt(tourner([i % 2 ? 36 : 44, 0], a, O))}`, t: i % 2 ? 'fin' : undefined }) }
    for (let i = 1; i < 12; i += 2) lT.push({ d: cercle(tourner([40, 0], deg(-180 + i * 15), O), 0.9), t: 'plein' })
    lT.push({ d: `M${O[0] - 10} ${O[1]}A10 10 0 0 1 ${O[0] + 10} ${O[1]}Z`, t: 'lavis' }, { d: 'M14 58H86M26 62H74M38 66H62' })
    return { vue: [0, 10, 100, 60], traces: lT }
  },
  rayons: () => {
    const lT: Trace[] = []; const O: P = [50, 60]
    for (let i = 0; i <= 24; i++) { const a = deg(-180 + i * 7.5); lT.push({ d: `M${pt(tourner([12, 0], a, O))}L${pt(tourner([i % 2 ? 30 : 46, 0], a, O))}`, t: i % 2 ? 'fin' : undefined }) }
    lT.push({ d: `M${O[0] - 9} ${O[1]}A9 9 0 0 1 ${O[0] + 9} ${O[1]}Z`, t: 'lavis' }, { d: 'M2 60H98' })
    return { vue: [0, 12, 100, 50], traces: lT }
  },
  arabesque: () => {
    const lT: Trace[] = [{ d: 'M100 6 105 12 100 18 95 12Z', t: 'lavis' }]
    for (const s of [1, -1] as const) {
      const x = (v: number) => 100 + s * v
      lT.push({ d: `M${x(8)} 12C${x(24)} 12 ${x(30)} 2 ${x(46)} 4C${x(62)} 6 ${x(64)} 20 ${x(80)} 20C${x(90)} 20 ${x(94)} 14 ${x(92)} 10` })
      lT.push({ d: volute([x(86), 12], 6, s === 1 ? deg(80) : deg(100), s === 1 ? -1 : 1, 1.2), t: 'fin' })
      lT.push({ d: `M${x(46)} 4C${x(40)} 10 ${x(42)} 18 ${x(50)} 18`, t: 'fin' }, ...feuille('amande', [x(30), 8], s === 1 ? deg(-150) : deg(-30), 8, 0))
      lT.push({ d: cercle([x(64), 10], 0.8), t: 'plein' })
    }
    return { vue: [2, 0, 196, 24], traces: lT }
  },
  cartouche: () => {
    const lT: Trace[] = [{ d: ellipse([50, 40], 30, 22) }, { d: ellipse([50, 40], 27, 19.4), t: 'fin' }]
    for (const s of [1, -1] as const) {
      lT.push({ d: volute([50 + s * 35, 28], 5, s === 1 ? deg(180) : deg(0), s === 1 ? 1 : -1, 1.1) }, { d: volute([50 + s * 35, 52], 5, s === 1 ? deg(180) : deg(0), s === 1 ? -1 : 1, 1.1) })
      lT.push({ d: `M${50 + s * 30} 40C${50 + s * 36} 36 ${50 + s * 36} 32 ${50 + s * 35} 28`, t: 'fin' }, { d: `M${50 + s * 30} 40C${50 + s * 36} 44 ${50 + s * 36} 48 ${50 + s * 35} 52`, t: 'fin' })
      lT.push({ d: `M50 18C${50 + s * 6} 12 ${50 + s * 14} 12 ${50 + s * 16} 16`, t: 'fin' }, { d: `M50 62C${50 + s * 6} 68 ${50 + s * 12} 68 ${50 + s * 14} 64`, t: 'fin' })
    }
    lT.push({ d: 'M44 16C44 8 56 8 56 16', t: 'lavis' }, { d: 'M50 16V8M47 15l-2-5M53 15l2-5', t: 'fin' }, { d: 'M48 64l2 4 2-4', t: 'fin' })
    return { vue: [8, 4, 84, 70], traces: lT }
  },
  colombe: () => ({ vue: [0, 0, 120, 80], traces: [
    { d: 'M30 46C38 38 52 36 62 40C70 43 76 42 80 37C83 33 88 33 90.5 36.5L96 38.6L90.6 40C88.5 43.6 84.5 45.6 80.5 46.4C72 51 60 55 48 54C40 53 34 50.5 30 46Z', t: 'lavis' },
    { d: 'M31 46L13 40L17 46L11 50.5L18 51.5L14 56L32 49.5' }, { d: 'M17 46L30 47M18 51.5L30 48.5', t: 'fin' },
    { d: 'M54 40C50 27 43 17 33 9C45 10 54 15 60 23C61 15 65 9 72 4C72 17 68 29 63 39Z', t: 'lavis' },
    { d: 'M41 15C48 21 53 28 56 37M48 12C53 19 57 27 59 36M60 23C62 29 62 33 61.5 38M66 12C66 21 64 30 62 38', t: 'fin' },
    { d: 'M44 48C50 50 56 50 62 47', t: 'fin' }, { d: cercle([87, 37], 0.9), t: 'plein' },
    { d: 'M94 39.4C100 42 104 46 110 48' }, ...feuilleObjet([99, 41.5], deg(-20), 7), ...feuilleObjet([103, 44], deg(70), 6.5), ...feuilleObjet([107, 46.6], deg(-10), 6)] }),
  lavis: () => {
    const lT: Trace[] = []; const lAlea = hasardFP(17)
    const tache = (c: P, rx: number, ry: number, g: number) => {
      const lA2 = hasardFP(g); let lD = ''; const N = 28
      const lPts: P[] = []
      for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; const k = 0.82 + lA2() * 0.32; lPts.push([c[0] + rx * k * Math.cos(a), c[1] + ry * k * Math.sin(a)]) }
      lD = `M${pt([(lPts[N - 1][0] + lPts[0][0]) / 2, (lPts[N - 1][1] + lPts[0][1]) / 2])}`
      for (let i = 0; i < N; i++) { const p = lPts[i]; const q = lPts[(i + 1) % N]; lD += `Q${pt(p)} ${pt([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])}` }
      return `${lD}Z`
    }
    lT.push({ d: tache([60, 34], 54, 20, 3), t: 'lavisSeul' }, { d: tache([118, 30], 46, 18, 8), t: 'lavisSeul' }, { d: tache([92, 38], 38, 14, 11), t: 'lavisSeul' })
    lT.push({ d: tache([150, 36], 30, 12, 21), t: 'lavisSeul' }, { d: tache([36, 38], 26, 11, 5), t: 'lavisSeul' })
    void lAlea
    return { vue: [0, 8, 190, 56], traces: lT }
  },
  bouquet: () => {
    const lT: Trace[] = []
    lT.push(...eucalyptus([[50, 92], [44, 70], [30, 50], [14, 30]], { echelle: 0.9, densite: 0.8, graine: 3 }))
    lT.push(...olivier([[50, 92], [56, 70], [70, 52], [86, 36]], { echelle: 0.85, densite: 0.8, graine: 5 }))
    lT.push(...lavande([[50, 92], [50, 66], [48, 40], [46, 12]], { echelle: 0.9, densite: 0.7, graine: 2 }))
    lT.push({ d: 'M50 92C52 72 60 56 58 36' }, ...marguerite([58, 34], 9, 6))
    lT.push({ d: 'M46 80C40 78 36 82 40 85C43 87 46 84 46 80C46 84 50 88 54 85C58 82 53 78 46 80', t: 'lavis' }, { d: 'M46 81C42 88 38 94 33 98M47 81C50 89 54 94 60 97', t: 'fin' })
    return { vue: [6, 6, 88, 94], traces: lT }
  },
}

// ─── Catalogue ──────────────────────────────────────────────────────────────
const objet = (id: string, nom: string, famille: Motif['famille']): Motif => ({ id, nom, famille, sorte: 'objet', objet: mObjets[id] })
const branche = (id: string, nom: string, famille: Motif['famille'], f: Motif['branche']): Motif => ({ id, nom, famille, sorte: 'branche', branche: f })

export const FP_MOTIFS: Motif[] = [
  branche('olivier', 'Olivier', 'Feuillages', olivier),
  branche('eucalyptus', 'Eucalyptus', 'Feuillages', eucalyptus),
  branche('laurier', 'Laurier', 'Feuillages', laurier),
  branche('fougere', 'Fougère', 'Feuillages', fougere),
  branche('pampas', 'Pampas', 'Feuillages', pampas),
  branche('ble', 'Blé', 'Feuillages', ble),
  branche('lavande', 'Lavande', 'Fleurs', lavande),
  branche('gypsophile', 'Gypsophile', 'Fleurs', gypsophile),
  branche('mirabellier', 'Mirabellier', 'Fruits', mirabellier),
  branche('citronnier', 'Citronnier', 'Fruits', citronnier),
  objet('brin', 'Brin', 'Feuillages'),
  objet('herbes', 'Herbes folles', 'Feuillages'),
  objet('bouquet', 'Bouquet noué', 'Fleurs'),
  objet('pivoine', 'Pivoine', 'Fleurs'),
  objet('rose', 'Rose', 'Fleurs'),
  objet('coquelicot', 'Coquelicot', 'Fleurs'),
  objet('marguerite', 'Marguerite', 'Fleurs'),
  objet('prairie', 'Fleurs des champs', 'Fleurs'),
  objet('citron', 'Citron', 'Fruits'),
  objet('mirabelles', 'Mirabelles', 'Fruits'),
  objet('coquillage', 'Coquillage', 'Symboles'),
  objet('anneaux', 'Alliances', 'Symboles'),
  objet('colombe', 'Colombe', 'Symboles'),
  objet('coeur', 'Cœur', 'Symboles'),
  objet('etoiles', 'Étoiles', 'Symboles'),
  objet('eventail', 'Éventail art déco', 'Ornements'),
  objet('rayons', 'Soleil art déco', 'Ornements'),
  objet('arabesque', 'Arabesque', 'Ornements'),
  objet('cartouche', 'Cartouche baroque', 'Ornements'),
  objet('fleuron', 'Fleuron', 'Ornements'),
  objet('lavis', 'Lavis d’aquarelle', 'Ornements'),
]
export const motifFP = (pId: string) => FP_MOTIFS.find((pM) => pM.id === pId)

const mCacheObjets = new Map<string, { vue: [number, number, number, number]; traces: Trace[] }>()
export function dessinObjet(pId: string) {
  if (!mCacheObjets.has(pId)) { const lM = motifFP(pId); if (lM?.objet) mCacheObjets.set(pId, lM.objet()) }
  return mCacheObjets.get(pId) ?? null
}

/** Vignette d'un motif (bibliothèque) : une branche simple ou l'objet, dans une boîte 100 × 60. */
export function vignetteMotif(pId: string): { vue: string; groupes: Groupe[] } {
  const lM = motifFP(pId)
  if (!lM) return { vue: '0 0 100 60', groupes: [] }
  if (lM.sorte === 'branche') return { vue: '0 0 100 60', groupes: [{ traces: lM.branche!([[8, 50], [30, 46], [62, 30], [92, 12]], { echelle: 1, densite: 0.9, graine: 3 }) }] }
  const lO = dessinObjet(pId)!
  return { vue: lO.vue.join(' '), groupes: [{ traces: lO.traces }] }
}

// ─── Placement sur la carte (unités : largeur 100, hauteur H) ───────────────
/**
 * Dessine une couche d'ornement à une position donnée. Les branches suivent des courbes calculées pour la position ;
 * les objets sont posés, tournés ou retournés. Retourne des groupes de tracés en coordonnées de carte.
 */
export function placerMotif(pId: string, pPlacement: string, pH: number, pTaille = 1, pDensite = 1, pGraine = 1): Groupe[] {
  const lM = motifFP(pId); if (!lM) return []
  const W = 100; const s = pTaille
  const o = (g: number, e = 1): OptionsBranche => ({ echelle: s * e, densite: pDensite, graine: pGraine * 31 + g })
  if (lM.sorte === 'branche') {
    const f = lM.branche!
    const lG: Groupe[] = []
    const add = (c: Courbe, g: number, e = 1) => lG.push({ traces: f(c, o(g, e)) })
    const y0 = 13 * Math.min(1.2, s)
    switch (pPlacement) {
      case 'haut':
        add([[50, y0 + 2], [42, y0 + 5], [24, y0 + 2], [50 - 38 * s, y0 - 6 * s]], 1)
        add([[50, y0 + 2], [58, y0 + 5], [76, y0 + 2], [50 + 38 * s, y0 - 6 * s]], 2)
        break
      case 'bas':
        add([[50, pH - y0 - 2], [42, pH - y0 - 5], [24, pH - y0 - 2], [50 - 38 * s, pH - y0 + 6 * s]], 3)
        add([[50, pH - y0 - 2], [58, pH - y0 - 5], [76, pH - y0 - 2], [50 + 38 * s, pH - y0 + 6 * s]], 4)
        break
      case 'coins': case 'coins4': {
        const L = 40 * s
        const coin = (x: number, y: number, sx: number, sy: number, g: number) => {
          add([[x + sx * 2, y + sy * 9], [x + sx * 12, y + sy * 3], [x + sx * L * 0.55, y + sy * 2], [x + sx * L, y + sy * 7]], g)
          add([[x + sx * 9, y + sy * 2], [x + sx * 3, y + sy * 12], [x + sx * 2, y + sy * L * 0.55], [x + sx * 7, y + sy * L]], g + 1)
        }
        coin(3, 3, 1, 1, 5); coin(W - 3, pH - 3, -1, -1, 7)
        if (pPlacement === 'coins4') { coin(W - 3, 3, -1, 1, 9); coin(3, pH - 3, 1, -1, 11) }
        break
      }
      case 'coinsHaut': case 'coinsBas': {
        const L = 34 * s; const y = pPlacement === 'coinsHaut' ? 3 : pH - 3; const sy = pPlacement === 'coinsHaut' ? 1 : -1
        for (const [x, sx, g] of [[3, 1, 19], [W - 3, -1, 21]] as const) {
          add([[x + sx * 2, y + sy * 8], [x + sx * 10, y + sy * 3], [x + sx * L * 0.55, y + sy * 2], [x + sx * L, y + sy * 6]], g)
          add([[x + sx * 8, y + sy * 2], [x + sx * 3, y + sy * 10], [x + sx * 2, y + sy * L * 0.5], [x + sx * 6, y + sy * L * 0.85]], g + 1)
        }
        break
      }
      case 'cotes': {
        const m = pH / 2; const h = Math.min(pH * 0.36, 48) * s
        add([[7, m + h], [3, m + h * 0.3], [5, m - h * 0.4], [11, m - h]], 13)
        add([[W - 7, m + h], [W - 3, m + h * 0.3], [W - 5, m - h * 0.4], [W - 11, m - h]], 14)
        break
      }
      case 'encadrement': {
        const i = 4.5
        add([[i, i + 4], [30, i - 1], [62, i + 1], [W - i - 6, i]], 15, 0.8)
        add([[W - i, pH - i - 4], [70, pH - i + 1], [38, pH - i - 1], [i + 6, pH - i]], 16, 0.8)
        add([[i, pH - i - 6], [i - 1, pH * 0.66], [i + 1, pH * 0.33], [i, i + 8]], 17, 0.8)
        add([[W - i, i + 6], [W - i + 1, pH * 0.33], [W - i - 1, pH * 0.66], [W - i, pH - i - 8]], 18, 0.8)
        break
      }
    }
    return lG
  }
  // Objets : mis à l'échelle par leur plus grande dimension (un brin vertical ne devient pas immense).
  const lO = dessinObjet(pId)!; const [vx, vy, vw, vh] = lO.vue
  const lLargMax = (lM.id === 'prairie' ? 90 : lM.id === 'lavis' ? 80 : lM.id === 'arabesque' || lM.id === 'fleuron' ? 46 : 26) * s
  const lHautMax = (lM.id === 'prairie' ? 24 : lM.id === 'lavis' ? 26 : 19) * s
  const kBord = Math.min(lLargMax / vw, lHautMax / vh)
  const kCoin = Math.min((26 * s) / vw, (26 * s) / vh)
  const pose = (k: number, cx: number, cy: number, rot = 0, mx = 1, my = 1): Groupe => ({
    traces: lO.traces, echelle: k,
    transform: `translate(${r2(cx)} ${r2(cy)}) rotate(${rot}) scale(${r2(k * mx)} ${r2(k * my)}) translate(${r2(-(vx + vw / 2))} ${r2(-(vy + vh / 2))})`,
  })
  const plante = lM.famille !== 'Ornements' && lM.famille !== 'Symboles'
  const lH = vh * kBord
  const dC = Math.max(vw, vh) * kCoin * 0.42 + 3
  switch (pPlacement) {
    case 'haut': return [pose(kBord, 50, 4 + lH / 2)]
    case 'bas': return [pose(kBord, 50, pH - 4 - lH / 2, 0, 1, plante ? 1 : -1)]
    case 'coins': return plante ? [pose(kCoin, dC, dC, 135), pose(kCoin, W - dC, pH - dC, -45)] : [pose(kCoin, dC, dC, -45), pose(kCoin, W - dC, pH - dC, 135)]
    case 'coinsHaut': return plante ? [pose(kCoin, dC, dC, 135), pose(kCoin, W - dC, dC, -135)] : [pose(kCoin, dC, dC, -45), pose(kCoin, W - dC, dC, 45)]
    case 'coinsBas': return plante ? [pose(kCoin, dC, pH - dC, 45), pose(kCoin, W - dC, pH - dC, -45)] : [pose(kCoin, dC, pH - dC, -135), pose(kCoin, W - dC, pH - dC, 135)]
    case 'coins4': case 'encadrement':
      return plante
        ? [pose(kCoin, dC, dC, 135), pose(kCoin, W - dC, dC, -135), pose(kCoin, dC, pH - dC, 45), pose(kCoin, W - dC, pH - dC, -45)]
        : [pose(kCoin, dC, dC, -45), pose(kCoin, W - dC, dC, 45), pose(kCoin, dC, pH - dC, -135), pose(kCoin, W - dC, pH - dC, 135)]
    case 'cotes': {
      const k = Math.min((20 * s) / vw, (40 * s) / vh); const lw = vw * k
      return [pose(k, 3 + lw / 2, pH / 2), pose(k, W - 3 - lw / 2, pH / 2, 0, -1, 1)]
    }
  }
  return []
}

/** Couronne (monogramme) faite d'une branche de la bibliothèque, autour d'un cercle de rayon pR centré en pC. */
export function couronneMotif(pId: string, pC: P, pR: number, pEchelle = 1, pGraine = 3): Groupe[] {
  const lM = motifFP(pId)
  const f = lM?.sorte === 'branche' ? lM.branche! : olivier
  const arc = (a0: number, a1: number): Courbe => {
    const r0 = deg(a0); const r1 = deg(a1); const K = (4 / 3) * Math.tan((r1 - r0) / 4) * pR
    const p0: P = [pC[0] + pR * Math.cos(r0), pC[1] + pR * Math.sin(r0)]; const p3: P = [pC[0] + pR * Math.cos(r1), pC[1] + pR * Math.sin(r1)]
    return [p0, [p0[0] - K * Math.sin(r0), p0[1] + K * Math.cos(r0)], [p3[0] + K * Math.sin(r1), p3[1] - K * Math.cos(r1)], p3]
  }
  const miroir = (c: Courbe): Courbe => c.map(([x, y]) => [2 * pC[0] - x, y]) as Courbe
  const o = (g: number): OptionsBranche => ({ echelle: pEchelle, densite: 1.15, graine: pGraine + g })
  const lNoeud = `M${pC[0]} ${pC[1] + pR}c${-5 * pEchelle / 2} ${-6 * pEchelle / 2} ${-15 * pEchelle / 2} ${-9 * pEchelle / 2} ${-17 * pEchelle / 2} ${-4 * pEchelle / 2}s${8 * pEchelle / 2} ${7 * pEchelle / 2} ${17 * pEchelle / 2} ${4 * pEchelle / 2}c${9 * pEchelle / 2} ${3 * pEchelle / 2} ${19 * pEchelle / 2} ${1 * pEchelle / 2} ${17 * pEchelle / 2} ${-4 * pEchelle / 2}s${-12 * pEchelle / 2} ${-2 * pEchelle / 2} ${-17 * pEchelle / 2} ${4 * pEchelle / 2}`
  return [{ traces: f(arc(82, 228), o(1)) }, { traces: f(miroir(arc(82, 228)), o(2)) }, { traces: [{ d: lNoeud }] }]
}
