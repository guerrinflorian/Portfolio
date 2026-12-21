<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Page invité · le jour J : la date en toutes lettres, puis les étapes (heure, lieu, adresse, plan).
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; c: FairePartCompose }>()
// Aucun lieu connu : une seule phrase sous le programme plutôt que la même mention à chaque étape.
const lAuMoinsUnLieu = computed(() => props.c.programme.some((pE) => pE.lieuConnu))
const lAvecProgramme = computed(() => props.fp.afficher.programme && props.c.programme.length > 0)
</script>

<template>
  <section class="fpp-section fpj">
    <p class="fpp-surtitre">{{ fp.page.programme.titre }}</p>
    <h2 class="fpp-titre">
      <template v-if="c.date.connue">{{ c.date.complete }}</template>
      <span v-else class="fpj__inconnu">La date vous sera confirmée très bientôt</span>
    </h2>
    <p v-if="c.heureCourte && fp.afficher.heure" class="fpp-chapeau">à partir de {{ c.heureCourte }}</p>

    <ol v-if="lAvecProgramme" class="fpj__programme">
      <li v-for="lE in c.programme" :key="lE.id" class="fpj__etape">
        <span class="fpj__heure">{{ lE.heure || '' }}<i v-if="!lE.heure" aria-hidden="true" /></span>
        <div class="fpj__quoi">
          <p class="fpj__titre">{{ lE.titre }}</p>
          <p v-if="lE.lieuNom && (lE.lieuConnu || lAuMoinsUnLieu)" class="fpj__lieu" :class="{ 'fpj__inconnu': !lE.lieuConnu }">{{ lE.lieuNom }}</p>
          <p v-if="lE.adresse" class="fpj__adresse">{{ lE.adresse }}</p>
          <p v-if="lE.note" class="fpj__adresse">{{ lE.note }}</p>
          <a v-if="lE.lienCarte" :href="lE.lienCarte" target="_blank" rel="noopener" class="fpp-lien"><MIcone nom="lieu" :taille="15" />Voir le plan</a>
        </div>
      </li>
    </ol>
    <p v-if="lAvecProgramme && !lAuMoinsUnLieu" class="fpp-chapeau">Les lieux vous seront dévoilés prochainement.</p>
    <div v-else-if="!lAvecProgramme" class="fpj__lieu-seul">
      <p class="fpj__lieu" :class="{ 'fpj__inconnu': !c.lieu.connu }">{{ c.lieu.nom }}</p>
      <p v-if="c.lieu.adresse" class="fpj__adresse">{{ c.lieu.adresse }}</p>
    </div>
  </section>
</template>

<style scoped>
.fpj__inconnu { font-style: italic; color: var(--terre); font-weight: 400; }
.fpj__programme { list-style: none; margin: 30px 0 0; padding: 0; }
.fpj__etape { display: grid; grid-template-columns: 78px 1fr; gap: 18px; padding: 16px 0; }
.fpj__etape + .fpj__etape { border-top: 1px dashed var(--lin); }
.fpj__heure { text-align: right; font-family: var(--f-titre); font-size: 26px; line-height: 1.05; font-weight: 500; color: var(--sauge-fonce); padding-right: 18px; border-right: 1px solid var(--lin-fonce); white-space: nowrap; font-variant-numeric: lining-nums; }
.fpj__heure i { display: inline-block; width: 6px; height: 6px; transform: rotate(45deg) translateY(-4px); border: 1px solid var(--sauge); }
.fpj__quoi p { margin: 0; }
.fpj__titre { font-family: var(--f-titre); font-style: italic; font-size: 23px; line-height: 1.15; }
.fpj__lieu { margin-top: 4px !important; font-size: 12px; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; color: var(--encre); }
.fpj__lieu.fpj__inconnu { text-transform: none; letter-spacing: 0; font-family: var(--f-titre); font-size: 17px; font-weight: 400; }
.fpj__adresse { color: var(--terre); font-size: 14.5px; }
.fpj__lieu-seul { margin-top: 18px; text-align: center; }
.fpj__lieu-seul p { margin: 0; }
</style>
