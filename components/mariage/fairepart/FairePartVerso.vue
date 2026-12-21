<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Verso : programme de la journée, message personnel, et en pied le QR code unique de l'invité
// avec la mention de réponse et l'adresse courte en clair (pour qui préfère la taper).
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; c: FairePartCompose; jeton?: string; qr?: boolean }>()
const { court } = useLienInvitation()
// Sans invité (aperçu du studio), un jeton d'exemple donne un QR réaliste.
// Aucun lieu connu : une seule mention sous le programme, pas une par étape.
const lAuMoinsUnLieu = computed(() => props.c.programme.some((pE) => pE.lieuConnu))
const lJeton = computed(() => props.jeton || 'Exemple00000')
// Si la mention de réponse est déjà imprimée juste au-dessus, la légende ne répète pas la date.
const lLegende = computed(() => (props.c.dateLimite && !props.fp.afficher.mentionReponse
  ? `Scannez pour répondre avant le ${props.c.dateLimite}`
  : 'Scannez ce code pour nous répondre, ou rendez-vous sur'))
</script>

<template>
  <div class="fpv" :class="`fpv--${fp.modele}`">
    <div v-if="fp.modele === 'classique'" class="fpv__cadre" aria-hidden="true" />

    <div class="fpv__corps">
      <header class="fpv__tete">
        <FairePartOrnement :nom="fp.modele === 'botanique' ? 'rameau' : fp.modele === 'gravure' ? 'brin' : 'fleuron'" class="fpv__orne fp-orne-teinte" :trait="0.9" :lavis="fp.modele === 'botanique'" />
        <p class="fpv__mono">{{ c.monogramme[0] }}<i>&amp;</i>{{ c.monogramme[1] }}</p>
      </header>

      <section v-if="fp.afficher.programme && c.programme.length" class="fpv__programme">
        <h2 class="fpv__titre fp-pc fp-pc--fin">Le programme</h2>
        <ol class="fpv__etapes">
          <li v-for="lE in c.programme.slice(0, 5)" :key="lE.id" class="fpv__etape">
            <span class="fpv__heure">{{ lE.heure || '·' }}</span>
            <span class="fpv__quoi">
              <span class="fpv__titre-etape fp-it">{{ lE.titre }}</span>
              <span v-if="lE.lieuNom && (lE.lieuConnu || lAuMoinsUnLieu)" class="fp-pc fpv__lieu" :class="{ 'fp-inconnu': !lE.lieuConnu }">{{ lE.lieuNom }}</span>
              <span v-if="lE.adresse" class="fpv__adresse fp-it">{{ lE.adresse }}</span>
              <span v-if="lE.note" class="fpv__adresse fp-it">{{ lE.note }}</span>
            </span>
          </li>
        </ol>
        <p v-if="!lAuMoinsUnLieu" class="fp-pc fp-inconnu fpv__lieux-attente">Lieux dévoilés prochainement</p>
      </section>
      <section v-else class="fpv__programme fpv__programme--resume">
        <p class="fpv__date-seule">{{ c.date.complete }}</p>
        <p class="fp-pc" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}</p>
      </section>

      <p v-if="fp.afficher.message && c.message" class="fpv__message fp-it">{{ c.message }}</p>

      <footer v-if="qr" class="fpv__reponse">
        <QrInvite :jeton="lJeton" pleine class="fpv__qr" encre="currentColor" />
        <div class="fpv__legende">
          <p v-if="fp.afficher.mentionReponse" class="fpv__mention fp-it"><FairePartTexte :texte="c.mentionReponse" /></p>
          <p class="fp-pc fp-pc--fin fpv__scan"><FairePartTexte :texte="lLegende" /></p>
          <p class="fpv__adresse-courte">{{ court(lJeton) }}</p>
        </div>
      </footer>
      <footer v-else-if="fp.afficher.mentionReponse" class="fpv__reponse fpv__reponse--seule">
        <p class="fpv__mention fp-it"><FairePartTexte :texte="c.mentionReponse" /></p>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.fpv { position: absolute; inset: 0; }
.fpv__cadre { position: absolute; inset: 4.4cqw; border: 0.22cqw solid currentColor; opacity: 0.5; }
.fpv__cadre::after { content: ''; position: absolute; inset: 0.9cqw; border: 0.1cqw solid currentColor; }
.fpv__corps { position: absolute; inset: 10cqw 11cqw 10cqw; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 3cqw; }
.fpv__tete { display: flex; flex-direction: column; align-items: center; gap: 1.6cqw; }
.fpv__orne { width: 30cqw; }
.fpv--gravure .fpv__orne { width: 5cqw; }
.fpv__mono { margin: 0; font-size: 6.4cqw; font-weight: 500; line-height: 1; letter-spacing: 0.02em; }
.fpv__mono i { font-weight: 400; font-size: 0.62em; color: var(--fp-orne); margin: 0 0.6cqw; }

.fpv__programme { width: 100%; display: flex; flex-direction: column; align-items: center; }
.fpv__titre { margin: 0 0 3cqw; font-size: 2.3cqw; }
.fpv__etapes { list-style: none; margin: 0; padding: 0; width: 100%; }
.fpv__etape { display: grid; grid-template-columns: 17cqw 1fr; gap: 0 4.5cqw; align-items: baseline; padding: 2.2cqw 0; text-align: left; }
.fpv__etape + .fpv__etape { border-top: 0.12cqw dotted color-mix(in srgb, currentColor 55%, transparent); }
.fpv__heure { text-align: right; font-size: 5cqw; font-weight: 500; line-height: 1; font-variant-numeric: lining-nums; white-space: nowrap; }
.fpv__quoi { display: flex; flex-direction: column; gap: 0.3cqw; min-width: 0; }
.fpv__titre-etape { font-size: 4.6cqw; line-height: 1.1; }
.fpv__lieu { font-size: 2.05cqw; }
.fpv__adresse { font-size: 3.3cqw; line-height: 1.25; }
.fpv__programme--resume { gap: 2cqw; }
.fpv__lieux-attente { margin: 2.4cqw 0 0; font-size: 2.05cqw; }
.fpv__date-seule { margin: 0; font-size: 5.4cqw; font-style: italic; }
.fpv__programme--resume .fp-pc { margin: 0; }

.fpv__message { margin: 0; font-size: 3.9cqw; line-height: 1.35; max-width: 66cqw; text-wrap: balance; }

.fpv__reponse { width: 100%; display: grid; grid-template-columns: 19cqw 1fr; gap: 4.5cqw; align-items: center; text-align: left; padding-top: 3cqw; border-top: 0.12cqw solid color-mix(in srgb, currentColor 40%, transparent); }
.fpv__reponse--seule { display: block; text-align: center; }
.fpv__qr { width: 19cqw; }
.fpv__legende { display: flex; flex-direction: column; gap: 0.8cqw; }
.fpv__legende p { margin: 0; }
.fpv__mention { font-size: 3.6cqw; line-height: 1.2; }
.fpv__scan { font-size: 1.95cqw; line-height: 1.45; }
.fpv__adresse-courte { font-family: 'Jost', 'Futura', sans-serif; font-size: 2.15cqw; letter-spacing: 0.03em; font-variant-numeric: lining-nums; word-break: break-all; }
</style>
