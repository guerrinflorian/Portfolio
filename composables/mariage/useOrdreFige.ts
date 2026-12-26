// Auteur : GUERRINF - Florian Guerrin
// Liste triée qui ne bouge pas toute seule : l'ordre se calcule à l'arrivée et quand on change le tri ou les filtres,
// jamais parce qu'on vient de mettre une note. Sinon la fiche saute ailleurs et on clique sur la mauvaise.
import type { WatchSource } from 'vue'

export function useOrdreFige<T>(pListe: () => T[], pId: (pX: T) => number, pComparer: (pA: T, pB: T) => number, pSignaux: WatchSource[] = []) {
  const lIds = ref<number[]>([])
  const ideal = () => [...pListe()].sort(pComparer).map(pId)
  function ranger() { lIds.value = ideal() }

  watch(pSignaux, ranger)
  // Fiche ajoutée ou retirée : on complète l'ordre en place, sans rebattre le reste.
  watch(() => pListe().map(pId).sort((pA, pB) => pA - pB).join(), () => {
    if (!lIds.value.length) return ranger()
    const lPresents = new Set(pListe().map(pId))
    const lGardes = lIds.value.filter((pI) => lPresents.has(pI))
    lIds.value = [...lGardes, ...ideal().filter((pI) => !lGardes.includes(pI))]
  }, { immediate: true })

  const liste = computed<T[]>(() => {
    const lParId = new Map(pListe().map((pX) => [pId(pX), pX]))
    return lIds.value.map((pI) => lParId.get(pI)).filter((pX): pX is NonNullable<typeof pX> => pX != null) as T[]
  })
  /** Vrai quand un nouveau classement attend : on propose de ranger, on ne l'impose pas. */
  const deranger = computed(() => liste.value.length > 1 && ideal().join() !== liste.value.map(pId).join())
  return { liste, deranger, ranger }
}
