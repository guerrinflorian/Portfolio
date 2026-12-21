<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Page invité · questions fréquentes : questions dépliables (éléments <details> natifs, accessibles au clavier).
import { typo, type FairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart }>()
const lS = computed(() => props.fp.page.faq)
const lQuestions = computed(() => lS.value.questions.filter((pQ) => pQ.question.trim()))
</script>

<template>
  <section class="fpp-section fpq">
    <p class="fpp-surtitre">Questions</p>
    <h2 class="fpp-titre">{{ lS.titre }}</h2>
    <div class="fpq__liste">
      <details v-for="lQ in lQuestions" :key="lQ.id" class="fpq__q">
        <summary>
          <span class="fpq__question">{{ typo(lQ.question) }}</span>
          <span class="fpq__signe" aria-hidden="true" />
        </summary>
        <p class="fpp-texte fpq__reponse">{{ typo(lQ.reponse) }}</p>
      </details>
    </div>
  </section>
</template>

<style scoped>
.fpq__liste { margin-top: 26px; border-top: 1px solid var(--lin); }
.fpq__q { border-bottom: 1px solid var(--lin); }
.fpq__q summary { display: flex; align-items: center; gap: 14px; padding: 16px 2px; min-height: 52px; cursor: pointer; list-style: none; }
.fpq__q summary::-webkit-details-marker { display: none; }
.fpq__q summary:focus-visible { outline: 1.5px solid var(--brun); outline-offset: 2px; }
.fpq__question { flex: 1; font-family: var(--f-titre); font-size: 20px; line-height: 1.25; }
.fpq__signe { position: relative; flex: none; width: 14px; height: 14px; }
.fpq__signe::before, .fpq__signe::after { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: var(--brun); transition: transform 220ms cubic-bezier(0.3, 0.1, 0.2, 1); }
.fpq__signe::after { transform: rotate(90deg); }
.fpq__q[open] .fpq__signe::after { transform: rotate(0deg); }
.fpq__reponse { padding: 0 30px 18px 2px; color: var(--terre); animation: fpq-ouvre 240ms ease both; }
@keyframes fpq-ouvre { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
</style>
