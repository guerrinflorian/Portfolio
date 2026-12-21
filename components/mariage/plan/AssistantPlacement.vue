<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Assistant de placement : propose d'asseoir les invités restants (foyers ensemble, par côté puis par type),
// montre le résultat avant d'appliquer — combien seront assis, foyers séparés, personnes sans place — puis
// applique tout en une seule requête (la page s'en charge, avec « Annuler »).
import type { Invite } from '~/composables/mariage/useInvitesMariage'
import type { TableMariage } from '~/composables/mariage/useTablesMariage'
import type { Proposition } from '~/composables/mariage/plan/placementAuto'
import { proposerPlacement } from '~/composables/mariage/plan/placementAuto'

const props = defineProps<{ ouvert: boolean; invites: Invite[]; tables: TableMariage[]; ordreTypes: string[] }>()
const emit = defineEmits<{ fermer: []; appliquer: [pP: Proposition]; ajouterTable: [pPlaces: number] }>()
const lAvecPeutEtre = defineModel<boolean>('avecPeutEtre', { default: false })
const lHonneurDeCote = ref(true)

const lP = computed(() => (props.ouvert ? proposerPlacement(props.invites, props.tables, { avecPeutEtre: lAvecPeutEtre.value, honneurDeCote: lHonneurDeCote.value, ordreTypes: props.ordreTypes }) : null))
const lMariesEnAttente = computed(() => props.invites.filter((pI) => pI.estMarie && pI.tableId == null))
const lManque = computed(() => lP.value?.restants.length ?? 0)
</script>

<template>
  <MFenetre :ouvert="ouvert" titre="Placer automatiquement" :largeur="600" @fermer="emit('fermer')">
    <div v-if="lP" class="ap">
      <p class="ap__intro">
        Le carnet assoit ceux qui attendent une place en gardant chaque foyer à la même table, côte à côte,
        et en réunissant les invités d’un même côté et d’un même type ; les témoins rejoignent la table d’honneur.
        Rien n’est enregistré avant votre accord.
      </p>
      <div class="ap__options">
        <MCase v-model="lAvecPeutEtre">Inclure les « peut-être »</MCase>
        <MCase v-model="lHonneurDeCote">Table d’honneur : mariés et témoins seulement</MCase>
      </div>

      <div v-if="!lP.candidats" class="ap__vide t-italique">Personne n’attend de place : tout le monde est déjà assis.</div>
      <template v-else>
        <dl class="ap__bilan">
          <div><dt>Attendent une place</dt><dd>{{ lP.candidats }}</dd></div>
          <div class="ap__bilan--fort"><dt>Seront assis</dt><dd>{{ lP.affectations.length }}</dd></div>
          <div v-if="lP.foyersEnsemble"><dt>Foyers gardés ensemble</dt><dd>{{ lP.foyersEnsemble }}</dd></div>
        </dl>
        <p v-if="lP.maries" class="ap__note ap__note--sauge"><MIcone nom="anneaux" :taille="15" /> Les mariés prennent les places centrales de la table d’honneur.</p>
        <p v-if="lP.temoinsHonneur" class="ap__note"><MIcone nom="temoin" :taille="15" /> {{ lP.temoinsHonneur > 1 ? `Les ${lP.temoinsHonneur} témoins sont assis` : 'Le témoin est assis' }} à la table d’honneur, près des mariés.</p>
        <p v-if="!lP.maries && lMariesEnAttente.length && lP.affectations.some((pA) => lMariesEnAttente.some((pI) => pI.id === pA.inviteId))" class="ap__note">
          <MIcone nom="info" :taille="15" /> Pas de place au centre d’une table d’honneur : les mariés sont assis ensemble à une autre table.
        </p>
        <p v-for="lE in lP.foyersEclates" :key="lE.foyer" class="ap__note ap__note--ocre">
          <MIcone nom="alerte" :taille="15" /> « {{ lE.foyer }} » est trop nombreux pour une seule table : réparti sur {{ lE.tables.join(' et ') }}.
        </p>
        <div v-if="lManque" class="ap__note ap__note--brique">
          <MIcone nom="alerte" :taille="15" />
          <span class="pousse">{{ lManque }} {{ lManque > 1 ? 'personnes restent' : 'personne reste' }} sans place ({{ lP.restants.slice(0, 4).map((pI) => pI.prenom).join(', ') }}{{ lManque > 4 ? '…' : '' }}).</span>
          <MBouton variante="trait" taille="petit" icone="plus" @click="emit('ajouterTable', Math.min(20, Math.max(8, lManque)))">Ajouter une table de {{ Math.min(20, Math.max(8, lManque)) }}</MBouton>
        </div>

        <ol v-if="lP.parTable.length" class="ap__tables">
          <li v-for="lT in lP.parTable" :key="lT.table.id">
            <span class="ap__table">{{ lT.table.nom }}</span>
            <span class="ap__noms">{{ lT.nouveaux.map((pI) => pI.prenom).join(', ') }}</span>
            <span class="ap__libres">{{ lT.libresApres ? `${lT.libresApres} libre${lT.libresApres > 1 ? 's' : ''}` : 'complète' }}</span>
          </li>
        </ol>
      </template>
    </div>
    <template #pied>
      <MBouton variante="trait" @click="emit('fermer')">Annuler</MBouton>
      <MBouton icone="baguette" :disabled="!lP?.affectations.length" @click="lP && emit('appliquer', lP)">
        {{ lP?.affectations.length ? `Placer ${lP.affectations.length} invité${lP.affectations.length > 1 ? 's' : ''}` : 'Rien à placer' }}
      </MBouton>
    </template>
  </MFenetre>
</template>

<style scoped>
.ap { display: flex; flex-direction: column; gap: 14px; color: var(--encre); }
.ap__intro { color: var(--terre); font-size: 14px; }
.ap__options { display: flex; gap: 10px 22px; flex-wrap: wrap; font-size: 14px; }
.ap__vide { font-size: 17px; color: var(--terre); padding: 8px 0; }
.ap__bilan { display: flex; gap: 0; margin: 4px 0 0; border-top: 1px solid var(--lin); border-bottom: 1px solid var(--lin); }
.ap__bilan > div { flex: 1; padding: 10px 12px; border-left: 1px solid var(--lin); display: flex; flex-direction: column-reverse; gap: 2px; }
.ap__bilan > div:first-child { border-left: 0; padding-left: 0; }
.ap__bilan dt { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--terre); }
.ap__bilan dd { margin: 0; font-family: var(--f-titre); font-size: 30px; font-weight: 500; line-height: 1; font-variant-numeric: lining-nums; }
.ap__bilan--fort dd { color: var(--sauge-fonce); }
.ap__note { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13.5px; color: var(--terre); }
.ap__note .m-icone { flex-shrink: 0; }
.ap__note--sauge { color: var(--sauge-fonce); }
.ap__note--ocre { color: #7a5a22; }
.ap__note--brique { color: var(--brique); }
.ap__tables { list-style: none; margin: 0; padding: 0; max-height: 240px; overflow-y: auto; border-top: 1px dotted var(--lin-fonce); }
.ap__tables li { display: grid; grid-template-columns: 120px 1fr auto; gap: 12px; align-items: baseline; padding: 7px 0; border-bottom: 1px dotted var(--lin); font-size: 13.5px; }
.ap__table { font-family: var(--f-titre); font-style: italic; font-size: 16px; }
.ap__noms { color: var(--encre); }
.ap__libres { font-size: 12px; color: var(--terre); white-space: nowrap; }
@media (max-width: 520px) {
  .ap__tables li { grid-template-columns: 1fr auto; }
  .ap__noms { grid-column: 1 / -1; grid-row: 2; }
  .ap__bilan dd { font-size: 24px; }
}
</style>
