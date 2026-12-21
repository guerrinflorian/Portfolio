<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Date modifiable sur place : affichée en toutes lettres, un clic ouvre le calendrier natif (ordinateur et téléphone).
const props = withDefaults(defineProps<{ modelValue: string | null; vide?: string; retard?: boolean; titre?: string }>(), { vide: 'Sans date', titre: 'Échéance' })
const emit = defineEmits<{ valider: [pV: string | null] }>()
const lNatif = ref<HTMLInputElement | null>(null)

function ouvrir() {
  const lI = lNatif.value
  if (!lI) return
  try { lI.showPicker() } catch { lI.focus(); lI.click() }
}
function surChange(pE: Event) {
  const lV = (pE.target as HTMLInputElement).value || null
  if (lV !== props.modelValue) emit('valider', lV)
}
</script>

<template>
  <span class="dsp" :class="{ 'dsp--vide': !modelValue, 'dsp--retard': retard }">
    <button type="button" class="dsp__bouton" :title="titre" @click.stop="ouvrir">
      <MIcone nom="calendrier" :taille="13" class="dsp__icone" />
      <span>{{ modelValue ? dateBreve(modelValue) : vide }}</span>
    </button>
    <input ref="lNatif" class="dsp__natif" type="date" :value="modelValue ?? ''" tabindex="-1" aria-hidden="true" @change="surChange">
  </span>
</template>

<style scoped>
.dsp { position: relative; display: inline-flex; }
.dsp__bouton {
  display: inline-flex; align-items: center; gap: 5px; padding: 2px 0; background: none; border: 0;
  border-bottom: 1px solid transparent; font: inherit; font-size: 13px; color: var(--terre); white-space: nowrap;
}
.dsp__bouton:hover { color: var(--encre); border-bottom: 1px dotted var(--lin-fonce); }
.dsp__icone { opacity: 0.7; }
.dsp--vide .dsp__bouton { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 14px; }
.dsp--vide .dsp__icone { opacity: 0.5; }
.dsp--retard .dsp__bouton { color: var(--brique); }
.dsp__natif { position: absolute; left: 0; bottom: 0; width: 1px; height: 1px; opacity: 0; pointer-events: none; border: 0; padding: 0; }
</style>
