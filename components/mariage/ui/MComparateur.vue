<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Tableau de comparaison sans barre de défilement : on ne montre que les colonnes qui tiennent à l'écran,
// et les flèches (toujours visibles en haut) ou un glissement du doigt font passer aux suivantes.
// Slot par défaut : les <tbody>, avec `visibles` (ids des colonnes montrées).
type Colonne = { id: number; nom: string; detail?: string }
const props = withDefaults(defineProps<{ colonnes: Colonne[]; largeurMin?: number }>(), { largeurMin: 215 })
const emit = defineEmits<{ ouvrir: [pId: number] }>()

const lCadre = ref<HTMLElement | null>(null)
const lLargeur = ref(1000)
const lDebut = ref(0)
let lObs: ResizeObserver | null = null
onMounted(() => {
  lObs = new ResizeObserver(([pE]) => { lLargeur.value = pE.contentRect.width })
  if (lCadre.value) lObs.observe(lCadre.value)
})
onBeforeUnmount(() => lObs?.disconnect())
const lEtroit = computed(() => lLargeur.value < 620)
const lParEcran = computed(() => Math.min(props.colonnes.length, lEtroit.value ? 2 : Math.max(2, Math.floor((lLargeur.value - 160) / props.largeurMin))))
const lDernier = computed(() => Math.max(0, props.colonnes.length - lParEcran.value))
watch(lDernier, (pD) => { if (lDebut.value > pD) lDebut.value = pD })
const lMontrees = computed(() => props.colonnes.slice(lDebut.value, lDebut.value + lParEcran.value))
const visibles = computed(() => lMontrees.value.map((pC) => pC.id))
function avancer(pSens: number) { lDebut.value = Math.min(lDernier.value, Math.max(0, lDebut.value + pSens)) }

let lX = 0; let lY = 0
function toucher(pE: TouchEvent) { lX = pE.touches[0].clientX; lY = pE.touches[0].clientY }
function lacher(pE: TouchEvent) {
  const lDx = pE.changedTouches[0].clientX - lX
  if (Math.abs(lDx) > 60 && Math.abs(lDx) > 2 * Math.abs(pE.changedTouches[0].clientY - lY)) avancer(lDx < 0 ? 1 : -1)
}
</script>

<template>
  <div ref="lCadre" class="mcp feuillet" :class="{ 'mcp--etroit': lEtroit }" :style="{ '--n': lMontrees.length }" @touchstart.passive="toucher" @touchend.passive="lacher">
    <table>
      <thead>
        <tr>
          <th class="mcp__coin">
            <div v-if="lDernier > 0" class="mcp__fleches">
              <MBoutonIcone icone="chevronG" titre="Colonnes précédentes" :disabled="lDebut === 0" @click="avancer(-1)" />
              <span>{{ lDebut + 1 }} à {{ lDebut + lMontrees.length }} <br>sur {{ colonnes.length }}</span>
              <MBoutonIcone icone="chevronD" titre="Colonnes suivantes" :disabled="lDebut >= lDernier" @click="avancer(1)" />
            </div>
          </th>
          <th v-for="lC in lMontrees" :key="lC.id" scope="col">
            <button type="button" class="mcp__nom" @click="emit('ouvrir', lC.id)">{{ lC.nom }}</button>
            <span class="mcp__detail">{{ lC.detail }}</span>
          </th>
        </tr>
      </thead>
      <slot :visibles="visibles" />
    </table>
  </div>
</template>

<style scoped>
table { border-collapse: separate; border-spacing: 0; width: 100%; table-layout: fixed; }
.mcp :deep(th), .mcp :deep(td) { text-align: left; vertical-align: top; padding: 11px 14px; border-bottom: 1px solid var(--lin); font-weight: 400; overflow-wrap: anywhere; }
.mcp :deep(td) { font-size: 14.5px; font-variant-numeric: tabular-nums; }
.mcp :deep(tbody th) { border-right: 1px solid var(--lin); font-weight: 500; font-size: 14.5px; overflow-wrap: normal; }
.mcp :deep(small) { display: block; font-size: 12px; font-weight: 400; color: var(--terre); }
.mcp thead th { position: sticky; top: 0; z-index: 2; background: var(--papier-clair); border-bottom: 1px solid var(--lin-fonce); }
.mcp__coin { width: 160px; padding: 8px 6px !important; }
.mcp__fleches { display: flex; align-items: center; justify-content: space-between; gap: 2px; font-size: 12.5px; line-height: 1.25; text-align: center; color: var(--terre); }
.mcp__nom { display: block; background: none; border: 0; padding: 0; text-align: left; font-family: var(--f-titre); font-weight: 500; font-size: 19px; line-height: 1.15; color: var(--encre); }
.mcp__nom:hover { text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }
.mcp__detail { font-size: 12.5px; color: var(--terre); }
/* Écran étroit : l'intitulé passe au-dessus de sa ligne, deux colonnes côte à côte. */
.mcp--etroit table, .mcp--etroit thead, .mcp--etroit :deep(tbody) { display: block; }
.mcp--etroit :deep(tr) { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); }
.mcp--etroit :deep(tbody th) { grid-column: 1 / -1; border: 0; padding: 12px 10px 0; font-size: 13px; color: var(--sauge-fonce); }
.mcp--etroit :deep(td), .mcp--etroit :deep(th) { padding-left: 10px; padding-right: 8px; }
.mcp--etroit thead { position: sticky; top: calc(49px + env(safe-area-inset-top)); z-index: 3; }
.mcp--etroit thead th { position: static; }
.mcp--etroit .mcp__coin { grid-column: 1 / -1; width: auto; border: 0; }
.mcp--etroit .mcp__coin:empty { display: none; }
.mcp--etroit .mcp__fleches br { display: none; }
</style>
