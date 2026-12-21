<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Panneau des nouvelles : qui a répondu, qui a ouvert son faire-part, ce que l'autre a modifié.

const props = defineProps<{ ouvert: boolean }>()
const emit = defineEmits<{ fermer: [] }>()
const { elements, nonLus, charger, toutLu } = useActiviteMariage()
const lFiltre = ref<'tout' | 'reponse' | 'modif'>('tout')

watch(() => props.ouvert, async (pO) => { if (pO) { await charger() } else if (nonLus.value) toutLu() })

const lListe = computed(() => elements.value.filter((pE) => lFiltre.value === 'tout' || (lFiltre.value === 'reponse' ? pE.sorte !== 'modif' : pE.sorte === 'modif')))
const mSignes: Record<string, string> = { reponse: 'enveloppeOuverte', vu: 'oeil', modif: 'crayon' }
function ouvrir(pE: ElementActivite) {
  if (pE.inviteId) { emit('fermer'); navigateTo({ path: '/mariage/invites', query: { fiche: pE.inviteId } }) }
}
</script>

<template>
  <MTiroir :ouvert="ouvert" titre="Nouvelles" surtitre="Du côté des invités" :largeur="420" @fermer="emit('fermer')">
    <MSegment
      v-model="lFiltre"
      :options="[{ valeur: 'tout', libelle: 'Tout' }, { valeur: 'reponse', libelle: 'Invités' }, { valeur: 'modif', libelle: 'Entre nous' }]"
      style="margin-bottom: 8px"
    />
    <MVide v-if="!lListe.length" titre="Rien de neuf pour l'instant" texte="Les réponses des invités et vos modifications apparaîtront ici." />
    <ol class="m-fil">
      <li v-for="lE in lListe" :key="lE.id" class="m-fil__el" :class="{ 'm-fil__el--nouveau': !lE.lu, 'm-fil__el--lien': lE.inviteId }" @click="ouvrir(lE)">
        <span class="m-fil__signe" :class="`m-fil__signe--${lE.sorte}`"><MIcone :nom="mSignes[lE.sorte] ?? 'points'" :taille="15" /></span>
        <span class="pousse">
          <span class="m-fil__texte">{{ lE.message }}</span>
          <span class="m-fil__quand">{{ depuis(lE.creeLe) }}</span>
        </span>
      </li>
    </ol>
  </MTiroir>
</template>

<style scoped>
.m-fil { list-style: none; padding: 0; margin: 0; }
.m-fil__el { display: flex; gap: 12px; padding: 13px 4px; border-bottom: 1px solid var(--lin); }
.m-fil__el--lien { cursor: pointer; }
.m-fil__el--lien:hover { background: var(--papier-clair); }
.m-fil__signe { width: 30px; height: 30px; flex-shrink: 0; display: grid; place-items: center; border: 1px solid var(--lin-fonce); border-radius: 50%; color: var(--terre); }
.m-fil__signe--reponse { color: var(--sauge-fonce); border-color: var(--sauge); background: var(--sauge-pale); }
.m-fil__texte { display: block; font-size: 14px; line-height: 1.4; }
.m-fil__quand { display: block; font-size: 12px; color: var(--sable); margin-top: 2px; }
.m-fil__el--nouveau .m-fil__texte { font-weight: 500; }
.m-fil__el--nouveau .m-fil__quand { color: var(--sauge-fonce); }
</style>
