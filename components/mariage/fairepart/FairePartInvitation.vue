<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Expérience de l'invité, de l'enveloppe au remerciement. Utilisée par /m/<jeton> et par l'aperçu
// « téléphone » du studio (`apercu`). La mise en page suit la largeur du conteneur (container queries),
// pas celle de l'écran : l'aperçu de 390 px dans le studio se comporte comme un vrai téléphone.
//   enveloppe (FairePartOuverture) → carte → sections choisies dans le studio, dans leur ordre
//   (accueil, compte à rebours, programme, histoire, infos, réponse, liste, galerie, questions, plan, mot de la fin)
//   → remerciement (présent / absent), modifiable jusqu'à la date limite. Bouton « Répondre » persistant.
import './page/fairepart-page.css'
import { avecPrenom, composerFairePart, enRomains, fusionnerFairePart, typo } from '~/composables/mariage/useFairePart'
import { couleurFondPage, estCouleur, estSombre, luminance, FP_CIRES_PLUS, FP_SECTIONS, melangerTeintes, teintesEnveloppe, type IdSection } from '~/composables/mariage/useFairePartPage'
import type { DonneesInvitation, ReponseFairePart } from '~/composables/mariage/useFairePartQuestions'

const props = withDefaults(defineProps<{
  donnees: DonneesInvitation
  apercu?: boolean
  dejaOuverte?: boolean
  focus?: string | null          // aperçu du studio : section à montrer
  envoyer: (pR: { presence: boolean; reponses: Record<string, any>; message: string }) => Promise<ReponseFairePart>
}>(), { apercu: false, dejaOuverte: false, focus: null })
const emit = defineEmits<{ ouverte: [] }>()

const lApi = useApiMariage()
const lFp = computed(() => fusionnerFairePart(props.donnees.fairePart, lApi.base))
const lC = computed(() => composerFairePart(lFp.value, props.donnees.mariage))
const lPrenom = computed(() => props.donnees.invite.prenom?.trim() || '')
const lMaries = computed(() => `${lC.value.prenom1} & ${lC.value.prenom2}`)
const lPage = computed(() => lFp.value.page)

// ── Fond ──
const lFondSombre = computed(() => lPage.value.fond !== 'photo' && estSombre(couleurFondPage(lPage.value, lFp.value.couleurs?.papier || '#f8f2e6')))
const lPanneaux = computed(() => lPage.value.fond === 'photo' || lFondSombre.value)

// Encres de la page tirées de la palette du faire-part (v2 : fp.couleurs) ; une palette « sombre »
// (papier foncé, encre claire) écrit avec la couleur de son papier sur le fond clair de la page.
const lJetons = computed(() => {
  const lC = lFp.value.couleurs
  if (!lC || !estCouleur(lC.encre) || !estCouleur(lC.papier)) return {}
  const lEncre = estSombre(lC.encre) || luminance(lC.encre) < 0.3 ? lC.encre : lC.papier
  const lAccent = estCouleur(lC.accent) ? lC.accent : '#6f7f62'
  return {
    '--encre': melangerTeintes(lEncre, '#1c140e', 0.25), '--brun': lEncre, '--noisette': melangerTeintes(lEncre, '#ffffff', 0.15),
    '--terre': melangerTeintes(lEncre, '#f3ece0', 0.32), '--sauge': lAccent, '--sauge-fonce': melangerTeintes(lAccent, lEncre, 0.3),
  }
})

// ── Ouverture ──
const lLecture = ref(props.dejaOuverte)
function finOuverture() { lLecture.value = true; emit('ouverte') }
const lEffet = ref(false)
let mMinEffet: ReturnType<typeof setTimeout> | null = null
function lancerEffet() { lEffet.value = true; if (mMinEffet) clearTimeout(mMinEffet); mMinEffet = setTimeout(() => { lEffet.value = false }, 7500) }
onBeforeUnmount(() => { if (mMinEffet) clearTimeout(mMinEffet) })
const lCouleursEffet = computed(() => {
  const lE = lFp.value.enveloppe; const lT = teintesEnveloppe(lE)
  const lCire = FP_CIRES_PLUS[lE.cachet]?.cire ?? '#8f3f30'
  return lE.effet === 'petales'
    ? [melangerTeintes(lCire, '#ffffff', 0.62), melangerTeintes(lCire, '#ffffff', 0.78), '#f6efe4', melangerTeintes(lT.doublureEncre, '#ffffff', 0.7)]
    : [melangerTeintes(lT.fond, '#ffffff', 0.15), '#f6efe4', melangerTeintes(lT.doublureEncre, '#ffffff', 0.35), melangerTeintes(lCire, '#ffffff', 0.45), '#e3d5bd']
})

// ── Sections ──
const lImagesGalerie = computed(() => lPage.value.galerie.images)
const lSections = computed(() => lPage.value.sections.filter((pS) => pS.actif).filter((pS) => {
  const lP = lPage.value
  switch (pS.id) {
    case 'histoire': return lP.histoire.etapes.some((pE) => pE.titre.trim() || pE.texte.trim() || pE.image)
    case 'infos': { const lI = lP.infos; return !!(lI.hebergement.trim() || lI.hebergementLiens.some((pL) => pL.nom.trim()) || lI.transport.trim() || lI.dressCode.trim() || lI.dressCodeCouleurs.length || lI.enfants.trim() || lI.temoins.some((pT) => pT.nom.trim())) }
    case 'liste': return !!(lP.liste.texte.trim() || lP.liste.liens.some((pL) => pL.nom.trim()))
    case 'galerie': return props.apercu || lP.galerie.images.length > 0
    case 'faq': return lP.faq.questions.some((pQ) => pQ.question.trim())
    case 'carte': return props.donnees.mariage.lieux.some((pL) => pL.nom?.trim() || pL.adresse?.trim())
    case 'fin': return !!(lP.fin.texte.trim() || lP.fin.titre.trim() || (lFp.value.afficher.message && lC.value.message))
    case 'accueil': return !!(lP.accueil.titre.trim() || lP.accueil.texte.trim())
    default: return true
  }
}))
const mCourts: Partial<Record<IdSection, string>> = { programme: 'Le jour J', histoire: 'Histoire', infos: 'Infos', reponse: 'Répondre', liste: 'Liste', galerie: 'Photos', faq: 'Questions', carte: 'Plan' }
const lSommaire = computed(() => lSections.value.filter((pS) => mCourts[pS.id]).map((pS) => ({ id: pS.id, libelle: mCourts[pS.id]! })))

// ── Visionneuse (galerie, frise) ──
const lVisionneuse = ref<{ images: { url: string }[]; index: number | null }>({ images: [], index: null })
const lIndexVisionneuse = computed({ get: () => lVisionneuse.value.index, set: (pV) => { lVisionneuse.value.index = pV } })
function voirGalerie(pI: number) { lVisionneuse.value = { images: lImagesGalerie.value, index: pI } }
function voirHistoire(pUrl: string) {
  const lImages = lPage.value.histoire.etapes.filter((pE) => pE.image).map((pE) => pE.image!)
  lVisionneuse.value = { images: lImages, index: Math.max(0, lImages.findIndex((pI) => pI.url === pUrl)) }
}

// ── Défilement vers une section (sommaire, bouton Répondre, studio) ──
const lRacine = ref<HTMLElement | null>(null)
function defilant(pEl: HTMLElement): HTMLElement | null {
  let lP = pEl.parentElement
  while (lP) { const lO = getComputedStyle(lP).overflowY; if ((lO === 'auto' || lO === 'scroll') && lP.scrollHeight > lP.clientHeight) return lP; lP = lP.parentElement }
  return null
}
function allerA(pId: string, pDouce = true) {
  const lEl = lRacine.value?.querySelector<HTMLElement>(`[data-section="${pId}"]`)
  if (!lEl) return
  const lBoite = props.apercu ? defilant(lEl) : null
  const lComportement: ScrollBehavior = pDouce && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto'
  if (lBoite) lBoite.scrollTo({ top: lEl.getBoundingClientRect().top - lBoite.getBoundingClientRect().top + lBoite.scrollTop - 8, behavior: lComportement })
  else lEl.scrollIntoView({ behavior: lComportement, block: 'start' })
}
watch([() => props.focus, () => lSections.value.map((pS) => pS.id).join()], ([pF]) => {
  if (!pF) return
  if (!lLecture.value) lLecture.value = true     // studio, onglet Page invité : la page est montrée déjà ouverte
  nextTick(() => setTimeout(() => allerA(pF), 30))
})
onMounted(() => { if (props.focus) { lLecture.value = true; setTimeout(() => allerA(props.focus!, false), 60) } })

// ── Réponse ──
const lReponse = ref<ReponseFairePart | null>(props.donnees.reponse)
const lEdition = ref(false)
const lFormulaireVisible = computed(() => props.donnees.modifiable && (!lReponse.value || lEdition.value))
const lZoneReponse = ref<HTMLElement | null>(null)
function poserZone(pEl: any) { lZoneReponse.value = (pEl as HTMLElement) ?? null }

async function envoyerReponse(pR: { presence: boolean; reponses: Record<string, any>; message: string }) {
  lReponse.value = await props.envoyer(pR)
  lEdition.value = false
  await nextTick()
  allerA('reponse')
}
function modifier() { lEdition.value = true; nextTick(() => allerA('reponse')) }

const lRecap = computed(() => {
  if (!lReponse.value) return []
  return props.donnees.questions
    .filter((pQ) => !pQ.siPresent || lReponse.value!.presence)
    .map((pQ) => ({ id: pQ.id, libelle: typo(pQ.libelle), valeur: libelleValeur(pQ, lReponse.value!.reponses?.[pQ.id]) }))
    .filter((pL) => pL.valeur)
})

// Bouton « Répondre » persistant : visible après la carte, caché quand la réponse est à l'écran.
const lCarteVue = ref(true)
const lReponseVue = ref(false)
const lCarteEl = ref<HTMLElement | null>(null)
let mObs: IntersectionObserver | null = null
watch([lCarteEl, lZoneReponse], () => {
  mObs?.disconnect()
  if (!lCarteEl.value || !lZoneReponse.value || typeof IntersectionObserver === 'undefined') return
  mObs = new IntersectionObserver((pE) => {
    for (const lE of pE) {
      if (lE.target === lCarteEl.value) lCarteVue.value = lE.isIntersecting
      else lReponseVue.value = lE.isIntersecting
    }
  }, { threshold: 0 })
  mObs.observe(lCarteEl.value); mObs.observe(lZoneReponse.value)
}, { flush: 'post' })
onBeforeUnmount(() => mObs?.disconnect())
const lBoutonVisible = computed(() => lPage.value.boutonRepondre && (props.donnees.modifiable || !!lReponse.value) && !lCarteVue.value && !lReponseVue.value)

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
const lNomSection = (pId: IdSection) => FP_SECTIONS.find((pS) => pS.id === pId)?.libelle ?? pId
</script>

<template>
  <div ref="lRacine" class="fpi" :class="{ 'fpi--apercu': apercu, 'fpi--panneaux': lPanneaux, 'fpi--sombre': lFondSombre }">
    <FairePartPageFond :fp="lFp" :apercu="apercu" />

    <div class="fpi__contenu" :style="lJetons">
      <!-- I. L'enveloppe -->
      <FairePartOuverture
        v-if="!lLecture" :fp="lFp" :mariage="donnees.mariage" :destinataire="avecPrenom(lFp.textes.destinataire, lPrenom)"
        :apercu="apercu" @ouverte="finOuverture" @effet="lancerEffet"
      />

      <!-- II. Le faire-part et la page -->
      <div v-else class="fpi-lecture">
        <section ref="lCarteEl" class="fpi-carte apparait">
          <div class="fpi-carte__support"><FairePartCarte :fp="lFp" :mariage="donnees.mariage" /></div>
          <button v-if="donnees.modifiable || lReponse" type="button" class="fpi-vers-reponse" @click="allerA('reponse')">
            <span>{{ lReponse ? 'Votre réponse' : 'Répondre' }}</span><MIcone nom="chevronB" :taille="16" />
          </button>
          <nav v-if="lPage.sommaire && lSommaire.length > 2" class="fpi-sommaire" aria-label="Sommaire">
            <template v-for="(lS, lI) in lSommaire" :key="lS.id">
              <i v-if="lI" aria-hidden="true" />
              <a :href="`#fp-${lS.id}`" @click.prevent="allerA(lS.id)">{{ lS.libelle }}</a>
            </template>
          </nav>
        </section>

        <template v-for="lS in lSections" :key="lS.id">
          <div class="fpp-separateur" aria-hidden="true"><i /></div>
          <div :id="apercu ? undefined : `fp-${lS.id}`" :data-section="lS.id" class="fpi-bloc" :aria-label="lNomSection(lS.id)">
            <FairePartSectionAccueil v-if="lS.id === 'accueil'" :fp="lFp" :c="lC" />
            <FairePartSectionCompte v-else-if="lS.id === 'compte'" :fp="lFp" :c="lC" :mariage="donnees.mariage" />
            <FairePartSectionProgramme v-else-if="lS.id === 'programme'" :fp="lFp" :c="lC" />
            <FairePartSectionHistoire v-else-if="lS.id === 'histoire'" :fp="lFp" @voir="voirHistoire" />
            <FairePartSectionInfos v-else-if="lS.id === 'infos'" :fp="lFp" />
            <FairePartSectionListe v-else-if="lS.id === 'liste'" :fp="lFp" />
            <FairePartSectionGalerie v-else-if="lS.id === 'galerie'" :fp="lFp" @voir="voirGalerie" />
            <FairePartSectionFaq v-else-if="lS.id === 'faq'" :fp="lFp" />
            <FairePartSectionCarte v-else-if="lS.id === 'carte'" :fp="lFp" :mariage="donnees.mariage" />
            <FairePartSectionFin v-else-if="lS.id === 'fin'" :fp="lFp" :c="lC" />

            <!-- III. La réponse -->
            <section v-else-if="lS.id === 'reponse'" :ref="poserZone" class="fpp-section fpi-reponse" :class="{ 'fpi-reponse--merci': lReponse && !lFormulaireVisible }">
              <template v-if="lFormulaireVisible">
                <p class="fpp-surtitre">Votre réponse</p>
                <h2 class="fpp-titre">{{ lPrenom ? `${lPrenom}, serez-vous des nôtres ?` : 'Serez-vous des nôtres ?' }}</h2>
                <p v-if="lFp.afficher.mentionReponse || lC.dateLimite" class="fpp-chapeau"><FairePartTexte :texte="lC.mentionReponse" /></p>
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
                    <a v-if="lReponse.presence && lLienAgenda" :href="lLienAgenda" download="mariage.ics" class="fpp-lien"><MIcone nom="calendrier" :taille="15" />Ajouter à mon agenda</a>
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
                  <p class="fpp-titre">Les réponses sont closes</p>
                  <p class="fpp-chapeau">Nous n’avons pas reçu de réponse de votre part. Pour toute question, écrivez directement à {{ lMaries }}.</p>
                </div>
              </template>
            </section>
          </div>
        </template>

        <footer class="fpi-pied">
          <p class="fpi-pied__mono">{{ lC.monogramme[0] }}<i>&amp;</i>{{ lC.monogramme[1] }}</p>
          <p v-if="lDateGravee" class="fpi-pied__date">{{ lDateGravee }}</p>
        </footer>

        <!-- Bouton persistant : toujours à portée de pouce -->
        <div class="fpi-repondre" :class="{ 'fpi-repondre--visible': lBoutonVisible }">
          <button type="button" class="fpi-repondre__bouton" :tabindex="lBoutonVisible ? 0 : -1" :aria-hidden="!lBoutonVisible || undefined" @click="allerA('reponse')">
            <MIcone nom="fairepart" :taille="16" />{{ lReponse ? 'Ma réponse' : 'Répondre' }}
          </button>
        </div>
      </div>
    </div>

    <FairePartEffet v-if="lEffet && lFp.enveloppe.effet !== 'aucun'" :sorte="lFp.enveloppe.effet as 'petales' | 'confettis'" :couleurs="lCouleursEffet" :fixe="!apercu" />
    <FairePartVisionneuse v-model="lIndexVisionneuse" :images="lVisionneuse.images" />
  </div>
</template>

<style scoped>
.fpi { position: relative; min-height: 100vh; min-height: 100svh; color: var(--encre); overflow-x: clip; isolation: isolate; }
.fpi--apercu { min-height: 100%; }
/* le conteneur des requêtes de largeur est à l'intérieur : sinon il deviendrait le repère des calques « fixed » (fond, pluie) */
.fpi__contenu { position: relative; z-index: 1; container-type: inline-size; min-height: inherit; }

/* ── Lecture ── */
.fpi-lecture { padding: 0 20px calc(30px + env(safe-area-inset-bottom)); }
.fpi-carte { display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 34px 0 30px; }
.fpi-carte__support { width: min(100%, 440px); transform: rotate(-0.6deg); box-shadow: 0 1px 0 rgba(90, 63, 46, 0.08), 0 26px 40px -26px rgba(51, 37, 27, 0.55); }
@container (min-width: 760px) { .fpi-carte { padding-top: 64px; } .fpi-carte__support { width: 480px; } }
.fpi-vers-reponse {
  display: inline-flex; align-items: center; gap: 6px; background: none; border: 0; padding: 10px 14px; min-height: 44px;
  font-size: 11.5px; font-weight: 500; letter-spacing: 0.16em; text-transform: uppercase; color: var(--brun);
}
.fpi-vers-reponse .m-icone { animation: fpi-descend 2.4s ease-in-out infinite; }
@keyframes fpi-descend { 0%, 100% { transform: none; } 50% { transform: translateY(3px); } }
.fpi-sommaire { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 2px 10px; max-width: 460px; margin-top: -6px; }
.fpi-sommaire a { padding: 8px 2px; font-family: var(--f-titre); font-style: italic; font-size: 17px; color: var(--terre); text-decoration: none; }
.fpi-sommaire a:hover { color: var(--encre); text-decoration: underline; text-underline-offset: 4px; text-decoration-color: var(--lin-fonce); }
.fpi-sommaire i { width: 4px; height: 4px; transform: rotate(45deg); background: var(--sauge); }
.fpi--panneaux .fpi-sommaire, .fpi--panneaux .fpi-vers-reponse { background: var(--papier-clair); padding-left: 12px; padding-right: 12px; }
.fpi-bloc { scroll-margin-top: 12px; }
/* Fond sombre : ce qui est posé directement sur le fond s'écrit en clair */
.fpi--sombre :deep(.fpo__haut), .fpi--sombre :deep(.fpo__consigne) { color: rgba(243, 235, 221, 0.82); }
.fpi--sombre .fpi-sommaire, .fpi--sombre .fpi-vers-reponse { background: var(--papier-clair); }

/* ── Réponse ── */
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

.fpi-pied { text-align: center; padding: 34px 0 20px; max-width: 600px; margin: 0 auto; }
.fpi-pied__mono { margin: 0; font-family: var(--f-titre); font-size: 34px; font-weight: 500; line-height: 1; }
.fpi-pied__mono i { font-style: italic; font-weight: 400; font-size: 26px; color: var(--sauge-fonce); margin: 0 3px; }
.fpi-pied__date { margin: 8px 0 0; font-family: var(--f-titre); font-size: 16px; letter-spacing: 0.12em; color: var(--terre); }
.fpi--panneaux .fpi-pied { background: var(--papier-clair); padding: 26px 0 22px; }

/* ── Bouton « Répondre » persistant (collé en bas, aussi dans l'aperçu) ── */
.fpi-repondre { position: sticky; bottom: calc(14px + env(safe-area-inset-bottom)); z-index: 30; display: flex; justify-content: flex-end; height: 0; pointer-events: none; }
.fpi-repondre__bouton {
  transform: translateY(-48px); display: inline-flex; align-items: center; gap: 8px; height: 46px; padding: 0 18px 0 16px;
  background: var(--encre); color: var(--papier-clair); border: 0; border-radius: var(--r); box-shadow: 0 2px 0 rgba(0, 0, 0, 0.08), 0 16px 28px -14px rgba(31, 22, 15, 0.7);
  font-size: 11.5px; font-weight: 500; letter-spacing: 0.16em; text-transform: uppercase; opacity: 0; pointer-events: none;
  transition: opacity 220ms, transform 220ms cubic-bezier(0.3, 0.1, 0.2, 1); -webkit-tap-highlight-color: transparent;
}
.fpi-repondre--visible .fpi-repondre__bouton { opacity: 1; pointer-events: auto; transform: translateY(-58px); }
.fpi-repondre__bouton:focus-visible { outline: 1.5px solid var(--encre); outline-offset: 3px; }
@container (min-width: 760px) { .fpi-repondre { justify-content: flex-end; } .fpi-repondre__bouton { margin-right: 10px; } }
</style>
