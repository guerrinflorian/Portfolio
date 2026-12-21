<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Verso : programme de la journée, message, citation, dress code, mot-dièse, et en pied le QR code
// propre à l'invité (cadre, monogramme au centre, couleur au choix) avec l'adresse courte en clair.
// Mises en page : programme · deux colonnes · épuré · citation.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'
import { papierSombre } from '~/composables/mariage/useFairePartStyle'

const props = defineProps<{ fp: FairePart; c: FairePartCompose; jeton?: string; qr?: boolean; peinture: string }>()
const { court } = useLienInvitation()
const lJeton = computed(() => props.jeton || 'Exemple00000')
const lAuMoinsUnLieu = computed(() => props.c.programme.some((pE) => pE.lieuConnu))
const lLegende = computed(() => (props.c.dateLimite && !props.fp.afficher.mentionReponse
  ? `Scannez pour répondre avant le ${props.c.dateLimite}`
  : 'Scannez ce code pour nous répondre, ou rendez-vous sur'))
const lMise = computed(() => props.fp.verso.mise)
const lProgramme = computed(() => (props.fp.afficher.programme ? props.c.programme.slice(0, 5) : []))
const lCitation = computed(() => props.fp.verso.citation === 'verso' && props.c.citation)
// Sur papier sombre, le QR est posé sur une pastille claire (les QR inversés ne sont pas lus par tous les téléphones).
const lSombre = computed(() => papierSombre(props.fp.couleurs.papier))
const lEncreQr = computed(() => (lSombre.value ? props.fp.couleurs.papier : props.fp.verso.qrCouleur === 'accent' ? 'var(--fp-orne)' : 'currentColor'))
const lOrne = computed(() => ({ botanique: 'rameau', gravure: 'brin', provence: 'brin', boheme: 'rameau', aquarelle: 'rameau', mediterranee: 'rameau', lorraine: 'rameau', champetre: 'rameau', artdeco: 'losange' } as Record<string, string>)[props.fp.modele] ?? 'fleuron')
</script>

<template>
  <div class="fpv" :class="[`fpv--${lMise}`, `fpv--${fp.modele}`]">
    <div class="fpv__corps">
      <!-- Tête : monogramme discret (épuré : grand monogramme) -->
      <header class="fpv__tete">
        <template v-if="lMise === 'epure'">
          <div class="fpv__grand-mono"><FairePartMonogramme :fp="fp" :c="c" :peinture="peinture" :variante="fp.monogramme.style === 'aucun' ? 'cercle' : fp.monogramme.style" /></div>
          <span class="fpv__romains">{{ c.date.connue ? c.date.romains : c.date.ligne }}</span>
        </template>
        <template v-else>
          <FairePartSeparateur :sorte="lOrne === 'losange' ? 'losange' : lOrne === 'rameau' || lOrne === 'brin' ? 'brin' : 'fleuron'" :peinture="peinture" />
          <p class="fpv__mono fp-dorable">{{ c.monogramme[0] }}<i>&amp;</i>{{ c.monogramme[1] }}</p>
        </template>
      </header>

      <blockquote v-if="lCitation && lMise === 'citation'" class="fpv__citation-grande fp-it">
        « {{ c.citation }} »<span v-if="c.citationAuteur" class="fp-pc fp-pc--fin">{{ c.citationAuteur }}</span>
      </blockquote>

      <div v-if="lMise !== 'epure'" class="fpv__milieu">
        <section v-if="lProgramme.length" class="fpv__programme" :class="{ 'fpv__programme--compact': lMise === 'citation' }">
          <h2 class="fpv__titre fp-pc fp-pc--fin">Le programme</h2>
          <ol class="fpv__etapes">
            <li v-for="lE in lProgramme" :key="lE.id" class="fpv__etape">
              <span class="fpv__heure">{{ lE.heure || '·' }}</span>
              <span class="fpv__quoi">
                <span class="fpv__titre-etape fp-it">{{ lE.titre }}</span>
                <span v-if="lE.lieuNom && (lE.lieuConnu || lAuMoinsUnLieu)" class="fp-pc fpv__lieu" :class="{ 'fp-inconnu': !lE.lieuConnu }">{{ lE.lieuNom }}</span>
                <template v-if="lMise === 'programme'">
                  <span v-if="lE.adresse" class="fpv__adresse fp-it">{{ lE.adresse }}</span>
                  <span v-if="lE.note" class="fpv__adresse fp-it">{{ lE.note }}</span>
                </template>
              </span>
            </li>
          </ol>
          <p v-if="!lAuMoinsUnLieu" class="fp-pc fp-inconnu fpv__lieux-attente">Lieux dévoilés prochainement</p>
        </section>
        <section v-else class="fpv__resume">
          <p class="fpv__date-seule">{{ c.date.complete }}</p>
          <p class="fp-pc" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}</p>
        </section>

        <aside class="fpv__infos">
          <p v-if="fp.afficher.message && c.message && lMise !== 'citation'" class="fpv__message fp-it">{{ c.message }}</p>
          <blockquote v-if="lCitation && lMise !== 'citation'" class="fpv__citation fp-it">« {{ c.citation }} »<span v-if="c.citationAuteur" class="fp-pc fp-pc--fin">{{ c.citationAuteur }}</span></blockquote>
          <p v-if="c.dressCode" class="fpv__ligne-info"><span class="fp-pc fp-pc--fin">Tenue</span><span class="fp-it">{{ c.dressCode }}</span></p>
          <p v-if="c.hashtag" class="fpv__ligne-info"><span class="fp-pc fp-pc--fin">Vos photos</span><span class="fpv__hashtag">{{ c.hashtag.startsWith('#') ? c.hashtag : `#${c.hashtag}` }}</span></p>
        </aside>
      </div>
      <p v-else-if="fp.afficher.message && c.message" class="fpv__message fp-it">{{ c.message }}</p>

      <footer v-if="qr" class="fpv__reponse">
        <div class="fpv__qr" :class="[`fpv__qr--${fp.verso.qrCadre}`, { 'fpv__qr--pastille': lSombre }]" :style="{ color: lEncreQr }">
          <QrInvite :jeton="lJeton" pleine encre="currentColor" :niveau="fp.verso.qrCentre ? 'H' : 'M'" />
          <span v-if="fp.verso.qrCentre" class="fpv__qr-centre">{{ c.monogramme[0] }}<i>&amp;</i>{{ c.monogramme[1] }}</span>
        </div>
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
.fpv__corps { position: absolute; inset: calc(var(--u) * 10) calc(var(--u) * 11) calc(var(--u) * 10); display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: calc(var(--u) * 2.6); }
/* Le pied (QR + légende) ne doit jamais être chassé hors de la carte : le milieu se contraint. */
.fpv__tete, .fpv__reponse { flex-shrink: 0; }
.fpv__milieu { min-height: 0; flex-shrink: 1; overflow: hidden; }
.fpv__tete { display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * 1.6); }
.fpv__mono { margin: 0; font-family: var(--fp-f-texte); font-size: calc(var(--u) * 6.4); font-weight: 500; line-height: 1; letter-spacing: 0.02em; }
.fpv__mono i { font-weight: 400; font-style: italic; font-size: 0.62em; color: var(--fp-orne); margin: 0 calc(var(--u) * 0.6); }
.fpv__grand-mono { width: calc(var(--u) * 40); --fp-mono: 40; }
.fpv__romains { font-family: var(--fp-f-caps); font-size: calc(var(--u) * 3.6); letter-spacing: 0.24em; margin-right: -0.24em; }
.fpv__milieu { width: 100%; display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * 3); }
.fpv__programme { width: 100%; display: flex; flex-direction: column; align-items: center; }
.fpv__titre { margin: 0 0 calc(var(--u) * 2.6); font-size: calc(var(--u) * 2.3); }
.fpv__etapes { list-style: none; margin: 0; padding: 0; width: 100%; }
.fpv__etape { display: grid; grid-template-columns: calc(var(--u) * 17) 1fr; gap: 0 calc(var(--u) * 4.5); align-items: baseline; padding: calc(var(--u) * 2) 0; text-align: left; }
.fpv__etape + .fpv__etape { border-top: calc(var(--u) * 0.12) dotted color-mix(in srgb, currentColor 55%, transparent); }
.fpv__heure { text-align: right; font-family: var(--fp-f-texte); font-size: calc(var(--u) * 5); font-weight: 500; line-height: 1; font-variant-numeric: lining-nums; white-space: nowrap; }
.fpv__quoi { display: flex; flex-direction: column; gap: calc(var(--u) * 0.3); min-width: 0; }
.fpv__titre-etape { font-size: calc(var(--u) * 4.6 * var(--fp-kt)); line-height: 1.1; }
.fpv__lieu { font-size: calc(var(--u) * 2.05); }
.fpv__adresse { font-size: calc(var(--u) * 3.3 * var(--fp-kt)); line-height: 1.25; }
.fpv__lieux-attente { margin: calc(var(--u) * 2.4) 0 0; font-size: calc(var(--u) * 2.05); }
.fpv__resume { display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * 2); }
.fpv__resume p { margin: 0; }
.fpv__date-seule { font-size: calc(var(--u) * 5.4); font-style: italic; }
.fpv__infos { display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * 2.2); width: 100%; }
.fpv__message { margin: 0; font-size: calc(var(--u) * 3.9 * var(--fp-kt)); line-height: calc(1.35 * var(--fp-lh)); max-width: calc(var(--u) * 66); text-wrap: balance; }
.fpv__citation { margin: 0; font-size: calc(var(--u) * 3.5 * var(--fp-kt)); line-height: 1.35; max-width: calc(var(--u) * 64); text-wrap: balance; }
.fpv__citation .fp-pc, .fpv__citation-grande .fp-pc { display: block; font-size: calc(var(--u) * 1.9); margin-top: calc(var(--u) * 1); font-style: normal; }
.fpv__citation-grande { margin: 0; font-size: calc(var(--u) * 5.6 * var(--fp-kt)); line-height: 1.3; max-width: calc(var(--u) * 70); text-wrap: balance; }
.fpv__ligne-info { margin: 0; display: flex; align-items: baseline; gap: calc(var(--u) * 2.4); font-size: calc(var(--u) * 3.6 * var(--fp-kt)); }
.fpv__ligne-info .fp-pc { font-size: calc(var(--u) * 1.9); }
.fpv__hashtag { font-family: var(--fp-f-caps); font-size: calc(var(--u) * 3); letter-spacing: 0.06em; color: var(--fp-orne); }

.fpv__reponse { width: 100%; display: grid; grid-template-columns: calc(var(--u) * 19) 1fr; gap: calc(var(--u) * 4.5); align-items: center; text-align: left; padding-top: calc(var(--u) * 3); border-top: calc(var(--u) * 0.12) solid color-mix(in srgb, currentColor 40%, transparent); }
.fpv__reponse--seule { display: block; text-align: center; }
.fpv__qr { position: relative; width: calc(var(--u) * 19); }
.fpv__qr--filet { padding: calc(var(--u) * 1); border: calc(var(--u) * 0.14) solid currentColor; }
.fpv__qr--coins { padding: calc(var(--u) * 1.2); background:
  linear-gradient(currentColor, currentColor) top left / calc(var(--u) * 3) calc(var(--u) * 0.16) no-repeat, linear-gradient(currentColor, currentColor) top left / calc(var(--u) * 0.16) calc(var(--u) * 3) no-repeat,
  linear-gradient(currentColor, currentColor) top right / calc(var(--u) * 3) calc(var(--u) * 0.16) no-repeat, linear-gradient(currentColor, currentColor) top right / calc(var(--u) * 0.16) calc(var(--u) * 3) no-repeat,
  linear-gradient(currentColor, currentColor) bottom left / calc(var(--u) * 3) calc(var(--u) * 0.16) no-repeat, linear-gradient(currentColor, currentColor) bottom left / calc(var(--u) * 0.16) calc(var(--u) * 3) no-repeat,
  linear-gradient(currentColor, currentColor) bottom right / calc(var(--u) * 3) calc(var(--u) * 0.16) no-repeat, linear-gradient(currentColor, currentColor) bottom right / calc(var(--u) * 0.16) calc(var(--u) * 3) no-repeat; }
.fpv__qr--cercle { padding: calc(var(--u) * 3.6); border: calc(var(--u) * 0.14) solid currentColor; border-radius: 50%; width: calc(var(--u) * 21); }
.fpv__qr--pastille { background: #f6efe2; padding: calc(var(--u) * 1.4); border-radius: var(--r); }
.fpv__qr-centre { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); padding: calc(var(--u) * 0.5) calc(var(--u) * 0.8); background: var(--fp-papier); font-family: var(--fp-f-texte); font-weight: 500; font-size: calc(var(--u) * 2.8); line-height: 1; white-space: nowrap; }
.fpv__qr-centre i { font-style: italic; font-weight: 400; font-size: 0.7em; margin: 0 0.08em; }
.fpv__legende { display: flex; flex-direction: column; gap: calc(var(--u) * 0.8); }
.fpv__legende p { margin: 0; }
.fpv__mention { font-size: calc(var(--u) * 3.6 * var(--fp-kt)); line-height: 1.2; }
.fpv__scan { font-size: calc(var(--u) * 1.95); line-height: 1.45; }
.fpv__adresse-courte { font-family: 'Jost', 'Futura', sans-serif; font-size: calc(var(--u) * 2.15); letter-spacing: 0.03em; font-variant-numeric: lining-nums; word-break: break-all; }

/* Deux colonnes : programme | infos */
.fpv--colonnes .fpv__milieu { flex-direction: row; align-items: flex-start; gap: calc(var(--u) * 5); }
.fpv--colonnes .fpv__programme { flex: 1.15; }
.fpv--colonnes .fpv__infos { flex: 1; align-items: flex-start; text-align: left; border-left: calc(var(--u) * 0.12) solid color-mix(in srgb, currentColor 35%, transparent); padding-left: calc(var(--u) * 4); }
.fpv--colonnes .fpv__etape { grid-template-columns: calc(var(--u) * 12) 1fr; gap: 0 calc(var(--u) * 2.6); }
.fpv--colonnes .fpv__heure { font-size: calc(var(--u) * 4); }
.fpv--colonnes .fpv__titre-etape { font-size: calc(var(--u) * 3.9); }
.fpv--colonnes .fpv__message, .fpv--colonnes .fpv__citation { font-size: calc(var(--u) * 3.3); text-align: left; }
/* Citation : programme compact */
.fpv__programme--compact .fpv__etape { padding: calc(var(--u) * 1.2) 0; }
.fpv--colonnes .fpv__etape { padding: calc(var(--u) * 1.4) 0; }
.fpv__programme--compact .fpv__heure { font-size: calc(var(--u) * 4); }
.fpv__programme--compact .fpv__titre-etape { font-size: calc(var(--u) * 3.8); }
/* Paysage : programme à gauche ; monogramme, citation, message et QR à droite */
.fp-format--paysage .fpv__corps {
  display: grid; grid-template-columns: 1.1fr 1fr; grid-template-rows: auto auto 1fr auto;
  grid-template-areas: 'prog tete' 'prog cit' 'prog infos' 'prog qr'; column-gap: calc(var(--u) * 8); row-gap: calc(var(--u) * 2.4); align-items: center;
}
.fp-format--paysage .fpv__milieu { display: contents; }
.fp-format--paysage .fpv__tete { grid-area: tete; }
.fp-format--paysage .fpv__citation-grande { grid-area: cit; font-size: calc(var(--u) * 4.2); }
.fp-format--paysage .fpv__programme, .fp-format--paysage .fpv__resume { grid-area: prog; align-self: center; }
.fp-format--paysage .fpv__infos { grid-area: infos; align-self: center; }
.fp-format--paysage .fpv__corps > .fpv__message { grid-area: infos; }
.fp-format--paysage .fpv__reponse { grid-area: qr; grid-template-columns: calc(var(--u) * 17) 1fr; gap: calc(var(--u) * 3); }
.fp-format--paysage .fpv__qr { width: calc(var(--u) * 17); }
.fp-format--paysage .fpv--epure .fpv__tete { grid-area: prog; }
</style>
