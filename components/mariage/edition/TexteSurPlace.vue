<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Texte modifiable sur place, dans une ligne de registre : on écrit directement, Entrée ou sortie du champ = enregistré,
// Échap = annulé. N'émet `valider` que si la valeur a changé.
const props = defineProps<{ modelValue: string; placeholder?: string; titre?: string; requis?: boolean }>()
const emit = defineEmits<{ valider: [pV: string] }>()
const lValeur = ref(props.modelValue)
const lChamp = ref<HTMLInputElement | null>(null)
watch(() => props.modelValue, (pV) => { if (document.activeElement !== lChamp.value) lValeur.value = pV })

function valider() {
  const lV = lValeur.value.trim()
  if (props.requis && !lV) { lValeur.value = props.modelValue; return }
  if (lV !== props.modelValue) emit('valider', lV)
}
function annuler() { lValeur.value = props.modelValue; lChamp.value?.blur() }
</script>

<template>
  <input
    ref="lChamp" v-model="lValeur" class="tsp" type="text" :placeholder="placeholder" :aria-label="titre ?? placeholder" :title="titre"
    autocomplete="off" @blur="valider" @keydown.enter.prevent="lChamp?.blur()" @keydown.esc="annuler" @click.stop
  >
</template>

<style scoped>
.tsp {
  width: 100%; min-width: 0; padding: 3px 0 2px; border: 0; border-bottom: 1px solid transparent; border-radius: 0;
  background: transparent; font: inherit; color: inherit; outline: 0; text-overflow: ellipsis;
  transition: border-color var(--transition);
}
.tsp:hover { border-bottom-color: var(--lin); border-bottom-style: dotted; }
.tsp:focus { border-bottom: 1px solid var(--brun); text-overflow: clip; }
.tsp:focus-visible { outline: none; }
.tsp::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 1.08em; }
</style>
