<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Photos d'un traiteur : agrandir, mettre en couverture, retirer, en ajouter (devis en photo, dégustation…).
type Photo = { id: string; url: string }
const props = defineProps<{ photos: Photo[] }>()
const emit = defineEmits<{ changer: [pP: Photo[]] }>()
const lApi = useApiMariage()
const { erreur } = useToast()
const lEntree = ref<HTMLInputElement | null>(null)
const lEnvoi = ref(false)
const lPhoto = ref<string | null>(null)
async function envoyer(pE: Event) {
  const lChamp = pE.target as HTMLInputElement
  const lFichiers = [...(lChamp.files ?? [])]
  lChamp.value = ''
  if (!lFichiers.length) return
  lEnvoi.value = true
  const lNouvelles: Photo[] = []
  for (const lF of lFichiers) {
    const lCorps = new FormData()
    lCorps.append('fichier', lF)
    try { const { id, url } = await lApi.appel('/admin/medias', { method: 'POST', body: lCorps }) as Photo; lNouvelles.push({ id, url }) } catch (pErr) { erreur(pErr) }
  }
  lEnvoi.value = false
  if (lNouvelles.length) emit('changer', [...props.photos, ...lNouvelles])
}
const enCouverture = (pId: string) => emit('changer', [...props.photos].sort((pA, pB) => Number(pB.id === pId) - Number(pA.id === pId)))
</script>

<template>
  <section class="pt">
    <figure v-for="(lP, lI) in photos" :key="lP.id">
      <button type="button" class="pt__photo" title="Agrandir" @click="lPhoto = lP.url"><img :src="lP.url" alt="" loading="lazy"></button>
      <figcaption>
        <span v-if="lI === 0">En couverture</span><button v-else type="button" @click="enCouverture(lP.id)">En couverture</button>
        <button type="button" @click="emit('changer', photos.filter((pP) => pP.id !== lP.id))">Retirer</button>
      </figcaption>
    </figure>
    <button type="button" class="pt__televerser" :disabled="lEnvoi" @click="lEntree?.click()"><MIcone nom="image" :taille="22" />{{ lEnvoi ? 'Envoi…' : 'Ajouter des photos' }}</button>
    <input ref="lEntree" type="file" multiple hidden accept="image/jpeg,image/png,image/webp,image/avif" @change="envoyer">
    <Teleport to="body"><button v-if="lPhoto" type="button" class="carnet pt__plein" aria-label="Fermer la photo" @click="lPhoto = null"><img :src="lPhoto" alt=""></button></Teleport>
  </section>
</template>

<style scoped>
.pt { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.pt figure { margin: 0; }
.pt__photo { display: block; width: 100%; aspect-ratio: 4 / 3; padding: 0; border: 1px solid var(--lin); background: var(--papier-fonce); overflow: hidden; }
.pt__photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pt figcaption { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--sauge-fonce); }
.pt figcaption button { padding: 6px 0; background: none; border: 0; font: inherit; color: var(--terre); text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 2px; }
.pt figcaption span { padding: 6px 0; }
.pt__televerser { align-self: start; width: 100%; min-width: 0; padding: 0; aspect-ratio: 4 / 3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; background: none; border: 1px dashed var(--lin-fonce); border-radius: var(--r); font: inherit; font-size: 13px; color: var(--terre); }
.pt__televerser:hover { border-color: var(--brun); color: var(--encre); }
.pt__plein { position: fixed; inset: 0; z-index: 300; display: grid; place-items: center; padding: 16px; border: 0; background: rgba(51, 37, 27, 0.86); cursor: zoom-out; }
.pt__plein img { max-width: 100%; max-height: calc(100dvh - 32px); object-fit: contain; }
@media (max-width: 720px) { .pt { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
