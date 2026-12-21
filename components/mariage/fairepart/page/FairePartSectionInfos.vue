<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Page invité · infos pratiques : hébergement (adresses), transport et parking, tenue (avec la palette suggérée),
// enfants, témoins à contacter. Chaque fiche n'apparaît que si elle a un contenu.
import { typo, type FairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart }>()
const lS = computed(() => props.fp.page.infos)
const lHotels = computed(() => lS.value.hebergementLiens.filter((pL) => pL.nom.trim()))
const lTemoins = computed(() => lS.value.temoins.filter((pT) => pT.nom.trim()))
const lFiches = computed(() => [
  { id: 'hebergement', titre: 'Hébergement', icone: 'accueil', visible: !!(lS.value.hebergement.trim() || lHotels.value.length) },
  { id: 'transport', titre: 'Transport & parking', icone: 'lieu', visible: !!lS.value.transport.trim() },
  { id: 'tenue', titre: 'Tenue', icone: 'coeur', visible: !!(lS.value.dressCode.trim() || lS.value.dressCodeCouleurs.length) },
  { id: 'enfants', titre: 'Les enfants', icone: 'invites', visible: !!lS.value.enfants.trim() },
  { id: 'temoins', titre: 'Nos témoins', icone: 'telephone', visible: !!(lTemoins.value.length) },
].filter((pF) => pF.visible))
const tel = (pT: string) => `tel:${pT.replace(/[^\d+]/g, '')}`
</script>

<template>
  <section class="fpp-section fpp-section--large fpin">
    <p class="fpp-surtitre">Bon à savoir</p>
    <h2 class="fpp-titre">{{ lS.titre }}</h2>
    <div class="fpin__grille">
      <article v-for="lF in lFiches" :key="lF.id" class="fpin__fiche" :class="`fpin__fiche--${lF.id}`">
        <h3 class="fpp-etiquette-titre"><MIcone :nom="lF.icone" :taille="15" />{{ lF.titre }}</h3>

        <template v-if="lF.id === 'hebergement'">
          <p v-if="lS.hebergement" class="fpp-texte">{{ typo(lS.hebergement) }}</p>
          <ul v-if="lHotels.length" class="fpin__adresses">
            <li v-for="lH in lHotels" :key="lH.id">
              <component :is="lH.url ? 'a' : 'span'" :href="lH.url || undefined" :target="lH.url ? '_blank' : undefined" :rel="lH.url ? 'noopener' : undefined" class="fpin__adresse">
                <span class="fpin__nom">{{ lH.nom }}</span>
                <span v-if="lH.detail" class="fpin__detail">{{ lH.detail }}</span>
                <MIcone v-if="lH.url" nom="fleche" :taille="14" class="fpin__fleche" />
              </component>
            </li>
          </ul>
        </template>
        <p v-else-if="lF.id === 'transport'" class="fpp-texte">{{ typo(lS.transport) }}</p>
        <template v-else-if="lF.id === 'tenue'">
          <p v-if="lS.dressCode" class="fpp-texte">{{ typo(lS.dressCode) }}</p>
          <div v-if="lS.dressCodeCouleurs.length" class="fpin__palette" role="list" aria-label="Couleurs suggérées">
            <span v-for="lC in lS.dressCodeCouleurs" :key="lC" role="listitem" class="fpin__pastille" :style="{ '--c': lC }" :title="lC" />
          </div>
        </template>
        <p v-else-if="lF.id === 'enfants'" class="fpp-texte">{{ typo(lS.enfants) }}</p>
        <template v-else-if="lF.id === 'temoins'">
          <p v-if="lS.temoinsTexte" class="fpp-texte">{{ typo(lS.temoinsTexte) }}</p>
          <ul class="fpin__temoins">
            <li v-for="lT in lTemoins" :key="lT.id">
              <p class="fpin__nom">{{ lT.nom }}</p>
              <p v-if="lT.role" class="fpin__detail">{{ lT.role }}</p>
              <p class="fpin__contacts">
                <a v-if="lT.telephone" :href="tel(lT.telephone)" class="fpp-lien"><MIcone nom="telephone" :taille="14" />{{ lT.telephone }}</a>
                <a v-if="lT.email" :href="`mailto:${lT.email}`" class="fpp-lien"><MIcone nom="mail" :taille="14" />Écrire</a>
              </p>
            </li>
          </ul>
        </template>
      </article>
    </div>
  </section>
</template>

<style scoped>
.fpin__grille { margin-top: 30px; display: grid; grid-template-columns: 1fr; }
.fpin__fiche { padding: 22px 0; border-top: 1px dashed var(--lin); }
.fpin__fiche:first-child { border-top: 0; padding-top: 4px; }
@container (min-width: 640px) {
  .fpin__grille { grid-template-columns: 1fr 1fr; column-gap: 44px; }
  .fpin__fiche:nth-child(2) { border-top: 0; padding-top: 4px; }
}
.fpin__adresses { list-style: none; margin: 12px 0 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.fpin__adresse { display: grid; grid-template-columns: 1fr auto; gap: 0 10px; padding: 10px 12px; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); color: var(--encre); text-decoration: none; }
a.fpin__adresse:hover { border-color: var(--lin-fonce); }
.fpin__nom { margin: 0; font-family: var(--f-titre); font-style: italic; font-size: 19px; line-height: 1.2; }
.fpin__detail { margin: 0; grid-column: 1; font-size: 13px; color: var(--terre); }
.fpin__fleche { grid-column: 2; grid-row: 1 / span 2; align-self: center; color: var(--brun); }
.fpin__palette { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
.fpin__pastille { width: 34px; height: 34px; border-radius: 50%; background: var(--c); box-shadow: inset 0 0 0 1px rgba(51, 37, 27, 0.12), 0 1px 0 rgba(51, 37, 27, 0.08); }
.fpin__pastille:nth-child(even) { transform: translateY(4px); }
.fpin__temoins { list-style: none; margin: 12px 0 0; padding: 0; display: grid; gap: 14px; }
.fpin__temoins p { margin: 0; }
.fpin__contacts { display: flex; flex-wrap: wrap; gap: 4px 16px; }
</style>
