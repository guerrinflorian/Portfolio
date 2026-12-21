<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Page invité · plan et itinéraires : chaque lieu (cérémonie, réception…) avec son adresse, une carte
// OpenStreetMap discrète (si le lieu a été placé dans le studio, chargée paresseusement) et trois liens
// d'itinéraire (Google Maps, Plans d'Apple, Waze).
import { heureCourte, typo, type FairePart, type MariagePourFairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; mariage: MariagePourFairePart }>()
const lS = computed(() => props.fp.page.carte)
const lLieux = computed(() => props.mariage.lieux.filter((pL) => pL.nom?.trim() || pL.adresse?.trim()).map((pL) => {
  const lQ = encodeURIComponent([pL.nom, pL.adresse].filter(Boolean).join(', '))
  const lPt = lS.value.points[pL.id]
  const lCible = lPt ? `${lPt.lat},${lPt.lon}` : lQ
  const lD = 0.006
  return {
    ...pL,
    google: `https://www.google.com/maps/dir/?api=1&destination=${lCible}`,
    apple: lPt ? `https://maps.apple.com/?daddr=${lCible}&q=${encodeURIComponent(pL.nom || '')}` : `https://maps.apple.com/?daddr=${lQ}`,
    waze: lPt ? `https://waze.com/ul?ll=${lCible}&navigate=yes` : `https://waze.com/ul?q=${lQ}&navigate=yes`,
    carte: lS.value.plan && lPt
      ? `https://www.openstreetmap.org/export/embed.html?bbox=${lPt.lon - lD * 1.6},${lPt.lat - lD},${lPt.lon + lD * 1.6},${lPt.lat + lD}&layer=mapnik&marker=${lPt.lat},${lPt.lon}`
      : '',
  }
}))
</script>

<template>
  <section class="fpp-section fpp-section--large fpca">
    <p class="fpp-surtitre">S’y rendre</p>
    <h2 class="fpp-titre">{{ lS.titre }}</h2>
    <p v-if="lS.texte" class="fpp-chapeau">{{ typo(lS.texte) }}</p>
    <p v-if="!lLieux.length" class="fpp-chapeau">Les lieux vous seront dévoilés prochainement.</p>
    <div class="fpca__lieux">
      <article v-for="(lL, lI) in lLieux" :key="lL.id" class="fpca__lieu">
        <div class="fpca__tete">
          <span class="fpca__numero" aria-hidden="true">{{ lI + 1 }}</span>
          <div>
            <p class="fpp-etiquette-titre">{{ lL.titre }}<template v-if="lL.heure"> · {{ heureCourte(lL.heure) }}</template></p>
            <h3 class="fpca__nom">{{ lL.nom || 'Lieu dévoilé prochainement' }}</h3>
            <p v-if="lL.adresse" class="fpca__adresse">{{ lL.adresse }}</p>
          </div>
        </div>
        <div v-if="lL.carte" class="fpca__plan">
          <iframe :src="lL.carte" :title="`Plan : ${lL.nom}`" loading="lazy" referrerpolicy="no-referrer" />
        </div>
        <p class="fpca__trajets">
          <a :href="lL.google" target="_blank" rel="noopener" class="fpca__trajet"><MIcone nom="lieu" :taille="15" />Google Maps</a>
          <a :href="lL.apple" target="_blank" rel="noopener" class="fpca__trajet">Plans</a>
          <a :href="lL.waze" target="_blank" rel="noopener" class="fpca__trajet">Waze</a>
        </p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.fpca__lieux { margin-top: 28px; display: grid; gap: 26px; }
@container (min-width: 680px) { .fpca__lieux { grid-template-columns: 1fr 1fr; } }
.fpca__lieu { display: flex; flex-direction: column; gap: 14px; }
.fpca__tete { display: flex; gap: 14px; align-items: flex-start; }
.fpca__tete p, .fpca__tete h3 { margin: 0; }
.fpca__numero { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border: 1px solid var(--sauge-fonce); border-radius: 50%; font-family: var(--f-titre); font-size: 17px; color: var(--sauge-fonce); margin-top: 2px; }
.fpca__nom { font-family: var(--f-titre); font-style: italic; font-weight: 500; font-size: 23px; line-height: 1.2; }
.fpca__adresse { font-size: 14.5px; color: var(--terre); }
.fpca__plan { position: relative; height: 190px; border: 1px solid var(--lin); background: var(--papier-fonce); overflow: hidden; }
.fpca__plan iframe { width: 100%; height: 100%; border: 0; filter: grayscale(0.85) sepia(0.32) contrast(0.92) brightness(1.03); }
.fpca__trajets { margin: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.fpca__trajet { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 14px; border: 1px solid var(--lin-fonce); border-radius: var(--r); font-size: 11.5px; font-weight: 500; letter-spacing: 0.13em; text-transform: uppercase; color: var(--brun); text-decoration: none; background: var(--papier-clair); }
.fpca__trajet:hover { border-color: var(--brun); }
</style>
