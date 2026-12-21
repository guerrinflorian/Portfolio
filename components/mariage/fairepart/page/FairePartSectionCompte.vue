<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Page invité · compte à rebours jusqu'à l'heure de la cérémonie (heure de Paris).
// Style « jours » (un grand nombre) ou « complet » (jours, heures, minutes, secondes qui défilent).
import { enRomains, type FairePart, type FairePartCompose, type MariagePourFairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; c: FairePartCompose; mariage: MariagePourFairePart }>()
const lS = computed(() => props.fp.page.compte)

/** Instant (ms) correspondant à une date + heure murale à Paris. */
function instantParis(pDate: string, pHeure: string): number {
  const [lA, lM, lJ] = pDate.split('-').map(Number)
  const [lH, lMi] = (/^\d{1,2}:\d{2}/.test(pHeure) ? pHeure : '15:00').split(':').map(Number)
  const lUtc = Date.UTC(lA, lM - 1, lJ, lH, lMi)
  const lP = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date(lUtc)).map((pX) => [pX.type, pX.value]))
  const lVuAParis = Date.UTC(+lP.year, +lP.month - 1, +lP.day, +lP.hour, +lP.minute)
  return lUtc - (lVuAParis - lUtc)
}

const lCible = computed(() => {
  const lD = props.mariage.date
  if (!lD || !/^\d{4}-\d{2}-\d{2}$/.test(lD)) return null
  const lHeure = props.mariage.heure || props.mariage.lieux.find((pL) => pL.id === 'ceremonie')?.heure || '15:00'
  return instantParis(lD, lHeure)
})
const lMaintenant = ref(Date.now())
let mMinuterie: ReturnType<typeof setInterval> | null = null
onMounted(() => { mMinuterie = setInterval(() => { lMaintenant.value = Date.now() }, lS.value.style === 'complet' ? 1000 : 60000) })
onBeforeUnmount(() => { if (mMinuterie) clearInterval(mMinuterie) })
watch(() => lS.value.style, (pS) => {
  if (mMinuterie) clearInterval(mMinuterie)
  mMinuterie = setInterval(() => { lMaintenant.value = Date.now() }, pS === 'complet' ? 1000 : 60000)
})

const lReste = computed(() => {
  if (lCible.value === null) return null
  const lMs = lCible.value - lMaintenant.value
  if (lMs <= 0) return { passe: lMs < -86400000, jour: lMs > -86400000, j: 0, h: 0, m: 0, s: 0 }
  const lS2 = Math.floor(lMs / 1000)
  return { passe: false, jour: false, j: Math.floor(lS2 / 86400), h: Math.floor((lS2 % 86400) / 3600), m: Math.floor((lS2 % 3600) / 60), s: lS2 % 60 }
})
const lDateRomaine = computed(() => {
  const lD = props.mariage.date
  if (!lD) return ''
  const [lA, lM, lJ] = lD.split('-').map(Number)
  return `${enRomains(lJ)} · ${enRomains(lM)} · ${enRomains(lA)}`
})
const deux = (pN: number) => String(pN).padStart(2, '0')
</script>

<template>
  <section class="fpp-section fpc">
    <p class="fpp-surtitre">{{ lS.titre }}</p>
    <template v-if="!lReste">
      <p class="fpc__attente">La date vous sera confirmée très bientôt.</p>
    </template>
    <template v-else-if="lReste.jour">
      <p class="fpc__grand fpc__grand--mot">C’est aujourd’hui</p>
    </template>
    <template v-else-if="lReste.passe">
      <p class="fpc__attente">Merci d’avoir partagé ce jour avec nous.</p>
    </template>
    <template v-else-if="lS.style === 'jours'">
      <p class="fpc__grand" aria-live="off">
        <span class="fpc__nombre">{{ lReste.j }}</span>
        <span class="fpc__unite">{{ lReste.j > 1 ? 'jours' : 'jour' }}</span>
      </p>
    </template>
    <template v-else>
      <div class="fpc__cadran" role="timer" :aria-label="`${lReste.j} jours, ${lReste.h} heures et ${lReste.m} minutes`">
        <div><span class="fpc__chiffre">{{ lReste.j }}</span><span class="fpc__petit">jours</span></div>
        <i aria-hidden="true" />
        <div><span class="fpc__chiffre">{{ deux(lReste.h) }}</span><span class="fpc__petit">heures</span></div>
        <i aria-hidden="true" />
        <div><span class="fpc__chiffre">{{ deux(lReste.m) }}</span><span class="fpc__petit">minutes</span></div>
        <i aria-hidden="true" />
        <div><span class="fpc__chiffre">{{ deux(lReste.s) }}</span><span class="fpc__petit">secondes</span></div>
      </div>
    </template>
    <p v-if="lReste && !lReste.passe && !lReste.jour && lS.legende" class="fpp-chapeau fpc__legende">{{ lS.legende }}</p>
    <p v-if="lDateRomaine" class="fpc__date">{{ lDateRomaine }}</p>
  </section>
</template>

<style scoped>
.fpc { text-align: center; }
.fpc__grand { margin: 4px 0 0; display: flex; align-items: baseline; justify-content: center; gap: 12px; }
.fpc__grand--mot { font-family: 'Pinyon Script', var(--f-titre); font-size: 52px; color: var(--brun); }
.fpc__nombre { font-family: var(--f-titre); font-weight: 500; font-size: 92px; line-height: 0.95; color: var(--encre); font-variant-numeric: lining-nums; letter-spacing: -0.01em; }
.fpc__unite { font-family: var(--f-titre); font-style: italic; font-size: 28px; color: var(--terre); }
.fpc__cadran { margin: 14px auto 0; display: flex; align-items: center; justify-content: center; gap: 4px; }
.fpc__cadran > div { display: flex; flex-direction: column; align-items: center; min-width: 66px; }
.fpc__cadran > i { width: 1px; height: 38px; background: var(--lin-fonce); margin: 0 4px 16px; }
.fpc__chiffre { font-family: var(--f-titre); font-weight: 500; font-size: 46px; line-height: 1; font-variant-numeric: lining-nums tabular-nums; }
.fpc__petit { margin-top: 6px; font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--terre); }
@container (max-width: 360px) { .fpc__chiffre { font-size: 36px; } .fpc__cadran > div { min-width: 54px; } }
.fpc__legende { margin-top: 6px; }
.fpc__attente { margin: 8px 0 0; font-family: var(--f-titre); font-style: italic; font-size: 22px; color: var(--terre); }
.fpc__date { margin: 18px 0 0; font-family: var(--f-titre); font-size: 15px; letter-spacing: 0.24em; color: var(--sauge-fonce); }
</style>
