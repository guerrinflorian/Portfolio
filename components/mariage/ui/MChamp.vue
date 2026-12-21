<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Champ de saisie « à remplir sur papier » : pas de boîte, un filet sous la ligne.
// type : text | email | tel | date | time | number | password | textarea | montant (euros, v-model en centimes)

const props = withDefaults(defineProps<{
  modelValue?: string | number | null
  libelle?: string
  type?: string
  placeholder?: string
  aide?: string
  erreur?: string
  lignes?: number
  compact?: boolean
  autofocus?: boolean
  requis?: boolean
  min?: number | string
  max?: number | string
  autocomplete?: string
  liste?: string          // id d'un <datalist> de suggestions
}>(), { type: 'text', lignes: 3 })

const emit = defineEmits<{ 'update:modelValue': [pValeur: any]; valider: []; blur: [] }>()

const lId = useId()
const lRef = ref<HTMLInputElement | HTMLTextAreaElement | null>(null)

// Montant : l'humain tape des euros, on stocke des centimes.
const lTexteMontant = ref('')
watch(() => props.modelValue, (pV) => {
  if (props.type !== 'montant') return
  const lActuel = parseMontant(lTexteMontant.value)
  if (lActuel === pV) return
  lTexteMontant.value = pV == null || pV === '' ? '' : (Number(pV) / 100).toLocaleString('fr-FR', { minimumFractionDigits: Number(pV) % 100 ? 2 : 0, maximumFractionDigits: 2 }).replace(/ /g, ' ')
}, { immediate: true })

function parseMontant(pTexte: string): number | null {
  const lPropre = pTexte.replace(/[\s €]/g, '').replace(',', '.')
  if (lPropre === '') return null
  const lN = Number(lPropre)
  return Number.isFinite(lN) ? Math.round(lN * 100) : null
}

function surSaisie(pE: Event) {
  const lV = (pE.target as HTMLInputElement).value
  if (props.type === 'montant') { lTexteMontant.value = lV; emit('update:modelValue', parseMontant(lV)); return }
  if (props.type === 'number') { emit('update:modelValue', lV === '' ? null : Number(lV)); return }
  emit('update:modelValue', lV)
}

onMounted(() => { if (props.autofocus) lRef.value?.focus() })
defineExpose({ focus: () => lRef.value?.focus() })
</script>

<template>
  <label class="m-champ" :class="{ 'm-champ--erreur': erreur, 'm-champ--compact': compact }" :for="lId">
    <span v-if="libelle" class="m-champ__libelle t-capitales">{{ libelle }}<i v-if="requis" class="m-champ__requis">*</i></span>
    <span class="m-champ__ligne">
      <slot name="avant" />
      <textarea
        v-if="type === 'textarea'"
        :id="lId" ref="lRef" class="m-champ__saisie" :rows="lignes" :placeholder="placeholder"
        :value="(modelValue as string) ?? ''" @input="surSaisie" @blur="emit('blur')"
      />
      <input
        v-else
        :id="lId" ref="lRef" class="m-champ__saisie"
        :type="type === 'montant' ? 'text' : type"
        :inputmode="type === 'montant' ? 'decimal' : undefined"
        :placeholder="placeholder" :min="min" :max="max" :autocomplete="autocomplete" :list="liste"
        :value="type === 'montant' ? lTexteMontant : (modelValue ?? '')"
        @input="surSaisie" @blur="emit('blur')" @keydown.enter="emit('valider')"
      >
      <span v-if="type === 'montant'" class="m-champ__unite">€</span>
      <slot name="apres" />
    </span>
    <span v-if="erreur" class="m-champ__note m-champ__note--erreur">{{ erreur }}</span>
    <span v-else-if="aide" class="m-champ__note">{{ aide }}</span>
  </label>
</template>

<style scoped>
.m-champ { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.m-champ__requis { font-style: normal; color: var(--brique); margin-left: 3px; }
.m-champ__ligne {
  display: flex; align-items: center; gap: 8px;
  border-bottom: 1px solid var(--lin-fonce);
  transition: border-color var(--transition), box-shadow var(--transition);
}
.m-champ__ligne:focus-within { border-color: var(--brun); box-shadow: 0 1px 0 0 var(--brun); }
.m-champ__saisie {
  flex: 1; min-width: 0; border: 0; outline: 0; background: transparent;
  font: inherit; font-size: 15px; color: var(--encre);
  padding: 8px 0 7px; resize: vertical;
}
.m-champ__saisie:focus-visible { outline: none; } /* le filet sous la ligne marque déjà le focus */
.m-champ__saisie::placeholder { color: var(--sable); font-style: italic; font-family: var(--f-titre); font-size: 16px; }
.m-champ--compact .m-champ__saisie { padding: 4px 0 3px; font-size: 14px; }
.m-champ__saisie[type='date'], .m-champ__saisie[type='time'] { font-variant-numeric: tabular-nums; }
.m-champ__unite { color: var(--terre); font-family: var(--f-titre); font-size: 17px; }
.m-champ__note { font-size: 12px; color: var(--terre); }
.m-champ__note--erreur { color: var(--brique); }
.m-champ--erreur .m-champ__ligne { border-color: var(--brique); }
textarea.m-champ__saisie { line-height: 1.5; }
</style>
