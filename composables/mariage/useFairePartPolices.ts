// Auteur : GUERRINF - Florian Guerrin
// Polices du faire-part chargées à la demande : import dynamique du CSS @fontsource de chaque famille
// seulement quand une carte l'utilise. Cormorant Garamond, Jost et Pinyon Script sont déjà là.

type Chargeur = () => Promise<unknown>
const mChargeurs: Record<string, Chargeur[]> = {
  'Playfair Display': [() => import('@fontsource/playfair-display/400.css'), () => import('@fontsource/playfair-display/500.css'), () => import('@fontsource/playfair-display/400-italic.css')],
  'Bodoni Moda': [() => import('@fontsource/bodoni-moda/400.css'), () => import('@fontsource/bodoni-moda/500.css'), () => import('@fontsource/bodoni-moda/400-italic.css')],
  'Italiana': [() => import('@fontsource/italiana/400.css')],
  'Cinzel': [() => import('@fontsource/cinzel/400.css'), () => import('@fontsource/cinzel/500.css')],
  'Marcellus': [() => import('@fontsource/marcellus/400.css')],
  'EB Garamond': [() => import('@fontsource/eb-garamond/400.css'), () => import('@fontsource/eb-garamond/500.css'), () => import('@fontsource/eb-garamond/400-italic.css')],
  'Libre Caslon Text': [() => import('@fontsource/libre-caslon-text/400.css'), () => import('@fontsource/libre-caslon-text/400-italic.css')],
  'Fraunces': [() => import('@fontsource/fraunces/400.css'), () => import('@fontsource/fraunces/500.css'), () => import('@fontsource/fraunces/400-italic.css')],
  'Tenor Sans': [() => import('@fontsource/tenor-sans/400.css')],
  'Great Vibes': [() => import('@fontsource/great-vibes/400.css')],
  'Parisienne': [() => import('@fontsource/parisienne/400.css')],
  'Allura': [() => import('@fontsource/allura/400.css')],
  'Mrs Saint Delafield': [() => import('@fontsource/mrs-saint-delafield/400.css')],
  'La Belle Aurore': [() => import('@fontsource/la-belle-aurore/400.css')],
  'Pinyon Script': [() => import('@fontsource/pinyon-script/400.css')],
}
const mCharges = new Map<string, Promise<void>>()

/** Charge (une seule fois) les familles demandées ; résout quand le CSS est injecté. */
export function chargerPolices(pFamilles: Iterable<string>): Promise<void> {
  if (import.meta.server) return Promise.resolve()
  const lAttentes: Promise<void>[] = []
  for (const lF of new Set(pFamilles)) {
    const lC = mChargeurs[lF]
    if (!lC) continue
    if (!mCharges.has(lF)) mCharges.set(lF, Promise.all(lC.map((pX) => pX())).then(() => undefined).catch(() => undefined))
    lAttentes.push(mCharges.get(lF)!)
  }
  return Promise.all(lAttentes).then(() => undefined)
}

/** Attend que les polices réellement utilisées soient prêtes à dessiner (avant impression, capture…). */
export async function policesPretes(pFamilles: Iterable<string>): Promise<void> {
  if (import.meta.server) return
  await chargerPolices(pFamilles)
  await Promise.all([...new Set(pFamilles)].flatMap((pF) => [
    document.fonts.load(`400 24px "${pF}"`), document.fonts.load(`italic 400 24px "${pF}"`), document.fonts.load(`500 24px "${pF}"`),
  ].map((pP) => pP.catch(() => null))))
  await document.fonts.ready
}
