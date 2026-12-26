<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Tri et filtres des traiteurs. Les cases se cumulent : on ne garde que ceux qui répondent à tout.
import type { CocheTraiteur, FiltresTraiteurs } from '~/composables/mariage/useTraiteursMariage'
import { FORMATS, STATUTS_TRAITEUR, filtresVierges } from '~/composables/mariage/useTraiteursMariage'
defineProps<{ tris: { valeur: string; libelle: string }[]; montres: number; total: number }>()
const lF = defineModel<FiltresTraiteurs>({ required: true })
const lTri = defineModel<string>('tri', { required: true })
const mCoches: { valeur: CocheTraiteur; libelle: string }[] = [
  { valeur: 'materiel', libelle: 'A son matériel' }, { valeur: 'nappes', libelle: 'Nappes' }, { valeur: 'vaisselle', libelle: 'Vaisselle' }, { valeur: 'decoration', libelle: 'Décoration' }, { valeur: 'serveurs', libelle: 'Serveurs' },
  { valeur: 'souple', libelle: 'S’adapte à nos envies' }, { valeur: 'dejaVenu', libelle: 'Déjà venu au château' }, { valeur: 'prixConnu', libelle: 'Prix connu' }, { valeur: 'coeur', libelle: 'Coups de cœur' },
]
const mPrix = [50, 60, 70, 80, 90, 100, 120].map((pP) => ({ valeur: pP * 100, libelle: `${pP} € au plus` }))
const mRoutes = [{ valeur: 30, libelle: '30 min au plus' }, { valeur: 45, libelle: '45 min au plus' }, { valeur: 60, libelle: '1 h au plus' }, { valeur: 75, libelle: '1 h 15 au plus' }]
const lActifs = computed(() => lF.value.coches.length + [lF.value.prixMax, lF.value.format, lF.value.statut, lF.value.dureeMax].filter((pV) => pV != null).length)
const lDeplie = ref(false)
function changer(pModif: Partial<FiltresTraiteurs>) { lF.value = { ...lF.value, ...pModif } }
function cocher(pC: CocheTraiteur) { changer({ coches: lF.value.coches.includes(pC) ? lF.value.coches.filter((pX) => pX !== pC) : [...lF.value.coches, pC] }) }
</script>

<template>
  <section class="fil feuillet" aria-label="Trier et filtrer">
    <div class="fil__haut">
      <label class="fil__cherche"><MIcone nom="recherche" :taille="16" /><input :value="lF.texte" type="search" placeholder="Un nom, une ville, un plat…" aria-label="Chercher un traiteur" @input="changer({ texte: ($event.target as HTMLInputElement).value })"></label>
      <MListe v-model="lTri" :options="tris" libelle="Trier par" compact class="fil__tri" />
      <button type="button" class="fil__plus seulement-mobile" :aria-expanded="lDeplie" @click="lDeplie = !lDeplie"><MIcone nom="filtre" :taille="16" />Filtrer<sup v-if="lActifs">{{ lActifs }}</sup></button>
    </div>
    <div class="fil__reste" :class="{ 'fil__reste--deplie': lDeplie }">
      <div class="fil__listes">
        <MListe :model-value="lF.prixMax" :options="mPrix" vide="Peu importe" libelle="Coût par personne" compact @update:model-value="(pV) => changer({ prixMax: pV })" />
        <MListe :model-value="lF.format" :options="FORMATS" vide="Tous" libelle="Type de repas" compact @update:model-value="(pV) => changer({ format: pV })" />
        <MListe :model-value="lF.dureeMax" :options="mRoutes" vide="Peu importe" libelle="Du château" compact @update:model-value="(pV) => changer({ dureeMax: pV })" />
        <MListe :model-value="lF.statut" :options="STATUTS_TRAITEUR.filter((pS) => pS.valeur !== 'ecarte')" vide="Toutes les étapes" libelle="Où en est-on" compact @update:model-value="(pV) => changer({ statut: pV })" />
      </div>
      <div class="fil__coches" role="group" aria-label="Ce qu’il apporte">
        <MCase v-for="lC in mCoches" :key="lC.valeur" :model-value="lF.coches.includes(lC.valeur)" @update:model-value="cocher(lC.valeur)">{{ lC.libelle }}</MCase>
      </div>
    </div>
    <p class="fil__compte"><span>{{ montres === total ? pluriel(total, 'traiteur') : `${montres} sur ${pluriel(total, 'traiteur')}` }}</span><button v-if="lActifs || lF.texte" type="button" @click="lF = filtresVierges()">Tout effacer</button></p>
  </section>
</template>

<style scoped>
.fil { display: flex; flex-direction: column; gap: 16px; margin-bottom: 18px; padding: 16px 20px 12px; }
.fil__haut { display: flex; align-items: flex-end; gap: 26px; }
.fil__cherche { flex: 1; min-width: 0; display: flex; align-items: center; gap: 9px; border-bottom: 1px solid var(--lin-fonce); color: var(--terre); }
.fil__cherche:focus-within { border-color: var(--brun); }
.fil__cherche input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font: inherit; padding: 6px 0; color: var(--encre); }
.fil__cherche input::placeholder { color: var(--sable); opacity: 1; }
.fil__tri { width: 220px; flex-shrink: 0; }
.fil__reste { display: flex; flex-direction: column; gap: 16px; }
.fil__listes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px 26px; }
.fil__coches { display: flex; flex-wrap: wrap; gap: 10px 22px; font-size: 14px; }
.fil__compte { display: flex; align-items: center; gap: 16px; padding-top: 8px; border-top: 1px dashed var(--lin); font-size: 13.5px; color: var(--terre); }
.fil__compte button { padding: 4px 0; background: none; border: 0; font: inherit; color: var(--brun); text-decoration: underline; text-underline-offset: 3px; }
.fil__plus { align-items: center; gap: 7px; padding: 7px 12px; background: none; border: 1px solid var(--lin-fonce); border-radius: var(--r); font: inherit; font-size: 14px; color: var(--brun); }
@media (max-width: 720px) {
  .fil { padding: 14px 14px 10px; }
  .fil__haut { flex-wrap: wrap; gap: 14px; }
  .fil__cherche { flex-basis: 100%; }
  .fil__tri { flex: 1; width: auto; }
  .fil__plus { display: inline-flex; }
  .fil__reste { display: none; }
  .fil__reste--deplie { display: flex; }
  .fil__listes { grid-template-columns: 1fr 1fr; }
  .fil__coches { gap: 14px 20px; }
}
</style>
