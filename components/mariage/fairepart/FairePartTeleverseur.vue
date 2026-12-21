<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Téléversement d'une image du faire-part (POST /admin/medias, champ `fichier`), avec glisser-déposer.
// v-model : ImageFairePart | null. Un clic sur l'aperçu place le point d'intérêt (cadrage) si `cadrage`.
import type { ImageFairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{
  modelValue: ImageFairePart | null
  libelle: string
  aide?: string
  cadrage?: boolean
  opacite?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [pV: ImageFairePart | null] }>()

const lApi = useApiMariage()
const { erreur } = useToast()
const lSurvol = ref(false)
const lEnCours = ref(false)
const lEntree = ref<HTMLInputElement | null>(null)
const lId = useId()
const mFormats = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

async function envoyer(pFichier: File) {
  if (!mFormats.includes(pFichier.type)) {
    erreur(new Error(/hei[cf]/i.test(pFichier.type + pFichier.name) ? 'Format non pris en charge : exportez la photo en JPEG.' : 'Format non pris en charge : JPEG, PNG, WebP ou AVIF.'))
    return
  }
  if (pFichier.size > 15 * 1024 * 1024) { erreur(new Error('Image trop lourde : 15 Mo au maximum.')); return }
  const lForm = new FormData()
  lForm.append('fichier', pFichier)
  lEnCours.value = true
  try {
    const lR = await lApi.appel<{ id: string; url: string; largeur: number; hauteur: number }>('/admin/medias', { method: 'POST', body: lForm })
    emit('update:modelValue', { id: lR.id, url: lR.url, largeur: lR.largeur, hauteur: lR.hauteur, x: 50, y: 50, opacite: props.modelValue?.opacite ?? 1 })
  } catch (pErr: any) {
    if (pErr?.statut === 415) erreur(new Error('Format non pris en charge : exportez la photo en JPEG.'))
    else if (pErr?.statut === 413) erreur(new Error('Image trop lourde : 15 Mo au maximum.'))
    else erreur(pErr)
  } finally { lEnCours.value = false }
}
function surDepot(pE: DragEvent) {
  lSurvol.value = false
  const lF = pE.dataTransfer?.files?.[0]
  if (lF) envoyer(lF)
}
function surChoix(pE: Event) {
  const lF = (pE.target as HTMLInputElement).files?.[0]
  if (lF) envoyer(lF)
  ;(pE.target as HTMLInputElement).value = ''
}
function placer(pE: MouseEvent) {
  if (!props.cadrage || !props.modelValue) return
  const lB = (pE.currentTarget as HTMLElement).getBoundingClientRect()
  const lX = Math.round(((pE.clientX - lB.left) / lB.width) * 100)
  const lY = Math.round(((pE.clientY - lB.top) / lB.height) * 100)
  emit('update:modelValue', { ...props.modelValue, x: Math.min(100, Math.max(0, lX)), y: Math.min(100, Math.max(0, lY)) })
}
function changerOpacite(pV: number) { if (props.modelValue) emit('update:modelValue', { ...props.modelValue, opacite: pV }) }
</script>

<template>
  <div class="fpt">
    <div class="fpt__tete">
      <p class="t-capitales">{{ libelle }}</p>
      <p v-if="aide" class="fpt__aide">{{ aide }}</p>
    </div>

    <div
      class="fpt__zone" :class="{ 'fpt__zone--survol': lSurvol, 'fpt__zone--pleine': modelValue, 'fpt__zone--charge': lEnCours }"
      @dragover.prevent="lSurvol = true" @dragleave="lSurvol = false" @drop.prevent="surDepot"
    >
      <template v-if="modelValue">
        <button type="button" class="fpt__apercu" :class="{ 'fpt__apercu--cadrage': cadrage }" :title="cadrage ? 'Cliquez sur le point à garder au centre' : undefined" @click="placer">
          <img :src="modelValue.url" alt="" :style="{ objectPosition: `${modelValue.x ?? 50}% ${modelValue.y ?? 50}%` }">
          <i v-if="cadrage" class="fpt__mire" :style="{ left: `${modelValue.x ?? 50}%`, top: `${modelValue.y ?? 50}%` }" aria-hidden="true" />
        </button>
        <div class="fpt__actions">
          <MBouton variante="trait" taille="petit" icone="televerser" :charge="lEnCours" @click="lEntree?.click()">Remplacer</MBouton>
          <MBouton variante="discret" taille="petit" icone="croix" @click="emit('update:modelValue', null)">Retirer</MBouton>
        </div>
        <p v-if="cadrage" class="fpt__aide">Touchez l’image pour choisir le point qui reste visible au recadrage.</p>
      </template>
      <label v-else class="fpt__vide" :for="lId">
        <MIcone nom="image" :taille="26" />
        <span class="fpt__vide-titre">{{ lEnCours ? 'Envoi en cours…' : 'Déposez une image ici' }}</span>
        <span class="fpt__aide">ou <u>choisissez un fichier</u> · JPEG, PNG, WebP · 15 Mo max.</span>
      </label>
      <input :id="lId" ref="lEntree" type="file" class="fpt__natif" accept="image/jpeg,image/png,image/webp,image/avif" @change="surChoix">
    </div>

    <label v-if="opacite && modelValue" class="fpt__opacite">
      <span class="t-capitales">Intensité</span>
      <input type="range" min="0.1" max="1" step="0.05" :value="modelValue.opacite ?? 1" @input="changerOpacite(Number(($event.target as HTMLInputElement).value))">
      <span class="fpt__valeur">{{ Math.round((modelValue.opacite ?? 1) * 100) }} %</span>
    </label>
  </div>
</template>

<style scoped>
.fpt { display: flex; flex-direction: column; gap: 10px; }
.fpt__tete p { margin: 0; }
.fpt__aide { margin: 2px 0 0; font-size: 12.5px; color: var(--terre); }
.fpt__zone { position: relative; border: 1px dashed var(--lin-fonce); border-radius: var(--r); background: var(--papier-clair); transition: border-color var(--transition), background var(--transition); }
.fpt__zone--survol { border-color: var(--sauge-fonce); background: var(--sauge-pale); }
.fpt__zone--pleine { border-style: solid; border-color: var(--lin); padding: 10px; display: flex; flex-direction: column; gap: 10px; }
.fpt__zone--charge { opacity: 0.7; }
.fpt__vide { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 26px 16px; text-align: center; cursor: pointer; color: var(--terre); }
.fpt__vide-titre { font-family: var(--f-titre); font-style: italic; font-size: 18px; color: var(--encre); }
.fpt__natif { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.fpt__apercu { position: relative; display: block; padding: 0; border: 0; background: var(--papier-fonce); height: 170px; overflow: hidden; border-radius: 1px; cursor: default; }
.fpt__apercu--cadrage { cursor: crosshair; }
.fpt__apercu img { width: 100%; height: 100%; object-fit: cover; display: block; }
.fpt__mire { position: absolute; width: 22px; height: 22px; margin: -11px 0 0 -11px; border: 1.5px solid #faf6ee; border-radius: 50%; box-shadow: 0 0 0 1px rgba(51, 37, 27, 0.5); pointer-events: none; }
.fpt__mire::after { content: ''; position: absolute; inset: 8px; background: #faf6ee; border-radius: 50%; }
.fpt__actions { display: flex; gap: 6px; flex-wrap: wrap; }
.fpt__opacite { display: flex; align-items: center; gap: 12px; }
.fpt__opacite input { flex: 1; accent-color: var(--brun); }
.fpt__valeur { font-size: 13px; color: var(--terre); width: 44px; text-align: right; }
</style>
