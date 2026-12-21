// Auteur : GUERRINF - Florian Guerrin
// Glisser-déposer au pointeur (souris ET doigt) — le glisser-déposer HTML5 ne marche pas au toucher.
// Usage : const g = useGlisser({ surDepot }) ; @pointerdown="g.commencer($event, { inviteId: 3 }, libelle)"
// Les cibles portent data-cible="siege" data-table="2" data-place="4"  |  data-cible="table" data-table="2"  |  data-cible="liste".

export interface Cible { sorte: 'siege' | 'table' | 'liste'; tableId?: number; place?: number }
export interface Charge { inviteId: number }

export function useGlisser(pOptions: { surDepot: (pCharge: Charge, pCible: Cible) => void; seuil?: number }) {
  const lEnCours = ref<Charge | null>(null)
  const lSurvol = ref<string | null>(null)   // clé de la cible survolée (« siege:2:4 », « table:2 », « liste »)
  let lFantome: HTMLElement | null = null
  let lDepart = { x: 0, y: 0 }
  let lChargeAttente: Charge | null = null
  let lLibelle = ''

  function cibleSous(pX: number, pY: number): { cible: Cible; cle: string } | null {
    let lEl = document.elementFromPoint(pX, pY) as HTMLElement | null
    while (lEl && !lEl.dataset?.cible) lEl = lEl.parentElement
    if (!lEl) return null
    const lSorte = lEl.dataset.cible as Cible['sorte']
    const lTable = lEl.dataset.table ? Number(lEl.dataset.table) : undefined
    const lPlace = lEl.dataset.place ? Number(lEl.dataset.place) : undefined
    return { cible: { sorte: lSorte, tableId: lTable, place: lPlace }, cle: `${lSorte}:${lTable ?? ''}:${lPlace ?? ''}` }
  }

  function creerFantome(pX: number, pY: number) {
    lFantome = document.createElement('div')
    lFantome.className = 'carnet glisser-fantome'
    lFantome.textContent = lLibelle
    Object.assign(lFantome.style, {
      position: 'fixed', left: '0', top: '0', zIndex: '500', pointerEvents: 'none',
      padding: '6px 12px 6px 10px', background: '#33251b', color: '#faf6ee', fontSize: '13px',
      borderRadius: '2px', boxShadow: '0 18px 30px -16px rgba(51,37,27,.7)', whiteSpace: 'nowrap',
      fontFamily: "'Jost', system-ui, sans-serif", letterSpacing: '0.02em',
    })
    document.body.appendChild(lFantome)
    deplacerFantome(pX, pY)
  }
  function deplacerFantome(pX: number, pY: number) {
    if (lFantome) lFantome.style.transform = `translate(${pX + 14}px, ${pY - 30}px) rotate(-2deg)`
  }

  function surMouvement(pE: PointerEvent) {
    if (!lChargeAttente) return
    if (!lEnCours.value) {
      if (Math.hypot(pE.clientX - lDepart.x, pE.clientY - lDepart.y) < (pOptions.seuil ?? 6)) return
      lEnCours.value = lChargeAttente
      creerFantome(pE.clientX, pE.clientY)
      document.documentElement.classList.add('glisser-actif')
    }
    pE.preventDefault()
    deplacerFantome(pE.clientX, pE.clientY)
    lSurvol.value = cibleSous(pE.clientX, pE.clientY)?.cle ?? null
  }

  function surFin(pE: PointerEvent) {
    window.removeEventListener('pointermove', surMouvement)
    window.removeEventListener('pointerup', surFin)
    window.removeEventListener('pointercancel', surFin)
    if (lEnCours.value && pE.type === 'pointerup') {
      const lC = cibleSous(pE.clientX, pE.clientY)
      if (lC) pOptions.surDepot(lEnCours.value, lC.cible)
    }
    lFantome?.remove(); lFantome = null
    lEnCours.value = null; lChargeAttente = null; lSurvol.value = null
    document.documentElement.classList.remove('glisser-actif')
  }

  /** À appeler sur pointerdown d'un élément déplaçable. */
  function commencer(pE: PointerEvent, pCharge: Charge, pLibelle: string) {
    if (pE.button !== 0) return
    if (pE.pointerType === 'mouse') pE.preventDefault() // évite la sélection de texte pendant le glisser (le clic reste émis)
    lChargeAttente = pCharge
    lLibelle = pLibelle
    lDepart = { x: pE.clientX, y: pE.clientY }
    window.addEventListener('pointermove', surMouvement, { passive: false })
    window.addEventListener('pointerup', surFin)
    window.addEventListener('pointercancel', surFin)
  }

  onBeforeUnmount(() => { lFantome?.remove(); document.documentElement.classList.remove('glisser-actif') })
  return { enCours: lEnCours, survol: lSurvol, commencer }
}
