// Auteur : GUERRINF - Florian Guerrin
// Studio du faire-part : historique (annuler / rétablir, Ctrl+Z / Ctrl+Maj+Z), versions enregistrées
// (parametres.fairePartVariantes) et sélection de l'élément libre en cours d'édition.
import { fairePartPourEnregistrement, fusionnerFairePart, type FairePart } from './useFairePart'

/** Élément libre sélectionné dans l'aperçu (partagé entre l'aperçu et l'onglet Éléments). */
export const useSelectionElement = () => useState<string | null>('fp-selection-element', () => null)

/** Historique des modifications du faire-part : un pas par geste (regroupés sur 450 ms). */
export function useFairePartHistorique(pFp: Ref<FairePart | null>) {
  const lPasse: string[] = []
  const lFutur: string[] = []
  const peutAnnuler = ref(false)
  const peutRetablir = ref(false)
  let mCourant = ''
  let mApplique = false
  let mMinuterie: ReturnType<typeof setTimeout> | null = null

  const maj = () => { peutAnnuler.value = lPasse.length > 0; peutRetablir.value = lFutur.length > 0 }
  function noter() {
    mMinuterie = null
    if (!pFp.value) return
    const lS = JSON.stringify(pFp.value)
    if (lS === mCourant) return
    if (mCourant) { lPasse.push(mCourant); if (lPasse.length > 80) lPasse.shift() }
    lFutur.length = 0
    mCourant = lS
    maj()
  }
  watch(pFp, (pV) => {
    if (!pV) return
    if (!mCourant) { mCourant = JSON.stringify(pV); return }
    if (mApplique) { mApplique = false; mCourant = JSON.stringify(pV); return }
    if (mMinuterie) clearTimeout(mMinuterie)
    mMinuterie = setTimeout(noter, 450)
  }, { deep: true })

  function appliquer(pS: string) { mApplique = true; pFp.value = JSON.parse(pS) }
  function annuler() {
    if (mMinuterie) { clearTimeout(mMinuterie); noter() }
    const lPrec = lPasse.pop(); if (!lPrec) return
    lFutur.push(mCourant); mCourant = lPrec; appliquer(lPrec); maj()
  }
  function retablir() {
    const lSuiv = lFutur.pop(); if (!lSuiv) return
    lPasse.push(mCourant); mCourant = lSuiv; appliquer(lSuiv); maj()
  }
  // Raccourcis : pas dans un champ de saisie (l'annulation native du texte y reste).
  function clavier(pE: KeyboardEvent) {
    if (!(pE.ctrlKey || pE.metaKey) || pE.key.toLowerCase() !== 'z' && pE.key.toLowerCase() !== 'y') return
    const lCible = pE.target as HTMLElement | null
    if (lCible && (lCible.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(lCible.tagName))) return
    pE.preventDefault()
    if (pE.key.toLowerCase() === 'y' || pE.shiftKey) retablir(); else annuler()
  }
  onMounted(() => window.addEventListener('keydown', clavier))
  onBeforeUnmount(() => { window.removeEventListener('keydown', clavier); if (mMinuterie) clearTimeout(mMinuterie) })
  return { annuler, retablir, peutAnnuler, peutRetablir }
}

// ─── Versions enregistrées ──────────────────────────────────────────────────
export interface VarianteFairePart { id: string; nom: string; creeLe: string; fairePart: Record<string, any> }

export function useFairePartVariantes() {
  const { parametres, enregistrer } = useParametresMariage()
  const { toast, erreur } = useToast()
  const lApi = useApiMariage()
  const liste = computed<VarianteFairePart[]>(() => (Array.isArray(parametres.value.fairePartVariantes) ? parametres.value.fairePartVariantes : []))

  async function sauver(pNom: string, pFp: FairePart) {
    const lV: VarianteFairePart = { id: `v${Date.now().toString(36)}`, nom: pNom.trim().slice(0, 60) || 'Sans nom', creeLe: new Date().toISOString(), fairePart: fairePartPourEnregistrement(pFp) }
    try { await enregistrer({ fairePartVariantes: [lV, ...liste.value].slice(0, 20) }); toast(`Version « ${lV.nom} » enregistrée`) } catch (pErr) { erreur(pErr) }
  }
  async function supprimer(pId: string) {
    try { await enregistrer({ fairePartVariantes: liste.value.filter((pV) => pV.id !== pId) }) } catch (pErr) { erreur(pErr) }
  }
  const lire = (pV: VarianteFairePart) => fusionnerFairePart(pV.fairePart, lApi.base)
  return { liste, sauver, supprimer, lire }
}
