<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Montant modifiable sur place (centimes). Hors saisie : « 1 250 € » ; en saisie : « 1250 ».
// Entrée / sortie = enregistré (si changé), Échap = annulé. Vide = null si `vide` est permis, sinon 0.
const props = withDefaults(defineProps<{ modelValue: number | null; vide?: boolean; titre?: string; placeholder?: string }>(), { placeholder: '—' })
const emit = defineEmits<{ valider: [pV: number | null] }>()
const lChamp = ref<HTMLInputElement | null>(null)
const lEnSaisie = ref(false)
const lTexte = ref('')

function versTexte(pV: number | null) {
  if (pV == null) return ''
  return (pV / 100).toLocaleString('fr-FR', { minimumFractionDigits: pV % 100 ? 2 : 0, maximumFractionDigits: 2, useGrouping: false })
}
function lire(pT: string): number | null | undefined {
  const lP = pT.replace(/[\s  €]/g, '').replace(',', '.')
  if (lP === '') return null
  const lN = Number(lP)
  return Number.isFinite(lN) && lN >= 0 ? Math.round(lN * 100) : undefined
}
function entrer() { lEnSaisie.value = true; lTexte.value = versTexte(props.modelValue); nextTick(() => lChamp.value?.select()) }
function sortir() {
  if (!lEnSaisie.value) return
  lEnSaisie.value = false
  let lV = lire(lTexte.value)
  if (lV === undefined) return                     // saisie illisible : on garde l'ancienne valeur
  if (lV === null && !props.vide) lV = 0
  if (lV !== props.modelValue) emit('valider', lV)
}
function annuler() { lTexte.value = versTexte(props.modelValue); lEnSaisie.value = false; lChamp.value?.blur() }
const lAffiche = computed(() => (lEnSaisie.value ? lTexte.value : props.modelValue == null ? '' : euros(props.modelValue)))
</script>

<template>
  <input
    ref="lChamp" class="msp" type="text" inputmode="decimal" autocomplete="off"
    :value="lAffiche" :placeholder="placeholder" :aria-label="titre" :title="titre"
    @focus="entrer" @input="lTexte = ($event.target as HTMLInputElement).value" @blur="sortir"
    @keydown.enter.prevent="lChamp?.blur()" @keydown.esc="annuler" @click.stop
  >
</template>

<style scoped>
.msp {
  width: 100%; min-width: 0; padding: 3px 0 2px; border: 0; border-bottom: 1px solid transparent; border-radius: 0;
  background: transparent; font: inherit; color: inherit; outline: 0; text-align: right; font-variant-numeric: tabular-nums;
  transition: border-color var(--transition);
}
.msp:hover { border-bottom: 1px dotted var(--lin-fonce); }
.msp:focus { border-bottom: 1px solid var(--brun); }
.msp:focus-visible { outline: none; }
.msp::placeholder { color: var(--sable); }
</style>
