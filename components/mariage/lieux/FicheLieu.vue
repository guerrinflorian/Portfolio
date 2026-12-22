<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Fiche d'un lieu (tiroir) en quatre volets : la fiche, nos notes, la visite (points à vérifier), ce qui a été vérifié.
// La fiche s'enregistre avec le bouton ; notes, visite et photos s'enregistrent au fil de l'eau.
import type { BilanLieu, Critere, EtatPoint, InfoLieu, Lieu, ReglagesLieux } from '~/composables/mariage/useLieuxMariage'
import { STATUTS_LIEU, DISPOS_LIEU, PRESTATAIRES_LIEU, LITS_LIEU, PLANS_B, perimetreCout, coutLieu, calculerRoute, dureeRoute } from '~/composables/mariage/useLieuxMariage'
import { lienSite, siteLisible } from '~/composables/mariage/usePrestatairesMariage'

const props = defineProps<{ ouvert: boolean; bilan: BilanLieu | null; criteres: Critere[]; reglages: ReglagesLieux; onglet: string }>()
const emit = defineEmits<{ fermer: []; onglet: [pO: string]; cree: [pId: number] }>()
const lLieu = computed(() => props.bilan?.lieu ?? null)
const { liste: lLieux, creer, maj, supprimer, noter, constater, ajouterPoint, majPoint, retirerPoint, reprendrePoints } = useLieuxMariage()
const lApi = useApiMariage()
const { toast, erreur } = useToast()
const { confirmer } = useConfirmation()

// ── La fiche ──────────────────────────────────────────────────────────────
const mVierge = {
  nom: '', commune: '', adresse: '', statut: 'a_contacter', disponibilite: 'a_verifier', dateVisite: null, heureVisite: null,
  prixLocation: null, prixPersonne: null, frais: null, detailPrix: '', distanceKm: null, dureeMin: null, capaciteMin: null, capaciteMax: null,
  couchages: null, litsCompris: 'a_verifier', prixChambres: null, logement: '', prestataires: 'a_verifier', cuisine: '', pointsForts: '', pointsFaibles: '',
  salleNom: '', salleSurface: null, salleAssis: null, salleDetail: '', planB: 'a_verifier', planBDetail: '',
  contact: '', telephone: '', email: '', site: '', notes: '',
}
type Formulaire = Record<keyof typeof mVierge, any>
const mChamps = Object.keys(mVierge) as (keyof typeof mVierge)[]
const lForm = ref<Formulaire>({ ...mVierge } as Formulaire)
const lErreur = ref('')
const lCharge = ref(false)
watch(() => [props.ouvert, lLieu.value?.id], () => {
  if (!props.ouvert) return
  lForm.value = Object.fromEntries(mChamps.map((pC) => [pC, lLieu.value ? lLieu.value[pC] : mVierge[pC]])) as Formulaire
  lErreur.value = ''; lTrouve.value = ''
}, { immediate: true })
const lModifie = computed(() => !lLieu.value || mChamps.some((pC) => lForm.value[pC] !== lLieu.value![pC]))
const lCout = computed(() => coutLieu(lForm.value, props.reglages))

async function enregistrer() {
  if (!lForm.value.nom.trim()) { lErreur.value = 'Un nom, pour s’y retrouver.'; emit('onglet', 'fiche'); return }
  // On n'envoie que ce qui a changé : l'autre peut remplir la même fiche en même temps.
  const lD = Object.fromEntries(mChamps.filter((pC) => !lLieu.value || lForm.value[pC] !== lLieu.value[pC])
    .map((pC) => [pC, typeof lForm.value[pC] === 'string' ? lForm.value[pC].trim() : lForm.value[pC]]))
  for (const lC of ['dateVisite', 'heureVisite']) if (lD[lC] === '') lD[lC] = null
  lCharge.value = true
  const lR = lLieu.value ? await maj(lLieu.value.id, lD as Partial<Lieu>) : await creer(lD as Partial<Lieu>)
  lCharge.value = false
  if (!lR) return
  if (lLieu.value) { toast('Fiche enregistrée'); emit('fermer') } else { toast(`${lR.nom} ajouté`); emit('cree', lR.id) }
}
async function fermer() {
  if (lLieu.value && lModifie.value && !(await confirmer({ titre: 'Fermer sans enregistrer ?', message: 'Les changements de la fiche seront perdus.', valider: 'Fermer', danger: true }))) return
  emit('fermer')
}
async function retirer() {
  const lL = lLieu.value
  if (!lL || !(await confirmer({ titre: `Supprimer ${lL.nom} ?`, message: 'Ses notes et ses points de visite seront supprimés aussi. Pour le garder en mémoire, passez-le plutôt en « Écarté ».', valider: 'Supprimer', danger: true }))) return
  if (await supprimer(lL.id)) { emit('fermer'); toast(`${lL.nom} supprimé`) }
}

// ── Route ─────────────────────────────────────────────────────────────────
const lTrouve = ref('')
const lCherche = ref(false)
async function chercherRoute() {
  lCherche.value = true; lTrouve.value = ''
  try {
    const lCible = lForm.value.adresse.trim() || [lForm.value.nom, lForm.value.commune].filter(Boolean).join(', ')
    const lR = await calculerRoute(props.reglages.depart, lCible)
    lForm.value.distanceKm = lR.km; lForm.value.dureeMin = lR.min; lTrouve.value = lR.trouve
  } catch (pErr: any) { erreur(pErr?.message?.startsWith('Adresse') || pErr?.message?.startsWith('Aucun') ? pErr : new Error('Le calcul de route ne répond pas. Réessayez, ou saisissez la durée à la main.')) } finally { lCherche.value = false }
}
const lItineraire = computed(() => {
  const lCible = lLieu.value ? [lLieu.value.nom, lLieu.value.adresse || lLieu.value.commune].filter(Boolean).join(', ') : ''
  return `https://www.google.com/maps/dir/?${new URLSearchParams({ api: '1', ...(props.reglages.depart ? { origin: props.reglages.depart } : {}), destination: lCible })}`
})

// ── Photos ────────────────────────────────────────────────────────────────
const lEntree = ref<HTMLInputElement | null>(null)
const lEnvoi = ref(false)
async function envoyerPhotos(pE: Event) {
  const lChamp = pE.target as HTMLInputElement
  const lFichiers = [...(lChamp.files ?? [])]
  lChamp.value = ''
  const lId = lLieu.value?.id
  if (!lId || !lFichiers.length) return
  lEnvoi.value = true
  const lNouvelles: { id: string; url: string }[] = []
  for (const lF of lFichiers) {
    const lCorps = new FormData()
    lCorps.append('fichier', lF)
    try { lNouvelles.push(await lApi.appel('/admin/medias', { method: 'POST', body: lCorps })) } catch (pErr) { erreur(pErr) }
  }
  const lActuel = lLieux.value.find((pL) => pL.id === lId)
  if (lNouvelles.length && lActuel) await maj(lId, { photos: [...lActuel.photos, ...lNouvelles.map(({ id, url }) => ({ id, url }))] })
  lEnvoi.value = false
}
const lPhoto = ref<string | null>(null)
const enCouverture = (pId: string) => lLieu.value && maj(lLieu.value.id, { photos: [...lLieu.value.photos].sort((pA, pB) => Number(pB.id === pId) - Number(pA.id === pId)) })
const retirerPhoto = (pId: string) => lLieu.value && maj(lLieu.value.id, { photos: lLieu.value.photos.filter((pP) => pP.id !== pId) })

// ── Visite ────────────────────────────────────────────────────────────────
const lNouveauPoint = ref('')
async function ajouter() {
  if (!lLieu.value || !lNouveauPoint.value.trim()) return
  if (await ajouterPoint(lLieu.value.id, { texte: lNouveauPoint.value.trim() })) lNouveauPoint.value = ''
}
const mEtats: { valeur: EtatPoint; libelle: string }[] = [{ valeur: 'non', libelle: 'À voir' }, { valeur: 'a_suivre', libelle: 'À suivre' }, { valeur: 'oui', libelle: 'Vu' }]
const lSources = computed(() => lLieux.value.filter((pL) => pL.id !== lLieu.value?.id && pL.points.length).map((pL) => ({ valeur: pL.id, libelle: pL.nom })))
async function reprendre(pDepuis: number | null) { if (pDepuis && lLieu.value && await reprendrePoints(lLieu.value.id, pDepuis)) toast('Questions reprises') }

const lOnglets = computed(() => [
  { valeur: 'fiche', libelle: 'La fiche' },
  { valeur: 'dossier', libelle: 'Le dossier', compte: lLieu.value?.dossier.length || undefined },
  { valeur: 'notes', libelle: 'Nos notes' },
  { valeur: 'visite', libelle: 'La visite', compte: lLieu.value?.points.filter((pP) => pP.etat !== 'oui').length || undefined },
  { valeur: 'verifie', libelle: 'Vérifié', compte: lLieu.value?.verifications.length || undefined },
])
const mEtatVerif = { contredit: 'Corrigé', introuvable: 'À demander', confirme: 'Confirmé' }
const lVerifs = computed(() => (['contredit', 'introuvable', 'confirme'] as const).map((pE) => ({ etat: pE, titre: mEtatVerif[pE], liste: (lLieu.value?.verifications ?? []).filter((pV) => pV.etat === pE) })).filter((pG) => pG.liste.length))

// ── Le dossier ────────────────────────────────────────────────────────────
const mFiabilite = { officiel: 'site officiel', annuaire: 'annuaire', avis: 'avis de clients', presse: 'presse', extrait: 'aperçu, à confirmer' }
const lDossier = computed(() => {
  const lG = new Map<string, InfoLieu[]>()
  for (const lI of lLieu.value?.dossier ?? []) lG.set(lI.rubrique, [...(lG.get(lI.rubrique) ?? []), lI])
  return [...lG].map(([rubrique, liste]) => ({ rubrique, liste }))
})
const domaine = (pU: string) => { try { return new URL(pU).hostname.replace(/^www\./, '') } catch { return 'source' } }
</script>

<template>
  <MTiroir :ouvert="ouvert" :largeur="680" :surtitre="lLieu ? (lLieu.commune || 'Lieu') : 'Nouveau lieu'" :titre="lLieu ? lLieu.nom : 'Ajouter un lieu'" @fermer="fermer">
    <div class="fl">
      <MSegment v-if="lLieu" :model-value="onglet" :options="lOnglets" @update:model-value="(pV) => emit('onglet', pV)" />

      <!-- La fiche -->
      <form v-if="!lLieu || onglet === 'fiche'" class="fl" @submit.prevent="enregistrer">
        <div v-if="lLieu" class="fl__gestes">
          <a v-if="lLieu.telephone" :href="`tel:${lLieu.telephone.replace(/[^\d+]/g, '')}`" class="fl__geste"><MIcone nom="telephone" :taille="16" />Appeler</a>
          <a v-if="lLieu.email" :href="`mailto:${lLieu.email}`" class="fl__geste"><MIcone nom="mail" :taille="16" />Écrire</a>
          <a v-if="lLieu.site" :href="lienSite(lLieu.site)" target="_blank" rel="noopener" class="fl__geste"><MIcone nom="lien" :taille="16" /><span>{{ siteLisible(lLieu.site) }}</span></a>
          <a :href="lItineraire" target="_blank" rel="noopener" class="fl__geste"><MIcone nom="lieu" :taille="16" />Itinéraire</a>
        </div>

        <section v-if="lLieu" class="fl__photos">
          <figure v-for="(lP, lI) in lLieu.photos" :key="lP.id">
            <button type="button" class="fl__photo" title="Agrandir" @click="lPhoto = lP.url"><img :src="lP.url" alt="" loading="lazy"></button>
            <figcaption>
              <span v-if="lI === 0">En couverture</span><button v-else type="button" @click="enCouverture(lP.id)">En couverture</button>
              <button type="button" @click="retirerPhoto(lP.id)">Retirer</button>
            </figcaption>
          </figure>
          <button type="button" class="fl__televerser" :disabled="lEnvoi" @click="lEntree?.click()"><MIcone nom="image" :taille="22" />{{ lEnvoi ? 'Envoi…' : 'Ajouter des photos' }}</button>
          <input ref="lEntree" type="file" multiple hidden accept="image/jpeg,image/png,image/webp,image/avif" @change="envoyerPhotos">
        </section>

        <section class="fl__bloc">
          <div class="grille-2">
            <MChamp v-model="lForm.nom" libelle="Nom" requis :erreur="lErreur" :autofocus="!lLieu" autocomplete="off" />
            <MChamp v-model="lForm.commune" libelle="Commune" autocomplete="off" />
          </div>
          <MChamp v-model="lForm.adresse" libelle="Adresse" compact autocomplete="off" />
          <div class="grille-2">
            <MListe v-model="lForm.statut" libelle="Où en est-on" :options="STATUTS_LIEU" />
            <MListe v-model="lForm.disponibilite" libelle="Libre à notre date" :options="DISPOS_LIEU" />
            <MChamp v-model="lForm.dateVisite" type="date" libelle="Visite le" />
            <MChamp v-model="lForm.heureVisite" type="time" libelle="À" />
          </div>
        </section>

        <section class="fl__bloc">
          <h3 class="fl__titre">Le prix</h3>
          <div class="grille-3">
            <MChamp v-model="lForm.prixLocation" type="montant" libelle="Location" />
            <MChamp v-model="lForm.prixPersonne" type="montant" libelle="Repas, par personne" />
            <MChamp v-model="lForm.frais" type="montant" libelle="Autres frais" />
          </div>
          <p class="fl__total"><span class="pousse">Pour {{ reglages.convives }} convives<template v-if="lCout.total != null">, {{ perimetreCout(lCout) }}</template><template v-if="lCout.repas === 'estime' && lCout.total != null"> ({{ euros(reglages.repas) }} par personne pour le repas)</template></span><b>{{ euros(lCout.total) }}</b></p>
          <MChamp v-model="lForm.detailPrix" type="textarea" :lignes="3" libelle="Ce qui est compris" compact />
        </section>

        <section class="fl__bloc">
          <h3 class="fl__titre">La route</h3>
          <div class="grille-3 fl__route">
            <MChamp v-model="lForm.dureeMin" type="number" min="0" libelle="Durée, en minutes" />
            <MChamp v-model="lForm.distanceKm" type="number" min="0" libelle="Distance, en km" />
            <MBouton v-if="reglages.depart" variante="trait" taille="petit" icone="lieu" :charge="lCherche" :disabled="!lForm.nom && !lForm.adresse" @click="chercherRoute">Calculer</MBouton>
          </div>
          <p v-if="lTrouve" class="fl__trouve">{{ dureeRoute(lForm.dureeMin) }} depuis {{ reglages.depart }}. Adresse trouvée : {{ lTrouve }}. Si ce n’est pas la bonne, précisez l’adresse et recalculez.</p>
          <p v-else-if="!reglages.depart" class="fl__trouve">Indiquez votre point de départ dans « Critères » pour calculer la route.</p>
        </section>

        <section class="fl__bloc">
          <h3 class="fl__titre">La salle principale</h3>
          <div class="fl__salle">
            <MChamp v-model="lForm.salleNom" libelle="Où l’on dîne et danse" autocomplete="off" />
            <MChamp v-model="lForm.salleSurface" type="number" min="0" libelle="Surface, en m²" />
            <MChamp v-model="lForm.salleAssis" type="number" min="0" libelle="Places à table" />
          </div>
          <MChamp v-model="lForm.salleDetail" type="textarea" :lignes="4" libelle="La salle en détail" compact />
        </section>

        <section class="fl__bloc">
          <h3 class="fl__titre">La cérémonie s’il pleut</h3>
          <MListe v-model="lForm.planB" libelle="Un endroit couvert" :options="PLANS_B" />
          <MChamp v-model="lForm.planBDetail" type="textarea" :lignes="4" libelle="Où, combien de places, chauffé ou non" compact />
        </section>

        <section class="fl__bloc">
          <h3 class="fl__titre">Sur place</h3>
          <div class="grille-3">
            <MChamp v-model="lForm.capaciteMin" type="number" min="0" libelle="Invités, minimum" />
            <MChamp v-model="lForm.capaciteMax" type="number" min="0" libelle="Assis, maximum" />
            <MChamp v-model="lForm.couchages" type="number" min="0" libelle="Lits" />
          </div>
          <div class="grille-2">
            <MListe v-model="lForm.litsCompris" libelle="Lits compris dans la location" :options="LITS_LIEU" />
            <MChamp v-model="lForm.prixChambres" type="montant" libelle="Chambres en plus, au total" />
          </div>
          <MListe v-model="lForm.prestataires" libelle="Traiteur et prestataires" :options="PRESTATAIRES_LIEU" />
          <MChamp v-model="lForm.logement" type="textarea" :lignes="2" libelle="Logement" compact />
          <MChamp v-model="lForm.cuisine" type="textarea" :lignes="2" libelle="Cuisine et équipement" compact />
        </section>

        <section class="fl__bloc">
          <h3 class="fl__titre">Notre avis</h3>
          <MChamp v-model="lForm.pointsForts" type="textarea" :lignes="3" libelle="Points forts" compact />
          <MChamp v-model="lForm.pointsFaibles" type="textarea" :lignes="3" libelle="Points faibles" compact />
          <MChamp v-model="lForm.notes" type="textarea" :lignes="3" libelle="Notes" compact />
        </section>

        <section class="fl__bloc">
          <h3 class="fl__titre">Contact</h3>
          <div class="grille-2">
            <MChamp v-model="lForm.contact" libelle="Interlocuteur" compact autocomplete="off" />
            <MChamp v-model="lForm.telephone" type="tel" libelle="Téléphone" compact autocomplete="off" />
            <MChamp v-model="lForm.email" type="email" libelle="E-mail" compact autocomplete="off" />
            <MChamp v-model="lForm.site" libelle="Site" placeholder="www.…" compact autocomplete="off" />
          </div>
        </section>
        <button type="submit" hidden />
      </form>

      <!-- Le dossier -->
      <section v-else-if="onglet === 'dossier'" class="fl__verifs">
        <template v-for="lG in lDossier" :key="lG.rubrique">
          <h3 class="fl__titre">{{ lG.rubrique }}</h3>
          <dl>
            <div v-for="(lI, lN) in lG.liste" :key="lN">
              <dt>{{ lI.sujet }}</dt>
              <dd>{{ lI.texte }} <small class="fl__source"><a v-if="lI.source" :href="lI.source" target="_blank" rel="noopener">{{ domaine(lI.source) }}</a>{{ lI.source ? ', ' : '' }}{{ mFiabilite[lI.fiabilite] }}</small></dd>
            </div>
          </dl>
        </template>
        <MVide v-if="!lDossier.length" dessin="liste" titre="Pas encore de dossier" texte="Ce que l’on trouve en ligne sur ce lieu se range ici, avec ses sources." />
      </section>

      <!-- Nos notes -->
      <section v-else-if="onglet === 'notes'">
        <p class="fl__bilan">
          <template v-if="bilan?.score != null"><b>{{ bilan.score }}</b> sur 100{{ bilan.rang ? `, ${bilan.rang === 1 ? 'premier' : `${bilan.rang}e`} du classement` : `, provisoire : ${Math.round(bilan.couverture * 100)} % noté` }}</template>
          <template v-else>Pas encore de score : notez les critères ci-dessous.</template>
        </p>
        <ul class="fl__notes">
          <li v-for="lC in criteres" :key="lC.id">
            <div class="pousse">
              <h3 class="fl__critere">{{ lC.nom }} <small>poids {{ lC.poids }}</small></h3>
              <p v-if="lC.description" class="t-discret">{{ lC.description }}</p>
              <TexteSurPlace :model-value="lLieu.constats[lC.id] ?? ''" placeholder="Ce qu’on a vu, ce qu’on nous a dit…" :titre="`Remarque : ${lC.nom}`" @valider="(pT) => constater(lLieu!.id, lC.id, pT)" />
            </div>
            <NotesDuo :notes="lLieu.notesCriteres[lC.id]" :bilan="bilan?.notes[lC.id]" @noter="(pN) => noter(lLieu!.id, lC.id, pN)" />
          </li>
        </ul>
      </section>

      <!-- La visite -->
      <section v-else-if="onglet === 'visite'" class="fl__visite">
        <p v-if="lLieu.dateVisite" class="fl__bilan">Visite {{ dateLongue(lLieu.dateVisite) }}{{ lLieu.heureVisite ? ` à ${lLieu.heureVisite}` : '' }}</p>
        <ul v-if="lLieu.points.length" class="fl__points">
          <li v-for="lP in lLieu.points" :key="lP.id" :class="{ vu: lP.etat === 'oui' }">
            <div class="ligne">
              <span class="pousse fl__categorie">{{ lP.categorie }}</span>
              <span class="fl__etats" role="radiogroup" :aria-label="lP.texte">
                <button v-for="lE in mEtats" :key="lE.valeur" type="button" role="radio" :aria-checked="lP.etat === lE.valeur" @click="majPoint(lLieu!.id, lP.id, { etat: lE.valeur })">{{ lE.libelle }}</button>
              </span>
              <MBoutonIcone icone="croix" titre="Retirer ce point" :taille="30" @click="retirerPoint(lLieu!.id, lP.id)" />
            </div>
            <p class="fl__question">{{ lP.texte }}</p>
            <TexteSurPlace :model-value="lP.reponse" placeholder="Réponse…" :titre="`Réponse : ${lP.texte}`" @valider="(pT) => majPoint(lLieu!.id, lP.id, { reponse: pT })" />
          </li>
        </ul>
        <MVide v-else dessin="liste" titre="Rien à vérifier pour l’instant" texte="Écrivez vos questions avant la visite, ou reprenez celles d’un autre lieu." />
        <form class="fl__ajout" @submit.prevent="ajouter">
          <input v-model="lNouveauPoint" placeholder="Une question à poser sur place…" aria-label="Nouveau point à vérifier" autocomplete="off">
          <MBouton type="submit" taille="petit" variante="trait" icone="plus" :disabled="!lNouveauPoint.trim()">Ajouter</MBouton>
        </form>
        <MListe v-if="lSources.length" :key="`r${lLieu.id}-${lLieu.points.length}`" :model-value="null" :options="lSources" vide="Choisir un lieu…" libelle="Reprendre les questions de" compact @update:model-value="reprendre" />
      </section>

      <!-- Vérifié -->
      <section v-else class="fl__verifs">
        <p v-if="lLieu.verifieLe" class="t-discret">Recherche en ligne du {{ dateCourte(lLieu.verifieLe) }}. Personne n’a été contacté : les prix restent à confirmer par devis.</p>
        <template v-for="lG in lVerifs" :key="lG.etat">
          <h3 class="fl__titre" :class="`fl__titre--${lG.etat}`">{{ lG.titre }}</h3>
          <dl>
            <div v-for="(lV, lI) in lG.liste" :key="lI">
              <dt>{{ lV.sujet }}</dt>
              <dd>{{ lV.texte }} <a v-if="lV.source" :href="lV.source" target="_blank" rel="noopener">{{ siteLisible(lV.source).split('/')[0] }}</a></dd>
            </div>
          </dl>
        </template>
        <MVide v-if="!lVerifs.length" dessin="carnet" titre="Rien n’a été vérifié" texte="Ce volet se remplit quand les infos d’un lieu sont recoupées en ligne." />
      </section>
    </div>

    <template #pied>
      <MBouton v-if="lLieu" variante="danger" taille="petit" icone="poubelle" @click="retirer">Supprimer</MBouton>
      <span class="pousse" />
      <MBouton v-if="!lLieu || lModifie" :charge="lCharge" @click="enregistrer">{{ lLieu ? 'Enregistrer la fiche' : 'Ajouter' }}</MBouton>
      <MBouton v-else variante="trait" @click="emit('fermer')">Fermer</MBouton>
    </template>
  </MTiroir>

  <Teleport to="body"><button v-if="lPhoto" type="button" class="carnet fl__plein" aria-label="Fermer la photo" @click="lPhoto = null"><img :src="lPhoto" alt=""></button></Teleport>
</template>

<style scoped>
.fl { display: flex; flex-direction: column; gap: 26px; }
.fl__bloc { display: flex; flex-direction: column; gap: 16px; }
.fl__titre { font-family: var(--f-titre); font-weight: 500; font-size: 20px; padding-bottom: 4px; border-bottom: 1px dashed var(--lin); }
.fl__titre--contredit { color: var(--brique); }
.fl__titre--confirme { color: var(--sauge-fonce); }
.fl__gestes { display: flex; flex-wrap: wrap; gap: 8px; }
.fl__geste { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; max-width: 100%; padding: 0 14px; border: 1px solid var(--lin-fonce); border-radius: var(--r); text-decoration: none; font-size: 14px; color: var(--brun); }
.fl__geste span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fl__geste:hover { border-color: var(--brun); background: var(--papier-clair); }
.fl__photos { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.fl__photos figure { margin: 0; }
.fl__photo { display: block; width: 100%; aspect-ratio: 4 / 3; padding: 0; border: 1px solid var(--lin); background: var(--papier-fonce); overflow: hidden; }
.fl__photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.fl__photos figcaption { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--sauge-fonce); }
.fl__photos figcaption button { padding: 6px 0; background: none; border: 0; font: inherit; color: var(--terre); text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 2px; }
.fl__photos figcaption span { padding: 6px 0; }
.fl__televerser { align-self: start; width: 100%; min-width: 0; padding: 0; aspect-ratio: 4 / 3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; background: none; border: 1px dashed var(--lin-fonce); border-radius: var(--r); font: inherit; font-size: 13px; color: var(--terre); }
.fl__televerser:hover { border-color: var(--brun); color: var(--encre); }
.fl__total { display: flex; align-items: baseline; gap: 14px; font-size: 13.5px; color: var(--terre); }
.fl__total b { font-family: var(--f-titre); font-weight: 500; font-size: 27px; color: var(--encre); font-variant-numeric: lining-nums; }
.fl__route { align-items: end; }
.fl__trouve { font-size: 13px; color: var(--terre); }
.fl__bilan { font-family: var(--f-titre); font-style: italic; font-size: 18px; color: var(--terre); }
.fl__bilan b { font-style: normal; font-weight: 500; font-size: 32px; color: var(--encre); font-variant-numeric: lining-nums; }
.fl__notes, .fl__points { list-style: none; margin: 0; padding: 0; }
.fl__notes li { display: flex; gap: 22px; align-items: flex-start; padding: 16px 0; border-bottom: 1px dotted var(--lin-fonce); }
.fl__notes :deep(.nd) { width: 172px; flex-shrink: 0; }
.fl__critere { font-family: var(--f-titre); font-weight: 500; font-size: 19px; line-height: 1.2; }
.fl__critere small { font-family: var(--f-texte); font-weight: 400; font-size: 12.5px; color: var(--sauge-fonce); }
.fl__visite { display: flex; flex-direction: column; gap: 18px; }
.fl__points li { padding: 12px 0; border-bottom: 1px dotted var(--lin-fonce); }
.fl__categorie { font-size: 13px; color: var(--sauge-fonce); font-weight: 500; }
.fl__question { margin: 4px 0; }
.fl__points .vu .fl__question { color: var(--terre); }
.fl__etats { display: inline-flex; border: 1px solid var(--lin-fonce); border-radius: var(--r); }
.fl__etats button { min-height: 32px; padding: 0 10px; background: none; border: 0; border-right: 1px solid var(--lin); font: inherit; font-size: 12.5px; color: var(--terre); }
.fl__etats button:last-child { border-right: 0; }
.fl__etats button[aria-checked='true'] { background: var(--kraft); color: var(--encre); font-weight: 500; }
.fl__etats button:last-child[aria-checked='true'] { background: var(--sauge-pale); color: var(--sauge-fonce); }
.fl__ajout { display: flex; gap: 12px; align-items: center; }
.fl__ajout input { flex: 1; min-width: 0; border: 0; border-bottom: 1px solid var(--lin-fonce); background: transparent; font: inherit; padding: 8px 0; outline: 0; color: var(--encre); }
.fl__ajout input:focus { border-color: var(--brun); }
.fl__ajout input::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 17px; }
.fl__verifs { display: flex; flex-direction: column; gap: 14px; }
.fl__verifs dl { margin: 0 0 10px; }
.fl__verifs dl > div { display: grid; grid-template-columns: 130px 1fr; gap: 14px; padding: 8px 0; border-bottom: 1px dotted var(--lin); font-size: 14px; }
.fl__verifs dt { color: var(--terre); }
.fl__verifs dd { margin: 0; }
.fl__source { display: block; font-size: 12px; color: var(--terre); }
.fl__salle { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 20px; }
.fl__verifs a { color: var(--brun); white-space: nowrap; }
.fl__plein { position: fixed; inset: 0; z-index: 300; display: grid; place-items: center; padding: 16px; border: 0; background: rgba(51, 37, 27, 0.86); cursor: zoom-out; }
.fl__plein img { max-width: 100%; max-height: calc(100dvh - 32px); object-fit: contain; }
@media (max-width: 720px) {
  .fl__photos { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fl__notes li { flex-direction: column; gap: 8px; }
  .fl__notes li > * { width: 100%; }
  .fl__etats button { min-height: 40px; }
  .fl__salle { grid-template-columns: 1fr 1fr; }
  .fl__salle > :first-child { grid-column: 1 / -1; }
  .fl__verifs dl > div { grid-template-columns: 1fr; gap: 0; }
}
</style>
