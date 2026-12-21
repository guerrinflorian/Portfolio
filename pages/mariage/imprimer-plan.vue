<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Impressions du plan de table :
//  - affiche  : « Trouvez votre place », par table ou par ordre alphabétique (A4 ou A3, portrait)
//  - chevalets: une carte par table (A6 105 × 148 mm, 4 par planche A4, traits de coupe), avec ou sans les noms
//  - marque-places : cartons pliés nominatifs (75 × 90 mm à plier en 75 × 45, 6 par planche A4)
//  - salle    : le plan de la salle vu de dessus (A4 paysage), avec la liste par table
import '@fontsource/pinyon-script/400.css'
import type { Invite } from '~/composables/mariage/useInvitesMariage'
import type { TableMariage } from '~/composables/mariage/useTablesMariage'
import { lireElements } from '~/composables/mariage/plan/elements'
import { rectElement, rectTable } from '~/composables/mariage/plan/disposition'
import { longueurRectangle, rayonRonde } from '~/composables/mariage/plan/geometrie'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Impressions du plan de table · Carnet de mariage' })

const lRoute = useRoute()
const lRouter = useRouter()
const { maries, parametres } = useParametresMariage()
const { liste: lInvites, charger: chargerInvites } = useInvitesMariage()
const { liste: lTables, charger: chargerTables } = useTablesMariage()
onMounted(() => { chargerInvites(true); chargerTables(true) })

type Quoi = 'affiche' | 'chevalets' | 'marque-places' | 'salle'
const lQuoi = ref<Quoi>((['affiche', 'chevalets', 'marque-places', 'salle'].includes(String(lRoute.query.quoi)) ? lRoute.query.quoi : 'affiche') as Quoi)
watch(lQuoi, (pQ) => lRouter.replace({ query: { quoi: pQ } }))

// Options
const lAfficheOrdre = ref<'tables' | 'alpha'>('tables')
const lAfficheFormat = ref<'A4' | 'A3'>('A4')
const lChevaletNoms = ref(true)
const lTeinte = ref(true)
const lTitreAffiche = ref('Trouvez votre place')
const lNonPlaces = ref(false)

// Données mises en forme
const lMono = computed(() => `${maries.value.prenom1.charAt(0)}&${maries.value.prenom2.charAt(0)}`)
const lDate = computed(() => (parametres.value.date ? dateLongue(parametres.value.date) : ''))
const lTablesTriees = computed(() => [...lTables.value].sort((pA, pB) => (pA.forme === 'rectangle' ? -1 : 0) - (pB.forme === 'rectangle' ? -1 : 0) || pA.ordre - pB.ordre || pA.nom.localeCompare(pB.nom, 'fr', { numeric: true })))
function assis(pT: TableMariage): Invite[] {
  return lInvites.value.filter((pI) => pI.tableId === pT.id).sort((pA, pB) => (pA.place ?? 99) - (pB.place ?? 99))
}
const lAlpha = computed(() => lInvites.value
  .filter((pI) => pI.tableId != null)
  .map((pI) => ({ i: pI, table: lTables.value.find((pT) => pT.id === pI.tableId)?.nom ?? '' }))
  .sort((pA, pB) => (pA.i.nom || pA.i.prenom).localeCompare(pB.i.nom || pB.i.prenom, 'fr') || pA.i.prenom.localeCompare(pB.i.prenom, 'fr')))
const lLettres = computed(() => {
  const lG = new Map<string, typeof lAlpha.value>()
  for (const lE of lAlpha.value) { const lL = (lE.i.nom || lE.i.prenom).charAt(0).toUpperCase(); lG.set(lL, [...(lG.get(lL) ?? []), lE]) }
  return [...lG.entries()]
})
const lMarquePlaces = computed(() => {
  const lL = lInvites.value.filter((pI) => (pI.tableId != null || (lNonPlaces.value && pI.etat === 'sur')) && !(pI.reponse && !pI.reponse.presence))
  return lL.sort((pA, pB) => {
    const lTa = lTablesTriees.value.findIndex((pT) => pT.id === pA.tableId), lTb = lTablesTriees.value.findIndex((pT) => pT.id === pB.tableId)
    return (lTa < 0 ? 999 : lTa) - (lTb < 0 ? 999 : lTb) || (pA.place ?? 99) - (pB.place ?? 99) || pA.prenom.localeCompare(pB.prenom, 'fr')
  })
})
function paquets<T>(pL: T[], pN: number): T[][] { const lR: T[][] = []; for (let lI = 0; lI < pL.length; lI += pN) lR.push(pL.slice(lI, lI + pN)); return lR }

// Plan de salle : tables et éléments de salle (piste, buffet…), cadrés dans la page
const lElements = computed(() => lireElements(parametres.value.salle))
const lCadre = computed(() => {
  const lR = [...lTables.value.map((pT) => rectTable(pT, 20)), ...lElements.value.map((pE) => rectElement(pE, 10))]
  if (!lR.length) return { x: 0, y: 0, l: 1, h: 1 }
  const lX = Math.min(...lR.map((pX) => pX.x0)) - 20, lY = Math.min(...lR.map((pX) => pX.y0)) - 20
  return { x: lX, y: lY, l: Math.max(...lR.map((pX) => pX.x1)) + 20 - lX, h: Math.max(...lR.map((pX) => pX.y1)) + 20 - lY }
})

// Format de page selon l'impression choisie
const lPage = computed(() => {
  if (lQuoi.value === 'affiche') return lAfficheFormat.value === 'A3' ? 'A3 portrait' : 'A4 portrait'
  if (lQuoi.value === 'salle') return 'A4 landscape'
  return 'A4 portrait'
})
useHead(() => ({ style: [{ key: 'page-plan', innerHTML: `@media print { @page { size: ${lPage.value}; margin: 0; } }` }] }))

const lNbTablesOccupees = computed(() => lTablesTriees.value.filter((pT) => assis(pT).length).length)
const lVide = computed(() => !lTables.value.length || !lInvites.value.some((pI) => pI.tableId != null))
function lancer() { document.fonts.ready.then(() => window.print()) }
</script>

<template>
  <div class="ip" :class="{ 'ip--sans-teinte': !lTeinte }">
    <!-- Barre d'outils (jamais imprimée) -->
    <div class="ip__outils non-imprime">
      <MEntete chapitre="III" titre="Impressions du plan" sous-titre="Pour l'entrée de la salle, les tables et chaque convive. Imprimez sur un papier épais (250 g et plus), puis coupez le long des traits.">
        <MBouton variante="trait" icone="chevronG" to="/mariage/plan-de-table">Plan de table</MBouton>
        <MBouton icone="imprimer" :disabled="lVide" @click="lancer">Imprimer</MBouton>
      </MEntete>
      <MSegment v-model="lQuoi" :options="[{ valeur: 'affiche', libelle: 'Affiche d’entrée' }, { valeur: 'chevalets', libelle: 'Chevalets de table' }, { valeur: 'marque-places', libelle: 'Marque-places', compte: lMarquePlaces.length }, { valeur: 'salle', libelle: 'Plan de salle' }]" />
      <div class="ip__options">
        <template v-if="lQuoi === 'affiche'">
          <MChamp v-model="lTitreAffiche" libelle="Titre" compact class="ip__titre" />
          <MListe v-model="lAfficheOrdre" compact libelle="Présentation" :options="[{ valeur: 'tables', libelle: 'Table par table' }, { valeur: 'alpha', libelle: 'Par ordre alphabétique' }]" />
          <MListe v-model="lAfficheFormat" compact libelle="Format" :options="[{ valeur: 'A4', libelle: 'A4' }, { valeur: 'A3', libelle: 'A3 (affiche)' }]" />
        </template>
        <MCase v-if="lQuoi === 'chevalets'" v-model="lChevaletNoms">Écrire les convives sous le nom de la table</MCase>
        <MCase v-if="lQuoi === 'marque-places'" v-model="lNonPlaces">Inclure les invités pas encore placés</MCase>
        <MCase v-model="lTeinte">Imprimer la teinte du papier</MCase>
      </div>
      <p v-if="lQuoi === 'marque-places'" class="t-discret ip__aide">Chaque carton se plie en deux le long du pointillé : le prénom se lit devant, le monogramme décore l'arrière.</p>
      <MVide v-if="lVide" dessin="table" titre="Rien à imprimer pour l’instant" texte="Placez d’abord vos invités sur le plan de table.">
        <MBouton variante="trait" taille="petit" to="/mariage/plan-de-table">Aller au plan</MBouton>
      </MVide>
    </div>

    <div v-if="!lVide" class="ip__feuilles">
      <!-- Affiche d'entrée -->
      <section v-if="lQuoi === 'affiche'" class="feuille" :class="`feuille--${lAfficheFormat}`">
        <div class="affiche">
          <p class="affiche__mono">{{ lMono }}</p>
          <h1 class="affiche__titre">{{ lTitreAffiche }}</h1>
          <p v-if="lDate" class="affiche__date">{{ lDate }}</p>
          <div class="ornement"><i /></div>
          <div v-if="lAfficheOrdre === 'tables'" class="affiche__tables" :style="{ '--colonnes': lNbTablesOccupees > 8 ? 4 : lNbTablesOccupees > 3 ? 3 : Math.max(1, lNbTablesOccupees) }">
            <div v-for="lT in lTablesTriees.filter((pT) => assis(pT).length)" :key="lT.id" class="affiche__table">
              <h2>{{ lT.nom }}</h2>
              <p v-for="lI in assis(lT)" :key="lI.id">{{ lI.prenom }} {{ lI.nom }}</p>
            </div>
          </div>
          <div v-else class="affiche__alpha">
            <div v-for="[lL, lE] in lLettres" :key="lL" class="affiche__lettre">
              <h2>{{ lL }}</h2>
              <p v-for="lX in lE" :key="lX.i.id"><span>{{ lX.i.nom }} {{ lX.i.prenom }}</span><i /><b>{{ lX.table }}</b></p>
            </div>
          </div>
        </div>
      </section>

      <!-- Chevalets : 4 cartes A6 par planche -->
      <template v-if="lQuoi === 'chevalets'">
        <section v-for="(lPaquet, lK) in paquets(lTablesTriees, 4)" :key="lK" class="feuille feuille--A4 planche planche--a6">
          <div v-for="lT in lPaquet" :key="lT.id" class="carte carte--a6">
            <span class="coupe coupe--hg" /><span class="coupe coupe--hd" /><span class="coupe coupe--bg" /><span class="coupe coupe--bd" />
            <div class="chevalet">
              <p class="chevalet__mono">{{ lMono }}</p>
              <p class="chevalet__nom">{{ lT.nom }}</p>
              <div class="ornement ornement--petit"><i /></div>
              <template v-if="lChevaletNoms">
                <p v-for="lI in assis(lT)" :key="lI.id" class="chevalet__convive">{{ lI.prenom }} {{ lI.nom }}</p>
              </template>
            </div>
          </div>
        </section>
      </template>

      <!-- Marque-places : 6 cartons pliés par planche -->
      <template v-if="lQuoi === 'marque-places'">
        <section v-for="(lPaquet, lK) in paquets(lMarquePlaces, 6)" :key="lK" class="feuille feuille--A4 planche planche--mp">
          <div v-for="lI in lPaquet" :key="lI.id" class="carte carte--mp">
            <span class="coupe coupe--hg" /><span class="coupe coupe--hd" /><span class="coupe coupe--bg" /><span class="coupe coupe--bd" />
            <div class="mp__dos"><span>{{ lMono }}</span></div>
            <div class="mp__face">
              <p class="mp__prenom">{{ lI.prenom }}</p>
              <p class="mp__table">{{ lTables.find((pT) => pT.id === lI.tableId)?.nom ?? '' }}</p>
            </div>
          </div>
        </section>
      </template>

      <!-- Plan de salle -->
      <section v-if="lQuoi === 'salle'" class="feuille feuille--paysage">
        <div class="salle">
          <header class="salle__tete"><span class="affiche__mono">{{ lMono }}</span><h1>Plan de salle</h1><span v-if="lDate">{{ lDate }}</span></header>
          <svg class="salle__plan" :viewBox="`${lCadre.x} ${lCadre.y} ${lCadre.l} ${lCadre.h}`" preserveAspectRatio="xMidYMid meet">
            <g v-for="lE in lElements" :key="lE.id" :transform="`translate(${lE.x} ${lE.y}) rotate(${lE.rotation})`">
              <ElementSalle :element="lE" :x="-lE.l / 2" :y="-lE.h / 2" impression />
            </g>
            <g v-for="lT in lTables" :key="lT.id" :transform="`translate(${lT.x} ${lT.y}) rotate(${lT.rotation || 0})`">
              <rect v-if="lT.forme === 'rectangle'" :x="-longueurRectangle(lT.capacite) / 2" y="-29" :width="longueurRectangle(lT.capacite)" height="58" class="salle__plateau" />
              <circle v-else :r="rayonRonde(lT.capacite)" class="salle__plateau" />
              <text class="salle__nom" text-anchor="middle" dy="-2" :transform="`rotate(${-(lT.rotation || 0)})`">{{ lT.nom }}</text>
              <text class="salle__nb" text-anchor="middle" dy="16" :transform="`rotate(${-(lT.rotation || 0)})`">{{ assis(lT).length }} / {{ lT.capacite }}</text>
            </g>
          </svg>
          <div class="salle__liste">
            <div v-for="lT in lTablesTriees" :key="lT.id"><b>{{ lT.nom }}</b> — {{ assis(lT).map((pI) => pI.prenom + ' ' + pI.nom).join(', ') || 'vide' }}</div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* ── Écran ── */
.ip__outils { margin-bottom: 26px; display: flex; flex-direction: column; gap: 16px; }
.ip__options { display: flex; gap: 22px; align-items: flex-end; flex-wrap: wrap; }
.ip__options > * { min-width: 160px; }
.ip__titre { min-width: 240px; }
.ip__aide { font-family: var(--f-titre); font-style: italic; font-size: 15px; }
.ip__feuilles { display: flex; flex-direction: column; align-items: center; gap: 28px; padding-bottom: 40px; }

/* Une feuille = une page imprimée ; à l'écran, posée sur la table */
.feuille { --papier-fp: #f7f1e6; --encre-fp: #3a2a1f; --accent-fp: #6d7d60; background: #fff; box-shadow: var(--ombre-levee); position: relative; overflow: hidden; color: var(--encre-fp); flex-shrink: 0; }
.feuille--A4 { width: 210mm; height: 297mm; }
.feuille--A3 { width: 297mm; height: 420mm; }
.feuille--paysage { width: 297mm; height: 210mm; }
@media screen { .ip__feuilles { zoom: 0.62; } }
@media screen and (max-width: 720px) { .ip__feuilles { zoom: 0.36; } }

.ornement { display: flex; align-items: center; gap: 10px; color: var(--accent-fp); width: 46%; margin: 0 auto; }
.ornement::before, .ornement::after { content: ''; flex: 1; height: 0.6pt; background: currentColor; }
.ornement i { width: 6px; height: 6px; border: 0.8pt solid currentColor; transform: rotate(45deg); }
.ornement--petit { width: 38%; }

/* ── Affiche ── */
.affiche { position: absolute; inset: 12mm; border: 0.8pt solid color-mix(in srgb, var(--encre-fp) 45%, transparent); outline: 0.4pt solid color-mix(in srgb, var(--encre-fp) 30%, transparent); outline-offset: -3mm; background: var(--papier-fp); padding: 20mm 16mm; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4mm; }
.feuille--A3 .affiche { padding: 28mm 22mm; }
.affiche__mono { font-family: var(--f-titre); font-size: 22pt; letter-spacing: 0.08em; color: var(--accent-fp); }
.affiche__titre { font-family: var(--f-script); font-weight: 400; font-size: 46pt; line-height: 1.1; }
.feuille--A3 .affiche__titre { font-size: 66pt; }
.affiche__date { font-family: var(--f-titre); font-style: italic; font-size: 14pt; text-transform: lowercase; }
.affiche__tables { margin-top: 8mm; width: 100%; display: grid; grid-template-columns: repeat(var(--colonnes), 1fr); gap: 9mm 8mm; align-content: start; }
.affiche__table h2 { font-family: var(--f-titre); font-style: italic; font-weight: 500; font-size: 17pt; margin-bottom: 2.5mm; padding-bottom: 2mm; border-bottom: 0.5pt solid color-mix(in srgb, var(--accent-fp) 70%, transparent); }
.affiche__table p { font-family: var(--f-titre); font-size: 11.5pt; line-height: 1.45; }
.feuille--A3 .affiche__table h2 { font-size: 22pt; }
.feuille--A3 .affiche__table p { font-size: 14pt; }
.affiche__alpha { margin-top: 6mm; width: 100%; columns: 3; column-gap: 9mm; text-align: left; }
.affiche__lettre { break-inside: avoid; margin-bottom: 4mm; }
.affiche__lettre h2 { font-family: var(--f-script); font-weight: 400; font-size: 20pt; color: var(--accent-fp); line-height: 1; }
.affiche__lettre p { display: flex; align-items: baseline; gap: 2mm; font-family: var(--f-titre); font-size: 10.5pt; line-height: 1.5; }
.affiche__lettre p i { flex: 1; border-bottom: 0.5pt dotted color-mix(in srgb, var(--encre-fp) 40%, transparent); }
.affiche__lettre p b { font-weight: 500; font-style: italic; }

/* ── Planches avec traits de coupe ── */
.planche { display: grid; justify-content: center; align-content: center; }
.planche--a6 { grid-template-columns: repeat(2, 105mm); grid-template-rows: repeat(2, 148mm); }
.planche--mp { grid-template-columns: repeat(2, 75mm); grid-template-rows: repeat(3, 90mm); column-gap: 12mm; row-gap: 6mm; }
.carte { position: relative; background: var(--papier-fp); }
.coupe { position: absolute; width: 4mm; height: 4mm; border-color: #9a9a9a; border-style: solid; border-width: 0; }
.coupe--hg { top: -5mm; left: -5mm; border-right-width: 0.25pt; border-bottom-width: 0.25pt; }
.coupe--hd { top: -5mm; right: -5mm; border-left-width: 0.25pt; border-bottom-width: 0.25pt; }
.coupe--bg { bottom: -5mm; left: -5mm; border-right-width: 0.25pt; border-top-width: 0.25pt; }
.coupe--bd { bottom: -5mm; right: -5mm; border-left-width: 0.25pt; border-top-width: 0.25pt; }
.planche--a6 .carte { outline: 0.25pt dashed #cfcfcf; }

.chevalet { position: absolute; inset: 7mm; border: 0.6pt solid color-mix(in srgb, var(--encre-fp) 40%, transparent); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 2mm; padding: 8mm 6mm; }
.chevalet__mono { font-family: var(--f-titre); letter-spacing: 0.1em; font-size: 12pt; color: var(--accent-fp); }
.chevalet__nom { font-family: var(--f-script); font-size: 34pt; line-height: 1.15; margin-bottom: 2mm; }
.chevalet__convive { font-family: var(--f-titre); font-size: 11pt; line-height: 1.35; }
.chevalet .ornement { margin-bottom: 3mm; }

.carte--mp { display: flex; flex-direction: column; }
.mp__dos, .mp__face { height: 45mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.mp__dos { transform: rotate(180deg); }
.mp__face { border-top: 0.4pt dashed #c8c8c8; } /* ligne de pliage, au milieu du carton */
.mp__dos span { font-family: var(--f-titre); font-size: 13pt; letter-spacing: 0.12em; color: var(--accent-fp); }
.mp__prenom { font-family: var(--f-script); font-size: 28pt; line-height: 1.1; }
.mp__table { font-family: var(--f-texte); font-size: 7pt; letter-spacing: 0.22em; text-transform: uppercase; margin-top: 1.5mm; color: color-mix(in srgb, var(--encre-fp) 70%, transparent); }

/* ── Plan de salle ── */
.salle { position: absolute; inset: 10mm; background: var(--papier-fp); padding: 8mm 10mm; display: grid; grid-template-rows: auto 1fr auto; gap: 4mm; }
.salle__tete { display: flex; align-items: baseline; gap: 6mm; border-bottom: 0.5pt solid color-mix(in srgb, var(--encre-fp) 30%, transparent); padding-bottom: 3mm; font-family: var(--f-titre); font-style: italic; font-size: 12pt; }
.salle__tete h1 { font-family: var(--f-script); font-weight: 400; font-size: 28pt; font-style: normal; }
.salle__tete > span:last-child { margin-left: auto; }
.salle__plan { width: 100%; height: 100%; min-height: 0; }
.salle__plateau { fill: #fffdf8; stroke: var(--encre-fp); stroke-width: 1.2; }
.salle__nom { font-family: var(--f-titre); font-style: italic; font-size: 17px; fill: var(--encre-fp); }
.salle__nb { font-family: var(--f-texte); font-size: 10px; letter-spacing: 1px; fill: var(--accent-fp); }
.salle__liste { columns: 2; column-gap: 8mm; font-family: var(--f-titre); font-size: 9.5pt; line-height: 1.4; }
.salle__liste div { break-inside: avoid; }
.salle__liste b { font-weight: 600; }

.ip--sans-teinte .feuille { --papier-fp: #fff; }

/* ── Impression ── */
@media print {
  .non-imprime { display: none !important; }
  .ip__feuilles { display: block; padding: 0; zoom: 1; gap: 0; }
  .feuille { box-shadow: none; page-break-after: always; break-after: page; margin: 0; }
  .feuille:last-child { page-break-after: auto; break-after: auto; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
</style>

<style>
/* Pendant l'impression, on ne garde que les feuilles : ni sommaire, ni bandeaux. */
@media print {
  html.carnet-racine, html.carnet-racine body { background: #fff !important; }
  .m-sommaire, .m-bandeau, .m-onglets, .m-toasts { display: none !important; }
  .m-mise { display: block !important; }
  .m-page { padding: 0 !important; max-width: none !important; }
}
</style>
