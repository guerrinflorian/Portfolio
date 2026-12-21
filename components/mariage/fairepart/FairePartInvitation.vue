<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Expérience de l'invité, de l'enveloppe au remerciement. Utilisée par /m/<jeton> et par l'aperçu
// « téléphone » du studio (`apercu`). La mise en page suit la largeur du conteneur (container queries),
// pas celle de l'écran : l'aperçu de 390 px dans le studio se comporte comme un vrai téléphone.
//   enveloppe fermée → (toucher) cachet qui saute, rabat qui bascule, carte qui sort → faire-part,
//   infos pratiques, formulaire → remerciement (présent / absent), modifiable jusqu'à la date limite.
import { avecPrenom, composerFairePart, enRomains, fusionnerFairePart, typo } from '~/composables/mariage/useFairePart'
import type { DonneesInvitation, ReponseFairePart } from '~/composables/mariage/useFairePartQuestions'

const props = withDefaults(defineProps<{
  donnees: DonneesInvitation
  apercu?: boolean
  dejaOuverte?: boolean
  envoyer: (pR: { presence: boolean; reponses: Record<string, any>; message: string }) => Promise<ReponseFairePart>
}>(), { apercu: false, dejaOuverte: false })
const emit = defineEmits<{ ouverte: [] }>()

const lApi = useApiMariage()
const lFp = computed(() => fusionnerFairePart(props.donnees.fairePart, lApi.base))
const lC = computed(() => composerFairePart(lFp.value, props.donnees.mariage))
const lPrenom = computed(() => props.donnees.invite.prenom?.trim() || '')
const lMaries = computed(() => `${lC.value.prenom1} & ${lC.value.prenom2}`)

// ── Ouverture de l'enveloppe ──
type Etape = 'fermee' | 'ouverture' | 'lecture'
const lEtape = ref<Etape>(props.dejaOuverte ? 'lecture' : 'fermee')
const lRabat = ref(false)
const lSortie = ref(false)
const lFondu = ref(false)
const lMinuteries: ReturnType<typeof setTimeout>[] = []
onBeforeUnmount(() => lMinuteries.forEach(clearTimeout))

function ouvrir() {
  if (lEtape.value !== 'fermee') return
  const lSobre = import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (lSobre) { lEtape.value = 'lecture'; emit('ouverte'); return }
  lEtape.value = 'ouverture'
  lRabat.value = true
  lMinuteries.push(setTimeout(() => { lSortie.value = true }, 700))
  lMinuteries.push(setTimeout(() => { lFondu.value = true }, 1500))
  lMinuteries.push(setTimeout(() => { lEtape.value = 'lecture'; emit('ouverte') }, 1800))
}

// ── Réponse ──
const lReponse = ref<ReponseFairePart | null>(props.donnees.reponse)
const lEdition = ref(false)
const lFormulaireVisible = computed(() => props.donnees.modifiable && (!lReponse.value || lEdition.value))
const lZoneReponse = ref<HTMLElement | null>(null)

async function envoyerReponse(pR: { presence: boolean; reponses: Record<string, any>; message: string }) {
  lReponse.value = await props.envoyer(pR)
  lEdition.value = false
  await nextTick()
  lZoneReponse.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function modifier() {
  lEdition.value = true
  nextTick(() => lZoneReponse.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
function allerReponse() { lZoneReponse.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

const lRecap = computed(() => {
  if (!lReponse.value) return []
  return props.donnees.questions
    .filter((pQ) => !pQ.siPresent || lReponse.value!.presence)
    .map((pQ) => ({ id: pQ.id, libelle: typo(pQ.libelle), valeur: libelleValeur(pQ, lReponse.value!.reponses?.[pQ.id]) }))
    .filter((pL) => pL.valeur)
})

// Fichier agenda (.ics) pour les invités présents.
const lLienAgenda = computed(() => {
  const lM = props.donnees.mariage
  if (!lM.date) return ''
  const lJ = lM.date.replace(/-/g, '')
  const lH = (lM.heure || '').replace(':', '')
  const lFin = new Date(`${lM.date}T12:00:00Z`); lFin.setUTCDate(lFin.getUTCDate() + 1)
  const lJFin = lFin.toISOString().slice(0, 10).replace(/-/g, '')
  const lLieu = lC.value.lieu.connu ? `${lC.value.lieu.nom}${lC.value.lieu.adresse ? `, ${lC.value.lieu.adresse}` : ''}` : ''
  const lEchap = (pT: string) => pT.replace(/([,;\\])/g, '\\$1')
  const lLignes = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Florian & Lisa//Faire-part//FR', 'BEGIN:VEVENT',
    `UID:mariage-${lJ}@florian-guerrin.fr`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    lH ? `DTSTART;TZID=Europe/Paris:${lJ}T${lH}00` : `DTSTART;VALUE=DATE:${lJ}`,
    lH ? `DTEND;TZID=Europe/Paris:${lJFin}T020000` : `DTEND;VALUE=DATE:${lJFin}`,
    `SUMMARY:${lEchap(`Mariage de ${lMaries.value}`)}`,
    ...(lLieu ? [`LOCATION:${lEchap(lLieu)}`] : []),
    'END:VEVENT', 'END:VCALENDAR',
  ]
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lLignes.join('\r\n'))}`
})

const lDateGravee = computed(() => {
  const lD = props.donnees.mariage.date
  if (!lD) return ''
  const [lA, lMo, lJo] = lD.split('-').map(Number)
  return `${lJo} · ${enRomains(lMo)} · ${lA}`
})
// Aucun lieu connu : une seule phrase sous le programme plutôt que la même mention à chaque étape.
const lAuMoinsUnLieu = computed(() => lC.value.programme.some((pE) => pE.lieuConnu))
const lPhoto = computed(() => (lFp.value.modele !== 'editorial' ? lFp.value.images.photo : null))
</script>

<template>
  <div class="fpi carnet-grain" :class="{ 'fpi--apercu': apercu }">
    <!-- I. L'enveloppe -->
    <section v-if="lEtape !== 'lecture'" class="fpi-scene" :class="{ 'fpi-scene--fondu': lFondu }">
      <p class="fpi-scene__haut t-capitales">{{ lMaries }}</p>
      <div class="fpi-scene__enveloppe" @click="ouvrir">
        <FairePartEnveloppe
          :couleur="lFp.enveloppe.couleur" :doublure="lFp.enveloppe.doublure" :cire="lFp.enveloppe.cachet"
          :lettres="lC.monogramme" :destinataire="avecPrenom(lFp.textes.destinataire, lPrenom)"
          :ouverte="lRabat" :sortie="lSortie" interactive @ouvrir="ouvrir"
        >
          <FairePartCarte :fp="lFp" :mariage="donnees.mariage" />
        </FairePartEnveloppe>
      </div>
      <p class="fpi-scene__consigne" :class="{ 'fpi-scene__consigne--cachee': lEtape !== 'fermee' }" aria-live="polite">
        <span class="fpi-tactile">Touchez le cachet pour ouvrir</span><span class="fpi-souris">Cliquez sur le cachet pour ouvrir</span>
      </p>
    </section>

    <!-- II. Le faire-part -->
    <div v-else class="fpi-lecture">
      <section class="fpi-carte apparait">
        <div class="fpi-carte__support"><FairePartCarte :fp="lFp" :mariage="donnees.mariage" /></div>
        <button v-if="donnees.modifiable || lReponse" type="button" class="fpi-vers-reponse" @click="allerReponse">
          <span>{{ lReponse ? 'Votre réponse' : 'Répondre' }}</span><MIcone nom="chevronB" :taille="16" />
        </button>
      </section>

      <section class="fpi-section fpi-jour">
        <p class="fpi-surtitre t-capitales">Le jour J</p>
        <h2 class="fpi-titre">
          <template v-if="lC.date.connue">{{ lC.date.complete }}</template>
          <span v-else class="fpi-inconnu">La date vous sera confirmée très bientôt</span>
        </h2>
        <p v-if="lC.heureCourte && lFp.afficher.heure" class="fpi-sous">à partir de {{ lC.heureCourte }}</p>

        <ol v-if="lFp.afficher.programme && lC.programme.length" class="fpi-programme">
          <li v-for="lE in lC.programme" :key="lE.id" class="fpi-etape">
            <span class="fpi-etape__heure">{{ lE.heure || '' }}<i v-if="!lE.heure" aria-hidden="true" /></span>
            <div class="fpi-etape__quoi">
              <p class="fpi-etape__titre">{{ lE.titre }}</p>
              <p v-if="lE.lieuNom && (lE.lieuConnu || lAuMoinsUnLieu)" class="fpi-etape__lieu" :class="{ 'fpi-inconnu': !lE.lieuConnu }">{{ lE.lieuNom }}</p>
              <p v-if="lE.adresse" class="fpi-etape__adresse">{{ lE.adresse }}</p>
              <p v-if="lE.note" class="fpi-etape__adresse">{{ lE.note }}</p>
              <a v-if="lE.lienCarte" :href="lE.lienCarte" target="_blank" rel="noopener" class="fpi-lien"><MIcone nom="lieu" :taille="15" />Voir le plan</a>
            </div>
          </li>
        </ol>
        <p v-if="lFp.afficher.programme && lC.programme.length && !lAuMoinsUnLieu" class="fpi-sous fpi-lieux-attente">Les lieux vous seront dévoilés prochainement.</p>
        <div v-else-if="!(lFp.afficher.programme && lC.programme.length)" class="fpi-lieu-seul">
          <p class="fpi-etape__lieu" :class="{ 'fpi-inconnu': !lC.lieu.connu }">{{ lC.lieu.nom }}</p>
          <p v-if="lC.lieu.adresse" class="fpi-etape__adresse">{{ lC.lieu.adresse }}</p>
        </div>
      </section>

      <figure v-if="lPhoto" class="fpi-photo">
        <img :src="lPhoto.url" :alt="`${lMaries}`" :style="{ objectPosition: `${lPhoto.x ?? 50}% ${lPhoto.y ?? 50}%` }">
      </figure>

      <section v-if="lFp.afficher.message && lC.message" class="fpi-section fpi-message">
        <FairePartOrnement nom="rameau" class="fpi-message__orne" :trait="0.9" />
        <blockquote>{{ lC.message }}</blockquote>
        <p class="fpi-message__signe">{{ lMaries }}</p>
      </section>

      <!-- III. La réponse -->
      <section ref="lZoneReponse" class="fpi-section fpi-reponse" :class="{ 'fpi-reponse--merci': lReponse && !lFormulaireVisible }">
        <template v-if="lFormulaireVisible">
          <p class="fpi-surtitre t-capitales">Votre réponse</p>
          <h2 class="fpi-titre">{{ lPrenom ? `${lPrenom}, serez-vous des nôtres ?` : 'Serez-vous des nôtres ?' }}</h2>
          <p v-if="lFp.afficher.mentionReponse || lC.dateLimite" class="fpi-sous"><FairePartTexte :texte="lC.mentionReponse" /></p>
          <div class="fpi-formulaire">
            <FairePartFormulaire :questions="donnees.questions" :initiale="lReponse" :prenom="lPrenom" :maries="lMaries" :envoyer="envoyerReponse">
              <template #apres-envoi>
                <button v-if="lEdition" type="button" class="fpi-annuler" @click="lEdition = false">Garder ma réponse précédente</button>
              </template>
            </FairePartFormulaire>
          </div>
        </template>

        <template v-else-if="lReponse">
          <div class="fpi-merci apparait">
            <FairePartOrnement v-if="lReponse.presence" nom="couronne" class="fpi-merci__orne" :trait="1" />
            <FairePartOrnement v-else nom="brin" class="fpi-merci__orne fpi-merci__orne--brin" :trait="1" />
            <p class="fpi-merci__titre">{{ lReponse.presence ? 'À très bientôt' : 'Merci de tout cœur' }}</p>
            <p class="fpi-merci__texte">{{ avecPrenom(lReponse.presence ? lFp.textes.merciPresent : lFp.textes.merciAbsent, lPrenom) }}</p>

            <div class="fpi-merci__fiche">
              <p class="fpi-merci__statut">
                <MStatut :sorte="lReponse.presence ? 'oui' : 'non'" :texte="lReponse.presence ? 'Vous serez là' : 'Vous ne pourrez pas venir'" />
              </p>
              <dl v-if="lRecap.length" class="fpi-recap">
                <template v-for="lL in lRecap" :key="lL.id"><dt>{{ lL.libelle }}</dt><dd>{{ lL.valeur }}</dd></template>
              </dl>
              <p v-if="lReponse.message" class="fpi-recap__mot">« {{ lReponse.message }} »</p>
            </div>

            <div class="fpi-merci__actions">
              <a v-if="lReponse.presence && lLienAgenda" :href="lLienAgenda" download="mariage.ics" class="fpi-lien"><MIcone nom="calendrier" :taille="15" />Ajouter à mon agenda</a>
              <template v-if="donnees.modifiable">
                <MBouton variante="trait" icone="crayon" @click="modifier">Modifier ma réponse</MBouton>
                <p class="fpi-note">
                  <template v-if="lC.dateLimite">Vous pouvez la modifier jusqu’au <FairePartTexte :texte="lC.dateLimite" />.</template>
                  <template v-else>Vous pouvez la modifier tant que les réponses sont ouvertes.</template>
                </p>
              </template>
              <p v-else class="fpi-note">Les réponses sont désormais closes. Pour tout changement, écrivez-nous directement.</p>
            </div>
          </div>
        </template>

        <template v-else>
          <div class="fpi-clos">
            <FairePartOrnement nom="fleuron" class="fpi-clos__orne" :trait="1" />
            <p class="fpi-titre">Les réponses sont closes</p>
            <p class="fpi-sous">Nous n’avons pas reçu de réponse de votre part. Pour toute question, écrivez directement à {{ lMaries }}.</p>
          </div>
        </template>
      </section>

      <footer class="fpi-pied">
        <p class="fpi-pied__mono">{{ lC.monogramme[0] }}<i>&amp;</i>{{ lC.monogramme[1] }}</p>
        <p v-if="lDateGravee" class="fpi-pied__date">{{ lDateGravee }}</p>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.fpi { container-type: inline-size; min-height: 100vh; min-height: 100svh; color: var(--encre); overflow-x: hidden; }
.fpi--apercu { min-height: 100%; }

/* ── Scène de l'enveloppe ── */
.fpi-scene {
  min-height: 100vh; min-height: 100svh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 34px;
  padding: 40px 20px calc(40px + env(safe-area-inset-bottom)); transition: opacity 340ms ease, transform 340ms ease;
}
.fpi--apercu .fpi-scene { min-height: 744px; }
.fpi-scene--fondu { opacity: 0; transform: translateY(-10px); }
.fpi-scene__haut { margin: 0; letter-spacing: 0.3em; }
.fpi-scene__enveloppe { width: min(88%, 540px); margin-top: 8cqw; cursor: pointer; -webkit-tap-highlight-color: transparent; }
@container (min-width: 700px) { .fpi-scene__enveloppe { margin-top: 140px; } }
.fpi-scene__consigne { margin: 0; font-family: var(--f-titre); font-style: italic; font-size: 19px; color: var(--terre); transition: opacity 200ms; animation: fpi-respire 3.2s ease-in-out 1.2s infinite; }
.fpi-scene__consigne--cachee { opacity: 0; animation: none; }
@keyframes fpi-respire { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
.fpi-souris { display: none; }
@media (hover: hover) and (pointer: fine) { .fpi:not(.fpi--apercu) .fpi-tactile { display: none; } .fpi:not(.fpi--apercu) .fpi-souris { display: inline; } }

/* ── Lecture ── */
.fpi-lecture { padding: 0 20px calc(30px + env(safe-area-inset-bottom)); }
.fpi-carte { display: flex; flex-direction: column; align-items: center; gap: 22px; padding: 34px 0 10px; }
.fpi-carte__support { width: min(100%, 440px); transform: rotate(-0.6deg); box-shadow: 0 1px 0 rgba(90, 63, 46, 0.08), 0 26px 40px -26px rgba(51, 37, 27, 0.55); }
@container (min-width: 760px) { .fpi-carte { padding-top: 64px; } .fpi-carte__support { width: 480px; } }
.fpi-vers-reponse {
  display: inline-flex; align-items: center; gap: 6px; background: none; border: 0; padding: 10px 14px; min-height: 44px;
  font-size: 11.5px; font-weight: 500; letter-spacing: 0.16em; text-transform: uppercase; color: var(--brun);
}
.fpi-vers-reponse .m-icone { animation: fpi-descend 2.4s ease-in-out infinite; }
@keyframes fpi-descend { 0%, 100% { transform: none; } 50% { transform: translateY(3px); } }

.fpi-section { max-width: 560px; margin: 0 auto; padding: 46px 0; border-top: 1px solid var(--lin); }
.fpi-surtitre { margin: 0 0 8px; text-align: center; }
.fpi-titre { margin: 0; font-family: var(--f-titre); font-weight: 500; font-size: 30px; line-height: 1.15; text-align: center; text-wrap: balance; }
.fpi-sous { margin: 8px 0 0; text-align: center; font-family: var(--f-titre); font-style: italic; font-size: 19px; color: var(--terre); }
.fpi-inconnu { font-style: italic; color: var(--terre); font-weight: 400; }

.fpi-programme { list-style: none; margin: 30px 0 0; padding: 0; }
.fpi-etape { display: grid; grid-template-columns: 74px 1fr; gap: 18px; padding: 16px 0; }
.fpi-etape + .fpi-etape { border-top: 1px dashed var(--lin); }
.fpi-etape__heure { text-align: right; font-family: var(--f-titre); font-size: 26px; line-height: 1.05; font-weight: 500; color: var(--sauge-fonce); padding-right: 18px; border-right: 1px solid var(--lin-fonce); white-space: nowrap; font-variant-numeric: lining-nums; }
.fpi-etape__heure i { display: inline-block; width: 6px; height: 6px; transform: rotate(45deg) translateY(-4px); border: 1px solid var(--sauge); }
.fpi-etape__quoi p { margin: 0; }
.fpi-etape__titre { font-family: var(--f-titre); font-style: italic; font-size: 23px; line-height: 1.15; }
.fpi-etape__lieu { margin-top: 4px !important; font-size: 12px; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; color: var(--encre); }
.fpi-etape__lieu.fpi-inconnu { text-transform: none; letter-spacing: 0; font-family: var(--f-titre); font-size: 17px; font-weight: 400; }
.fpi-etape__adresse { color: var(--terre); font-size: 14.5px; }
.fpi-lieu-seul { margin-top: 18px; text-align: center; }
.fpi-lieux-attente { margin-top: 18px; font-size: 17px; }
.fpi-lien { display: inline-flex; align-items: center; gap: 6px; margin-top: 8px; min-height: 32px; font-size: 13.5px; color: var(--brun); text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 4px; }
.fpi-lien:hover { text-decoration-color: var(--brun); }

.fpi-photo { max-width: 560px; margin: 0 auto 46px; padding: 10px 10px 40px; background: var(--papier-clair); border: 1px solid var(--lin); box-shadow: var(--ombre-feuillet); transform: rotate(0.8deg); }
.fpi-photo img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }

.fpi-message { text-align: center; }
.fpi-message__orne { width: 120px; margin: 0 auto 18px; color: var(--sauge); }
.fpi-message blockquote { margin: 0; font-family: var(--f-titre); font-style: italic; font-size: 23px; line-height: 1.4; text-wrap: balance; }
.fpi-message__signe { margin: 14px 0 0; font-family: 'Pinyon Script', var(--f-titre); font-size: 30px; color: var(--brun); }

.fpi-formulaire { margin-top: 30px; container-type: inline-size; }
.fpi-annuler { background: none; border: 0; padding: 8px; font-family: var(--f-titre); font-style: italic; font-size: 17px; color: var(--terre); text-decoration: underline; text-underline-offset: 4px; text-decoration-color: var(--lin-fonce); }

.fpi-merci { text-align: center; display: flex; flex-direction: column; align-items: center; }
.fpi-merci__orne { width: 92px; color: var(--sauge); margin-bottom: 4px; }
.fpi-merci__orne--brin { width: 22px; }
.fpi-merci__titre { margin: 6px 0 0; font-family: 'Pinyon Script', var(--f-titre); font-size: 46px; line-height: 1.15; color: var(--brun); }
.fpi-merci__texte { margin: 10px 0 0; font-family: var(--f-titre); font-style: italic; font-size: 21px; line-height: 1.4; text-wrap: balance; max-width: 440px; }
.fpi-merci__fiche { width: 100%; margin-top: 30px; padding: 20px 22px; text-align: left; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); box-shadow: var(--ombre-feuillet); }
.fpi-merci__statut { margin: 0 0 4px; font-size: 15px; }
.fpi-recap { margin: 12px 0 0; display: grid; grid-template-columns: 1fr; gap: 2px; }
.fpi-recap dt { font-size: 11px; font-weight: 500; letter-spacing: 0.13em; text-transform: uppercase; color: var(--terre); margin-top: 10px; }
.fpi-recap dd { margin: 0; font-family: var(--f-titre); font-size: 18px; }
.fpi-recap__mot { margin: 16px 0 0; padding-top: 12px; border-top: 1px dashed var(--lin); font-family: var(--f-titre); font-style: italic; font-size: 18px; color: var(--terre); white-space: pre-line; }
.fpi-merci__actions { margin-top: 26px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.fpi-note { margin: 0; font-size: 13.5px; color: var(--terre); }
.fpi-clos { text-align: center; }
.fpi-clos__orne { width: 150px; margin: 0 auto 14px; color: var(--sauge); }

.fpi-pied { text-align: center; padding: 30px 0 20px; border-top: 1px solid var(--lin); max-width: 560px; margin: 0 auto; }
.fpi-pied__mono { margin: 0; font-family: var(--f-titre); font-size: 34px; font-weight: 500; line-height: 1; }
.fpi-pied__mono i { font-style: italic; font-weight: 400; font-size: 26px; color: var(--sauge-fonce); margin: 0 3px; }
.fpi-pied__date { margin: 8px 0 0; font-family: var(--f-titre); font-size: 16px; letter-spacing: 0.12em; color: var(--terre); }
</style>
