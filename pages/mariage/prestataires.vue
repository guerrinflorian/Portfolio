<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// VII. Prestataires — le carnet d'adresses du mariage, rangé par métier.
// En tête, « le chemin » (à contacter → contacté → devis reçu → réservé → payé, ou écarté) sert aussi de filtre.
// Dans chaque métier, les devis se comparent d'un coup d'œil (règle au trait, écart avec le moins cher).
import type { Prestataire, StatutPrestataire } from '~/composables/mariage/usePrestatairesMariage'
import { STATUTS_PRESTATAIRE, CATEGORIES_PRESTATAIRE, statutSuivant, libelleStatut, lienSite, siteLisible } from '~/composables/mariage/usePrestatairesMariage'
import { categorieBudgetPour } from '~/composables/mariage/useBudgetMariage'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Prestataires · Carnet de mariage' })

const lRoute = useRoute()
const lRouter = useRouter()
const { liste: lPrestataires, charger, creer, maj, chargee } = usePrestatairesMariage()
const { liste: lLignes, charger: chargerBudget, creer: creerLigne } = useBudgetMariage()
const { liste: lTaches, charger: chargerTaches } = useTachesMariage()
const { toast } = useToast()

onMounted(() => { charger(true); chargerBudget(); chargerTaches() })

// ── Filtres : statut (le chemin) + recherche ──────────────────────────────
const lStatut = computed<StatutPrestataire | null>({
  get: () => (STATUTS_PRESTATAIRE.some((pS) => pS.valeur === lRoute.query.statut) ? lRoute.query.statut as StatutPrestataire : null),
  set: (pS) => { const { statut: _s, ...lQ } = lRoute.query; lRouter.replace({ query: pS ? { ...lQ, statut: pS } : lQ }) },
})
const lRecherche = ref('')
function correspond(pP: Prestataire) {
  if (lStatut.value && pP.statut !== lStatut.value) return false
  if (lRecherche.value) {
    const lTexte = normaliser(`${pP.nom} ${pP.categorie} ${pP.contact} ${pP.notes} ${pP.email}`)
    if (!normaliser(lRecherche.value).split(/\s+/).every((pM) => lTexte.includes(pM))) return false
  }
  return true
}
const lCompteStatut = (pS: StatutPrestataire) => lPrestataires.value.filter((pP) => pP.statut === pS).length

// ── Métiers ───────────────────────────────────────────────────────────────
const lCategories = computed(() => {
  const lUtilisees = [...new Set(lPrestataires.value.map((pP) => pP.categorie).filter(Boolean))]
  const lConnues = CATEGORIES_PRESTATAIRE.filter((pC) => lUtilisees.includes(pC))
  const lAutres = lUtilisees.filter((pC) => !CATEGORIES_PRESTATAIRE.includes(pC)).sort((pA, pB) => pA.localeCompare(pB, 'fr'))
  return [...lConnues, ...lAutres]
})
const lToutesCategories = computed(() => [...new Set([...CATEGORIES_PRESTATAIRE, ...lCategories.value])])
const mRangStatut: Record<StatutPrestataire, number> = { paye: 0, reserve: 1, devis_recu: 2, contacte: 3, a_contacter: 4, ecarte: 5 }

const lMetiers = computed(() => {
  const lNoms = [...lCategories.value]
  if (lPrestataires.value.some((pP) => !pP.categorie)) lNoms.push('')
  return lNoms.map((pNom) => {
    const lTous = lPrestataires.value.filter((pP) => pP.categorie === pNom)
    const lVisibles = lTous.filter(correspond).sort((pA, pB) => mRangStatut[pA.statut] - mRangStatut[pB.statut] || pA.nom.localeCompare(pB.nom, 'fr'))
    // Comparaison des devis : seulement parmi ceux qui ne sont pas écartés.
    const lDevis = lTous.filter((pP) => pP.montantDevis != null && pP.statut !== 'ecarte').map((pP) => pP.montantDevis!)
    const lRetenu = lTous.find((pP) => pP.statut === 'reserve' || pP.statut === 'paye') ?? null
    return {
      nom: pNom, tous: lTous, visibles: lVisibles, retenu: lRetenu,
      min: lDevis.length ? Math.min(...lDevis) : null,
      max: Math.max(0, ...lTous.map((pP) => pP.montantDevis ?? 0)),
      nbDevis: lDevis.length,
    }
  }).filter((pM) => pM.visibles.length)
})

function resumeMetier(pM: (typeof lMetiers.value)[number]) {
  if (pM.retenu) return `${pM.retenu.statut === 'paye' ? 'Réglé' : 'Retenu'} : ${pM.retenu.nom}`
  if (pM.nbDevis > 1) return `${pM.nbDevis} devis, de ${euros(pM.min)} à ${euros(Math.max(...pM.tous.filter((pP) => pP.statut !== 'ecarte').map((pP) => pP.montantDevis ?? 0)))}`
  if (pM.nbDevis === 1) return '1 devis'
  return ''
}

// ── Chiffres de l'en-tête ────────────────────────────────────────────────
const lNbRetenus = computed(() => lPrestataires.value.filter((pP) => pP.statut === 'reserve' || pP.statut === 'paye').length)
const lAComparer = computed(() => lMetiers.value.filter((pM) => !pM.retenu && pM.nbDevis > 1).map((pM) => pM.nom.toLowerCase()))
const lSousTitre = computed(() => {
  if (!lPrestataires.value.length) return 'Le carnet d’adresses du mariage : le lieu, le traiteur, le photographe… et où en est chacun.'
  let lT = `${pluriel(lPrestataires.value.length, 'prestataire')} dans le carnet, ${lNbRetenus.value} retenu${lNbRetenus.value > 1 ? 's' : ''}.`
  if (lAComparer.value.length) lT += ` Des devis à comparer : ${lAComparer.value.join(', ')}.`
  return lT
})

// ── Actions ───────────────────────────────────────────────────────────────
async function changerStatut(pP: Prestataire, pS: StatutPrestataire) {
  const lAvant = pP.statut
  const lR = await maj(pP.id, { statut: pS })
  if (!lR) return
  const lAuBudget = lLignes.value.some((pL) => pL.prestataireId === pP.id)
  if (pS === 'reserve' && !lAuBudget && pP.montantDevis) {
    toast(`${pP.nom} : réservé`, { action: { libelle: 'Mettre au budget', faire: () => mettreAuBudget(pP) } })
  } else toast(`${pP.nom} : ${libelleStatut(pS).toLowerCase()}`, { action: { libelle: 'Annuler', faire: () => maj(pP.id, { statut: lAvant }) } })
}
async function mettreAuBudget(pP: Prestataire) {
  if (await creerLigne({ libelle: pP.nom, categorie: categorieBudgetPour(pP.categorie), prevu: pP.montantDevis ?? 0, paye: pP.acompte ?? 0, prestataireId: pP.id })) toast('Ajouté au budget')
}
const lOptionsStatut = STATUTS_PRESTATAIRE.map((pS) => ({ valeur: pS.valeur, libelle: pS.libelle }))
const lTel = (pP: Prestataire) => pP.telephone.replace(/[^\d+]/g, '')
const lNbTaches = (pP: Prestataire) => lTaches.value.filter((pT) => pT.prestataireId === pP.id && !pT.faite).length

// ── Ajout rapide ──────────────────────────────────────────────────────────
const lRapide = reactive({ nom: '', categorie: 'Traiteur' })
const lRapideChamp = ref<HTMLInputElement | null>(null)
async function ajoutRapide() {
  if (!lRapide.nom.trim()) { lRapideChamp.value?.focus(); return }
  const lP = await creer({ nom: lRapide.nom.trim(), categorie: lRapide.categorie, statut: 'a_contacter' })
  if (lP) { toast(`${lP.nom} ajouté`); lRapide.nom = ''; lRapideChamp.value?.focus() }
}

// ── Fiche (tiroir) : ?fiche=<id> | nouveau ────────────────────────────────
const lFiche = computed(() => {
  const lV = lRoute.query.fiche
  if (lV === 'nouveau') return 'nouveau'
  const lId = Number(lV)
  return lId ? lPrestataires.value.find((pP) => pP.id === lId) ?? null : null
})
function ouvrirFiche(pId: number | 'nouveau') { lRouter.replace({ query: { ...lRoute.query, fiche: String(pId) } }) }
function fermerFiche() { const { fiche: _f, ...lQ } = lRoute.query; lRouter.replace({ query: lQ }) }
</script>

<template>
  <div class="presta">
    <MEntete chapitre="VII" titre="Prestataires" :sous-titre="lSousTitre">
      <MBouton icone="plus" class="masque-mobile" @click="ouvrirFiche('nouveau')">Nouveau prestataire</MBouton>
    </MEntete>

    <!-- Le chemin : chaque étape compte ses prestataires, et filtre au toucher -->
    <nav class="chemin apparait" aria-label="Filtrer par étape">
      <ol class="chemin__etapes">
        <li v-for="lS in STATUTS_PRESTATAIRE.filter((pS) => pS.valeur !== 'ecarte')" :key="lS.valeur">
          <button type="button" class="chemin__etape" :class="{ actif: lStatut === lS.valeur, vide: !lCompteStatut(lS.valeur) }" :aria-pressed="lStatut === lS.valeur" @click="lStatut = lStatut === lS.valeur ? null : lS.valeur">
            <StatutPrestataire :statut="lS.valeur" seul />
            <b>{{ lCompteStatut(lS.valeur) }}</b>
            <span>{{ lS.libelle }}</span>
          </button>
        </li>
      </ol>
      <button type="button" class="chemin__etape chemin__etape--ecarte" :class="{ actif: lStatut === 'ecarte', vide: !lCompteStatut('ecarte') }" :aria-pressed="lStatut === 'ecarte'" @click="lStatut = lStatut === 'ecarte' ? null : 'ecarte'">
        <StatutPrestataire statut="ecarte" seul />
        <b>{{ lCompteStatut('ecarte') }}</b>
        <span>Écartés</span>
      </button>
    </nav>

    <div class="presta__outils apparait">
      <label class="presta__recherche">
        <MIcone nom="recherche" :taille="17" />
        <input v-model="lRecherche" type="search" placeholder="Chercher un nom, un métier…" aria-label="Rechercher">
      </label>
      <MBouton v-if="lStatut || lRecherche" variante="discret" taille="petit" icone="croix" @click="lStatut = null; lRecherche = ''">Tout afficher</MBouton>
    </div>

    <div class="feuillet presta__feuillet apparait">
      <form class="rapide" @submit.prevent="ajoutRapide">
        <MIcone nom="plus" :taille="16" class="rapide__plus" />
        <input ref="lRapideChamp" v-model="lRapide.nom" class="rapide__champ" placeholder="Nom du prestataire" aria-label="Nom du prestataire" autocomplete="off">
        <span class="rapide__options">
          <MChoixDiscret v-model="lRapide.categorie" :options="lToutesCategories" titre="Métier"><MEtiquette :texte="lRapide.categorie" /></MChoixDiscret>
          <MBouton type="submit" taille="petit" variante="trait" :disabled="!lRapide.nom.trim()">Ajouter</MBouton>
        </span>
      </form>

      <section v-for="lM in lMetiers" :key="lM.nom || '—'" class="metier">
        <header class="metier__tete">
          <h2 class="metier__nom">{{ lM.nom || 'Sans catégorie' }}</h2>
          <span class="metier__resume">{{ resumeMetier(lM) }}</span>
        </header>

        <ul class="liste">
          <li v-for="lP in lM.visibles" :key="lP.id" class="presta-ligne" :class="{ 'presta-ligne--ecarte': lP.statut === 'ecarte', 'presta-ligne--retenu': lP === lM.retenu }">
            <button type="button" class="presta-ligne__nom" @click="ouvrirFiche(lP.id)">
              <span class="presta-ligne__titre">{{ lP.nom }}</span>
              <span v-if="lP.contact" class="presta-ligne__contact">{{ lP.contact }}</span>
            </button>

            <span class="presta-ligne__statut">
              <MChoixDiscret :model-value="lP.statut" :options="lOptionsStatut" titre="Où en est-on" @update:model-value="(pV) => changerStatut(lP, pV)">
                <StatutPrestataire :statut="lP.statut" />
              </MChoixDiscret>
              <button
                v-if="statutSuivant(lP.statut)" type="button" class="presta-ligne__avancer masque-mobile"
                :title="`Passer à « ${libelleStatut(statutSuivant(lP.statut)!)} »`" @click="changerStatut(lP, statutSuivant(lP.statut)!)"
              >
                <MIcone nom="fleche" :taille="13" /> {{ libelleStatut(statutSuivant(lP.statut)!).toLowerCase() }}
              </button>
            </span>

            <span class="presta-ligne__devis">
              <template v-if="lP.montantDevis != null">
                <span class="presta-ligne__montant">{{ euros(lP.montantDevis) }}</span>
                <span v-if="lM.nbDevis > 1" class="regle" :title="`Devis comparés dans « ${lM.nom} »`"><i :style="{ width: `${(lP.montantDevis / lM.max) * 100}%` }" /></span>
                <span v-if="lM.nbDevis > 1 && lP.statut !== 'ecarte'" class="presta-ligne__ecart" :class="{ 'presta-ligne__ecart--min': lP.montantDevis === lM.min }">
                  {{ lP.montantDevis === lM.min ? 'le moins cher' : `+ ${euros(lP.montantDevis - (lM.min ?? 0))}` }}
                </span>
                <span v-if="lP.acompte" class="presta-ligne__acompte">acompte {{ euros(lP.acompte) }}</span>
              </template>
              <span v-else class="presta-ligne__sans">pas de devis</span>
            </span>

            <NoteEtoiles :model-value="lP.note" modifiable class="presta-ligne__note" @update:model-value="(pV) => maj(lP.id, { note: pV })" />

            <span class="presta-ligne__gestes">
              <a v-if="lP.telephone" :href="`tel:${lTel(lP)}`" class="geste" :title="`Appeler ${lP.telephone}`" :aria-label="`Appeler ${lP.nom}`"><MIcone nom="telephone" :taille="16" /></a>
              <a v-if="lP.email" :href="`mailto:${lP.email}`" class="geste" :title="lP.email" :aria-label="`Écrire à ${lP.nom}`"><MIcone nom="mail" :taille="16" /></a>
              <a v-if="lP.site" :href="lienSite(lP.site)" target="_blank" rel="noopener" class="geste" :title="siteLisible(lP.site)" :aria-label="`Site de ${lP.nom}`"><MIcone nom="lien" :taille="16" /></a>
              <span v-if="lNbTaches(lP)" class="presta-ligne__taches" :title="`${lNbTaches(lP)} tâche(s) en cours`"><MIcone nom="taches" :taille="14" /> {{ lNbTaches(lP) }}</span>
            </span>
          </li>
        </ul>
      </section>

      <MVide
        v-if="chargee && !lMetiers.length"
        :dessin="lPrestataires.length ? 'liste' : 'carnet'"
        :titre="lPrestataires.length ? 'Personne à cette étape' : 'Le carnet d’adresses est vide'"
        :texte="lPrestataires.length ? 'Choisissez une autre étape du chemin, ou effacez la recherche.' : 'Commencez par le lieu et le traiteur : tout le reste en découle.'"
      >
        <MBouton v-if="lPrestataires.length" variante="trait" taille="petit" @click="lStatut = null; lRecherche = ''">Tout afficher</MBouton>
      </MVide>
    </div>

    <FichePrestataire :ouvert="lFiche !== null" :prestataire="lFiche === 'nouveau' ? null : lFiche" :categories="lToutesCategories" @fermer="fermerFiche" />
  </div>
</template>

<style scoped>
.presta { display: flex; flex-direction: column; }

/* Le chemin */
.chemin { display: flex; align-items: stretch; gap: 0; margin-bottom: 18px; }
.chemin__etapes { list-style: none; margin: 0; padding: 0; flex: 1; display: grid; grid-template-columns: repeat(5, 1fr); position: relative; }
.chemin__etapes::before { content: ''; position: absolute; left: 10%; right: 10%; top: 22px; border-top: 1px solid var(--lin-fonce); }
.chemin__etape {
  position: relative; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 15px 4px 10px;
  background: none; border: 1px solid transparent; border-radius: var(--r); font: inherit; color: var(--terre); transition: background var(--transition), border-color var(--transition);
}
.chemin__etape :deep(.sp__signe) { width: 15px; height: 15px; border-radius: 50%; background: var(--papier); box-shadow: 0 0 0 4px var(--papier); }
.chemin__etape b { font-family: var(--f-titre); font-weight: 500; font-size: 30px; line-height: 1.05; color: var(--encre); margin-top: 6px; font-variant-numeric: lining-nums; }
.chemin__etape span:last-child { font-size: 11px; letter-spacing: 0.13em; text-transform: uppercase; font-weight: 500; }
.chemin__etape:hover { background: var(--papier-clair); border-color: var(--lin); }
.chemin__etape.vide b { color: var(--sable); }
.chemin__etape.actif { background: var(--papier-clair); border-color: var(--brun); }
.chemin__etape.actif :deep(.sp__signe) { box-shadow: 0 0 0 4px var(--papier-clair); background: var(--papier-clair); }
.chemin__etape--ecarte { width: 110px; flex-shrink: 0; margin-left: 18px; border-left: 1px dashed var(--lin-fonce); border-radius: 0; }
.chemin__etape--ecarte.actif { border: 1px solid var(--brique); border-radius: var(--r); }

.presta__outils { display: flex; gap: 14px; align-items: flex-end; margin-bottom: 14px; }
.presta__recherche { flex: 1; max-width: 420px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid var(--lin-fonce); padding: 4px 0; color: var(--terre); }
.presta__recherche:focus-within { border-color: var(--brun); color: var(--encre); }
.presta__recherche input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font: inherit; font-size: 15px; padding: 6px 0; color: var(--encre); }
.presta__recherche input::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 17px; }
.presta__recherche input::-webkit-search-cancel-button { display: none; }

/* Feuillet + ajout rapide */
.presta__feuillet { overflow: hidden; }
.rapide { display: flex; align-items: center; gap: 14px; padding: 10px 16px; border-bottom: 1px dashed var(--lin-fonce); background: var(--papier); }
.rapide__plus { color: var(--sauge-fonce); flex-shrink: 0; }
.rapide__champ { flex: 1; min-width: 0; border: 0; border-bottom: 1px solid transparent; background: transparent; font: inherit; font-size: 15px; padding: 6px 0; outline: 0; color: var(--encre); }
.rapide__champ::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 17px; }
.rapide__champ:focus { border-bottom-color: var(--brun); }
.rapide__options { display: flex; align-items: center; gap: 12px; }

/* Un métier */
.metier { border-bottom: 1px solid var(--lin); padding-bottom: 6px; }
.metier:last-of-type { border-bottom: 0; }
.metier__tete { display: flex; align-items: baseline; gap: 14px; flex-wrap: wrap; padding: 18px 22px 4px; }
.metier__nom { font-family: var(--f-titre); font-style: italic; font-weight: 400; font-size: 23px; }
.metier__resume { font-size: 13px; color: var(--terre); }

.liste { list-style: none; margin: 0; padding: 0 22px; }
.presta-ligne {
  display: grid; grid-template-columns: minmax(170px, 1.35fr) minmax(190px, 1.1fr) minmax(170px, 1fr) 96px 110px;
  align-items: center; gap: 18px; padding: 12px 0; border-bottom: 1px dotted var(--lin);
}
.presta-ligne:last-child { border-bottom: 0; }
.presta-ligne__nom { display: flex; flex-direction: column; align-items: flex-start; gap: 1px; background: none; border: 0; padding: 0; text-align: left; font: inherit; color: inherit; min-width: 0; }
.presta-ligne__titre { font-size: 15.5px; font-weight: 500; letter-spacing: 0.01em; }
.presta-ligne__nom:hover .presta-ligne__titre { text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }
.presta-ligne__contact { font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--terre); line-height: 1.2; }
.presta-ligne--retenu .presta-ligne__titre::after { content: ''; display: inline-block; width: 6px; height: 6px; margin-left: 8px; vertical-align: 3px; transform: rotate(45deg); background: var(--sauge); }
.presta-ligne--ecarte .presta-ligne__nom, .presta-ligne--ecarte .presta-ligne__devis, .presta-ligne--ecarte .presta-ligne__note { opacity: 0.5; }
.presta-ligne--ecarte .presta-ligne__titre { text-decoration: line-through; text-decoration-color: var(--sable); }

.presta-ligne__statut { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.presta-ligne__avancer {
  display: inline-flex; align-items: center; gap: 4px; padding: 2px 6px; background: none; border: 1px solid transparent; border-radius: var(--r);
  font: inherit; font-size: 12px; color: var(--sable); opacity: 0; transition: opacity var(--transition), color var(--transition), border-color var(--transition);
}
.presta-ligne:hover .presta-ligne__avancer, .presta-ligne__avancer:focus-visible { opacity: 1; }
.presta-ligne__avancer:hover { color: var(--brun); border-color: var(--lin-fonce); }

.presta-ligne__devis { display: grid; grid-template-columns: auto 1fr; align-items: baseline; column-gap: 10px; row-gap: 3px; }
.presta-ligne__montant { font-size: 15px; font-variant-numeric: tabular-nums; }
.regle { align-self: center; height: 7px; position: relative; border-bottom: 1px solid var(--lin); }
.regle i { position: absolute; left: 0; bottom: -1px; height: 7px; border: 1px solid var(--terre); border-bottom: 0; border-right-width: 1.5px; }
.presta-ligne__ecart { grid-column: 1 / -1; font-size: 12px; color: var(--terre); }
.presta-ligne__ecart--min { color: var(--sauge-fonce); font-family: var(--f-titre); font-style: italic; font-size: 14px; }
.presta-ligne__acompte { grid-column: 1 / -1; font-size: 12px; color: var(--terre); }
.presta-ligne__sans { font-family: var(--f-titre); font-style: italic; color: var(--sable); font-size: 15px; }

.presta-ligne__gestes { display: flex; align-items: center; justify-content: flex-end; gap: 2px; }
.geste { width: 34px; height: 34px; display: grid; place-items: center; color: var(--terre); border: 1px solid transparent; border-radius: var(--r); transition: all var(--transition); }
.geste:hover { color: var(--encre); border-color: var(--lin-fonce); background: var(--papier-clair); }
.presta-ligne__taches { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; color: var(--terre); margin-left: 4px; }

@media (max-width: 1180px) {
  .presta-ligne { grid-template-columns: minmax(150px, 1.3fr) minmax(170px, 1fr) minmax(150px, 1fr) 96px; }
  .presta-ligne__gestes { grid-column: 1 / -1; justify-content: flex-start; margin: -6px 0 0 -8px; }
  .presta-ligne__gestes:empty { display: none; }
}
@media (max-width: 720px) {
  .chemin { flex-direction: column; gap: 6px; margin: 0 -16px 14px; padding: 0 8px; }
  .chemin__etapes::before { top: 19px; }
  .chemin__etape { padding: 12px 0 8px; }
  .chemin__etape b { font-size: 24px; margin-top: 4px; }
  .chemin__etape span:last-child { font-size: 9.5px; letter-spacing: 0.05em; white-space: nowrap; }
  .chemin__etape--ecarte { width: auto; margin: 0 8px; flex-direction: row; justify-content: center; gap: 10px; padding: 6px; border-left: 0; border-top: 1px dashed var(--lin-fonce); border-radius: 0; }
  .chemin__etape--ecarte b { font-size: 18px; margin: 0; }
  .presta__recherche { max-width: none; }
  .rapide { flex-wrap: wrap; gap: 8px 12px; padding: 10px 14px; }
  .rapide__champ { flex-basis: calc(100% - 30px); }
  .rapide__options { width: 100%; padding-left: 30px; justify-content: space-between; }
  .metier__tete { padding: 16px 14px 2px; }
  .metier__nom { font-size: 21px; }
  .liste { padding: 0 14px; }
  .presta-ligne { grid-template-columns: 1fr auto; gap: 6px 12px; padding: 14px 0 10px; align-items: start; }
  .presta-ligne__nom { grid-column: 1; grid-row: 1; }
  .presta-ligne__note { grid-column: 2; grid-row: 1; margin-top: 3px; }
  .presta-ligne__statut { grid-column: 1; grid-row: 2; }
  .presta-ligne__devis { grid-column: 2; grid-row: 2; grid-template-columns: 64px auto; justify-items: end; text-align: right; }
  .presta-ligne__devis .regle { grid-row: 1; grid-column: 1; width: 64px; }
  .presta-ligne__montant { grid-row: 1; grid-column: 2; }
  .presta-ligne__sans { grid-column: 1 / -1; }
  .presta-ligne__gestes { grid-column: 1 / -1; grid-row: 3; margin: -2px 0 0 -10px; justify-content: flex-start; }
  .presta-ligne__gestes:empty { display: none; }
  .geste { width: 42px; height: 42px; }
}
</style>
