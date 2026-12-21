<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Textes » : formules, prénoms, message, mentions, remerciements, programme de la journée.
// Date, heure et lieux viennent des Réglages (partagés avec tout le carnet) : rappelés ici, pas édités.
import { composerFairePart, type FairePart, type MariagePourFairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; mariage: MariagePourFairePart }>()
const lC = computed(() => composerFairePart(props.fp, props.mariage))

const mAnnonces = ['Avec la joie de leurs familles', 'Ont la joie de vous annoncer leur mariage', 'Entourés de leurs familles', 'Parce que l’amour se fête à plusieurs']
const mInvitations = ['vous invitent à célébrer leur mariage', 'seraient heureux de vous compter parmi eux', 'vous convient à la célébration de leur union', 'se marient, et voudraient vous y voir']

const lLieux = computed(() => [{ valeur: null, libelle: 'Sans lieu' }, ...props.mariage.lieux.map((pL) => ({ valeur: pL.id, libelle: pL.nom ? `${pL.titre} — ${pL.nom}` : `${pL.titre} (à préciser)` }))])
function ajouterEtape() {
  props.fp.programme.push({ id: `p-${Date.now().toString(36)}`, titre: '', heure: '', lieuId: props.mariage.lieux[props.mariage.lieux.length - 1]?.id ?? null, note: '' })
}
function deplacer(pI: number, pD: number) {
  const lP = props.fp.programme; const lJ = pI + pD
  if (lJ < 0 || lJ >= lP.length) return
  ;[lP[pI], lP[lJ]] = [lP[lJ], lP[pI]]
}
</script>

<template>
  <div class="fpx">
    <section class="fpx-rappel">
      <p class="t-capitales">Depuis les réglages</p>
      <p class="fpx-rappel__ligne"><MIcone nom="calendrier" :taille="15" />{{ lC.date.complete }}<template v-if="lC.heureCourte"> · {{ lC.heureCourte }}</template></p>
      <p class="fpx-rappel__ligne" :class="{ 'fpx-rappel__vide': !lC.lieu.connu }"><MIcone nom="lieu" :taille="15" />{{ lC.lieu.nom }}</p>
      <p class="fpx-rappel__ligne" :class="{ 'fpx-rappel__vide': !lC.dateLimite }"><MIcone nom="horloge" :taille="15" /><FairePartTexte :texte="lC.dateLimite ? `Réponses jusqu’au ${lC.dateLimite}` : 'Pas de date limite de réponse'" /></p>
      <NuxtLink to="/mariage/reglages" class="fpx-rappel__lien">Modifier la date, l’heure et les lieux</NuxtLink>
    </section>

    <section class="fpx-bloc">
      <h3 class="fpx-titre">Le recto</h3>
      <MChamp v-model="fp.textes.annonce" libelle="Formule d’annonce" placeholder="Laisser vide pour ne rien écrire" />
      <div class="fpx-suggestions"><button v-for="lS in mAnnonces" :key="lS" type="button" @click="fp.textes.annonce = lS">{{ lS }}</button></div>
      <div class="grille-2">
        <MChamp v-model="fp.textes.prenom1" libelle="Premier prénom" :placeholder="mariage.maries?.prenom1" />
        <MChamp v-model="fp.textes.prenom2" libelle="Second prénom" :placeholder="mariage.maries?.prenom2" />
      </div>
      <MChamp v-model="fp.textes.monogramme" libelle="Initiales du monogramme" :placeholder="`${lC.monogramme[0]} & ${lC.monogramme[1]}`" aide="Sur la carte, le cachet de cire et l’enveloppe." />
      <MChamp v-model="fp.textes.invitation" type="textarea" :lignes="2" libelle="Phrase d’invitation" />
      <div class="fpx-suggestions"><button v-for="lS in mInvitations" :key="lS" type="button" @click="fp.textes.invitation = lS">{{ lS }}</button></div>
    </section>

    <section class="fpx-bloc">
      <h3 class="fpx-titre">Le verso</h3>
      <MChamp v-model="fp.textes.message" type="textarea" :lignes="3" libelle="Message personnel" aide="Au verso et sur la page en ligne." />
      <MChamp v-model="fp.textes.mentionReponse" libelle="Mention de réponse" aide="{date} sera remplacé par la date limite." />
      <MChamp v-model="fp.textes.mentionSansDate" libelle="Mention sans date limite" />
    </section>

    <section class="fpx-bloc">
      <div class="ligne"><h3 class="fpx-titre pousse">Le programme</h3><MBouton variante="discret" taille="petit" icone="plus" @click="ajouterEtape">Étape</MBouton></div>
      <p class="fpx-aide">Au verso et sur la page en ligne. Sans heure, celle du lieu est reprise pour la première étape qui s’y tient.</p>
      <ol class="fpx-etapes">
        <li v-for="(lE, lI) in fp.programme" :key="lE.id" class="fpx-etape">
          <div class="fpx-etape__ligne">
            <MChamp v-model="lE.titre" compact placeholder="Vin d’honneur" class="pousse" />
            <MChamp v-model="lE.heure" type="time" compact class="fpx-etape__heure" />
          </div>
          <div class="fpx-etape__ligne">
            <MListe v-model="lE.lieuId" :options="lLieux" compact class="pousse" />
            <MBoutonIcone icone="chevronH" titre="Monter" :taille="30" :disabled="lI === 0" @click="deplacer(lI, -1)" />
            <MBoutonIcone icone="chevronB" titre="Descendre" :taille="30" :disabled="lI === fp.programme.length - 1" @click="deplacer(lI, 1)" />
            <MBoutonIcone icone="poubelle" titre="Retirer l’étape" :taille="30" danger @click="fp.programme.splice(lI, 1)" />
          </div>
          <MChamp v-model="lE.note" compact placeholder="Une précision (facultatif) : tenue, parking, navette…" />
        </li>
      </ol>
    </section>

    <section class="fpx-bloc">
      <h3 class="fpx-titre">L’enveloppe et les remerciements</h3>
      <MChamp v-model="fp.textes.destinataire" libelle="Sur l’enveloppe" aide="{prenom} sera remplacé par le prénom de l’invité." />
      <MChamp v-model="fp.textes.merciPresent" type="textarea" :lignes="2" libelle="Remerciement, s’il vient" />
      <MChamp v-model="fp.textes.merciAbsent" type="textarea" :lignes="2" libelle="Remerciement, s’il ne peut pas venir" />
    </section>
  </div>
</template>

<style scoped>
.fpx { display: flex; flex-direction: column; gap: 30px; }
.fpx-rappel { padding: 14px 16px; background: var(--papier-clair); border: 1px dashed var(--lin-fonce); border-radius: var(--r); display: flex; flex-direction: column; gap: 4px; }
.fpx-rappel p { margin: 0; }
.fpx-rappel .t-capitales { margin-bottom: 4px; }
.fpx-rappel__ligne { display: flex; align-items: center; gap: 8px; font-size: 14px; }
.fpx-rappel__ligne .m-icone { color: var(--sauge-fonce); }
.fpx-rappel__vide { color: var(--terre); font-style: italic; }
.fpx-rappel__lien { margin-top: 4px; font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--brun); }
.fpx-bloc { display: flex; flex-direction: column; gap: 16px; }
.fpx-titre { margin: 0; font-family: var(--f-titre); font-weight: 500; font-size: 21px; padding-bottom: 6px; border-bottom: 1px dashed var(--lin); }
.fpx-aide { margin: -8px 0 0; font-size: 12.5px; color: var(--terre); }
.fpx-suggestions { display: flex; flex-wrap: wrap; gap: 4px 6px; margin-top: -10px; }
.fpx-suggestions button { background: none; border: 0; padding: 3px 0; margin-right: 8px; font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--terre); text-decoration: underline dotted var(--lin-fonce); text-underline-offset: 4px; }
.fpx-suggestions button:hover { color: var(--encre); text-decoration-color: var(--brun); }
.fpx-etapes { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.fpx-etape { display: flex; flex-direction: column; gap: 6px; padding: 12px 0; border-bottom: 1px solid var(--lin); }
.fpx-etape:first-child { border-top: 1px solid var(--lin); }
.fpx-etape__ligne { display: flex; align-items: flex-end; gap: 6px; }
.fpx-etape__heure { width: 104px; }
</style>
