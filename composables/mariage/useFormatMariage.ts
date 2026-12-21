// Auteur : GUERRINF - Florian Guerrin
// Mise en forme : euros (centimes), dates en toutes lettres, temps relatif, initiales.

const mEuros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const mEurosPrecis = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 })

export function euros(pCentimes: number | null | undefined, pPrecis = false): string {
  if (pCentimes == null) return '—'
  return (pPrecis || pCentimes % 100 ? mEurosPrecis : mEuros).format(pCentimes / 100).replace(/ /g, ' ')
}

function versDate(pD: string): Date { return pD.length === 10 ? new Date(`${pD}T12:00:00`) : new Date(pD) }

/** « samedi 25 septembre 2027 » */
export function dateLongue(pD: string | null | undefined): string {
  if (!pD) return ''
  return versDate(pD).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
/** « 25 sept. 2027 » */
export function dateCourte(pD: string | null | undefined): string {
  if (!pD) return ''
  return versDate(pD).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}
/** « 25 sept. » (année omise si année en cours) */
export function dateBreve(pD: string | null | undefined): string {
  if (!pD) return ''
  const lD = versDate(pD)
  const lMemeAnnee = lD.getFullYear() === new Date().getFullYear()
  return lD.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', ...(lMemeAnnee ? {} : { year: 'numeric' }) })
}
/** « il y a 5 min », « hier », « le 3 mars » */
export function depuis(pIso: string | null | undefined): string {
  if (!pIso) return ''
  const lS = (Date.now() - new Date(pIso).getTime()) / 1000
  if (lS < 60) return "à l'instant"
  if (lS < 3600) return `il y a ${Math.floor(lS / 60)} min`
  if (lS < 86400) return `il y a ${Math.floor(lS / 3600)} h`
  if (lS < 172800) return 'hier'
  if (lS < 604800) return `il y a ${Math.floor(lS / 86400)} jours`
  return `le ${dateBreve(pIso)}`
}
export function initiales(pPrenom?: string, pNom?: string): string {
  return `${(pPrenom ?? '').trim().charAt(0)}${(pNom ?? '').trim().charAt(0)}`.toUpperCase()
}
/** Pluriel simple : pluriel(3, 'invité') → « 3 invités » */
export function pluriel(pN: number, pMot: string, pPluriel?: string): string {
  return `${pN} ${pN > 1 ? (pPluriel ?? `${pMot}s`) : pMot}`
}
/** Date du jour en YYYY-MM-DD (heure locale) */
export function aujourdhui(): string {
  const lD = new Date()
  return `${lD.getFullYear()}-${String(lD.getMonth() + 1).padStart(2, '0')}-${String(lD.getDate()).padStart(2, '0')}`
}
/** Comparaison insensible aux accents et à la casse (recherche). */
export function normaliser(pT: string): string {
  return pT.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}
