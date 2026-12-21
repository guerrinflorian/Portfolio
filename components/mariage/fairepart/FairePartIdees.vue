<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Petite banque d'idées sous un champ : quelques formules visibles, les autres sur demande.
const props = withDefaults(defineProps<{ idees: string[]; visibles?: number }>(), { visibles: 3 })
const emit = defineEmits<{ choisir: [pT: string] }>()
const lTout = ref(false)
const lListe = computed(() => (lTout.value ? props.idees : props.idees.slice(0, props.visibles)))
</script>

<template>
  <div class="fpid">
    <span class="fpid__titre">Idées</span>
    <button v-for="lS in lListe" :key="lS" type="button" class="fpid__idee" @click="emit('choisir', lS)">{{ lS }}</button>
    <button v-if="idees.length > visibles" type="button" class="fpid__plus" @click="lTout = !lTout">{{ lTout ? 'moins' : `${idees.length - visibles} autres…` }}</button>
  </div>
</template>

<style scoped>
.fpid { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 12px; margin-top: -8px; }
.fpid__titre { font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--sable); font-weight: 500; }
.fpid__idee { background: none; border: 0; padding: 3px 0; text-align: left; font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--terre); text-decoration: underline dotted var(--lin-fonce); text-underline-offset: 4px; }
.fpid__idee:hover { color: var(--encre); text-decoration-color: var(--brun); }
.fpid__plus { background: none; border: 0; padding: 3px 0; font-size: 12px; color: var(--brun); }
</style>
