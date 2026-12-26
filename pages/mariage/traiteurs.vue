<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// IX. Traiteurs — trouver qui nourrit la fête : liste triée et filtrée, comparaison côte à côte, nos critères.
import type { BilanTraiteur, StatutTraiteur } from '~/composables/mariage/useTraiteursMariage'
import { STATUTS_TRAITEUR, dresserBilansTraiteurs, filtrerTraiteurs, filtresVierges } from '~/composables/mariage/useTraiteursMariage'
import { libelleDe } from '~/composables/mariage/useLieuxMariage'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Traiteurs · Carnet de mariage' })

const lRoute = useRoute()
const lRouter = useRouter()
const { liste: lTraiteurs, chargee, charger, creer, maj, noter } = useTraiteursMariage()
const { liste: lCriteres, charger: chargerCriteres } = useCriteresTraiteurs()
const { liste: lLieux, charger: chargerLieux } = useLieuxMariage()
const { reglages } = useReglagesTraiteurs()
const { toast } = useToast()
// La liste ne se montre qu'une fois les critères là : le premier classement affiché est déjà le bon.
const lPrete = ref(false)
onMounted(async () => { chargerLieux(); await Promise.all([charger(true), chargerCriteres(true)]); ranger(); lPrete.value = true })

function requete(pModif: Record<string, string | undefined>) {
  const lQ: Record<string, any> = { ...lRoute.query, ...pModif }
  for (const lC of Object.keys(lQ)) if (lQ[lC] === undefined) delete lQ[lC]
  lRouter.replace({ query: lQ })
}

// ── Vues, tri, filtres ────────────────────────────────────────────────────
const lVue = computed({
  get: () => (['comparer', 'criteres'].includes(String(lRoute.query.vue)) ? String(lRoute.query.vue) : 'liste'),
  set: (pV: string) => requete({ vue: pV === 'liste' ? undefined : pV }),
})
const mTris = [
  { valeur: 'classement', libelle: 'Notre classement' }, { valeur: 'cout', libelle: 'Le moins cher, tout compté' }, { valeur: 'prix', libelle: 'Prix par personne' },
  { valeur: 'nous', libelle: 'Nos notes' }, { valeur: 'avis', libelle: 'Les meilleurs avis' }, { valeur: 'route', libelle: 'Près du château' }, { valeur: 'maison', libelle: 'Près de chez nous' }, { valeur: 'nom', libelle: 'Nom' },
]
const lTri = useState('m-traiteurs-tri', () => 'classement')
const lFiltres = useState('m-traiteurs-filtres', filtresVierges)
const mFin = Number.POSITIVE_INFINITY
const mValeurs: Record<string, (pB: BilanTraiteur) => number> = {
  classement: (pB) => pB.rang ?? mFin,
  cout: (pB) => pB.cout.total ?? mFin,
  prix: (pB) => pB.traiteur.prixPersonne ?? mFin,
  nous: (pB) => (pB.nous == null ? mFin : -pB.nous),
  avis: (pB) => (pB.traiteur.avisNote == null ? mFin : -(pB.traiteur.avisNote * (pB.traiteur.avisNombre ?? 1) + 20) / ((pB.traiteur.avisNombre ?? 1) + 5)),
  route: (pB) => pB.traiteur.dureeMin ?? mFin,
  maison: (pB) => pB.traiteur.dureeMaison ?? mFin,
}
function comparer(pA: BilanTraiteur, pB: BilanTraiteur) {
  if (lTri.value === 'nom') return pA.traiteur.nom.localeCompare(pB.traiteur.nom, 'fr')
  const lA = mValeurs[lTri.value](pA); const lB = mValeurs[lTri.value](pB)
  return lA === lB ? (pA.rang ?? mFin) - (pB.rang ?? mFin) || pA.traiteur.ordre - pB.traiteur.ordre : lA - lB
}

const lBilans = computed(() => dresserBilansTraiteurs(lTraiteurs.value, lCriteres.value, reglages.value))
const lEnLice = computed(() => lBilans.value.filter((pB) => pB.traiteur.statut !== 'ecarte'))
const lEcartes = computed(() => lBilans.value.filter((pB) => pB.traiteur.statut === 'ecarte').sort((pA, pB) => pA.traiteur.nom.localeCompare(pB.traiteur.nom, 'fr')))
// L'ordre se fixe à l'arrivée, au changement de tri ou de vue. Noter ne déplace jamais une fiche.
const { liste: lRanges, deranger: lDerange, ranger } = useOrdreFige(() => lEnLice.value, (pB) => pB.traiteur.id, comparer, [lTri, () => lRoute.query.vue])
const lMontres = computed(() => filtrerTraiteurs(lRanges.value, lFiltres.value))
const lVoirEcartes = ref(false)
const lVues = computed(() => [{ valeur: 'liste', libelle: 'Les traiteurs', compte: lEnLice.value.length }, { valeur: 'comparer', libelle: 'Comparer', compte: lCompares.value.length || undefined }, { valeur: 'criteres', libelle: 'Critères', compte: lCriteres.value.length }])

const lChateau = computed(() => lLieux.value.find((pL) => pL.statut === 'retenu') ?? lLieux.value.find((pL) => /aulnes/i.test(pL.nom)))

// ── Comparaison : les fiches cochées, à défaut les quatre premières ───────
const mCleCompares = 'm-traiteurs-compares'
const lChoisis = useState<number[]>(mCleCompares, () => [])
onMounted(() => { try { lChoisis.value = JSON.parse(localStorage.getItem(mCleCompares) ?? '[]') } catch { /* rien de gardé */ } })
const lCompares = computed(() => lChoisis.value.filter((pId) => lEnLice.value.some((pB) => pB.traiteur.id === pId)))
function basculer(pId: number) {
  lChoisis.value = lChoisis.value.includes(pId) ? lChoisis.value.filter((pX) => pX !== pId) : [...lChoisis.value, pId]
  try { localStorage.setItem(mCleCompares, JSON.stringify(lChoisis.value)) } catch { /* navigation privée */ }
}
const lColonnes = computed(() => (lCompares.value.length ? lCompares.value.map((pId) => lBilans.value.find((pB) => pB.traiteur.id === pId)!) : lMontres.value.slice(0, 4)))

// ── Actions ───────────────────────────────────────────────────────────────
async function changerStatut(pB: BilanTraiteur, pS: StatutTraiteur) {
  const { id, nom, statut } = pB.traiteur
  if (await maj(id, { statut: pS })) toast(`${nom} : ${libelleDe(STATUTS_TRAITEUR, pS).toLowerCase()}`, { action: { libelle: 'Annuler', faire: () => maj(id, { statut }) } })
}
const lRapide = ref('')
async function ajoutRapide() {
  if (!lRapide.value.trim()) return
  const lT = await creer({ nom: lRapide.value.trim() })
  if (lT) { lRapide.value = ''; ouvrir(lT.id) }
}

// ── Fiche : ?fiche=<id>|nouveau & onglet= ─────────────────────────────────
const lFiche = computed<BilanTraiteur | 'nouveau' | null>(() => {
  if (lRoute.query.fiche === 'nouveau') return 'nouveau'
  return lBilans.value.find((pB) => pB.traiteur.id === Number(lRoute.query.fiche)) ?? null
})
const lOnglet = computed(() => String(lRoute.query.onglet ?? 'fiche'))
function ouvrir(pId: number | 'nouveau', pOnglet?: string) { requete({ fiche: String(pId), onglet: pOnglet }) }
const lRangFiche = computed(() => (lFiche.value && lFiche.value !== 'nouveau' ? lMontres.value.findIndex((pB) => pB.traiteur.id === (lFiche.value as BilanTraiteur).traiteur.id) : -1))
const voisin = (pSens: number) => (lRangFiche.value < 0 ? undefined : lMontres.value[lRangFiche.value + pSens]?.traiteur)
</script>

<template>
  <div class="trs">
    <MEntete chapitre="IX" titre="Traiteurs" sous-titre="Qui cuisine, avec quoi, et à quel prix.">
      <MBouton icone="plus" @click="ouvrir('nouveau')">Nouveau traiteur</MBouton>
    </MEntete>
    <p v-if="lChateau" class="trs__chateau"><MIcone nom="lieu" :taille="16" /><span>Pour {{ reglages.convives }} personnes au <NuxtLink :to="`/mariage/lieux?fiche=${lChateau.id}`">{{ lChateau.nom }}</NuxtLink>, où il n’y a qu’un four et un réfrigérateur.</span></p>

    <MSegment v-model="lVue" :options="lVues" class="trs__vues" />

    <template v-if="lVue === 'liste'">
      <FiltresTraiteurs v-model="lFiltres" v-model:tri="lTri" :tris="mTris" :montres="lMontres.length" :total="lEnLice.length" />

      <div class="trs__liste">
        <template v-if="lPrete">
          <CarteTraiteur
            v-for="lB in lMontres" :key="lB.traiteur.id" :bilan="lB" :criteres="lCriteres" :reglages="reglages" :compare="lChoisis.includes(lB.traiteur.id)"
            @ouvrir="(pO) => ouvrir(lB.traiteur.id, pO)" @statut="(pS) => changerStatut(lB, pS)" @coeur="maj(lB.traiteur.id, { coupDeCoeur: !lB.traiteur.coupDeCoeur })"
            @comparer="basculer(lB.traiteur.id)" @noter="(pC, pN) => noter(lB.traiteur.id, pC, pN)"
          />
        </template>
        <p v-else class="t-italique t-discret">On met les fiches en ordre…</p>
      </div>
      <MVide v-if="lPrete && !lMontres.length" dessin="carnet" :titre="lEnLice.length ? 'Aucun traiteur ne coche tout' : 'Aucun traiteur en lice'" :texte="lEnLice.length ? 'Retirez un filtre pour en voir davantage.' : 'Notez ici le premier dont on vous a parlé.'">
        <MBouton v-if="lEnLice.length && chargee" variante="trait" taille="petit" @click="lFiltres = filtresVierges()">Effacer les filtres</MBouton>
      </MVide>

      <form class="trs__rapide feuillet" @submit.prevent="ajoutRapide">
        <MIcone nom="plus" :taille="16" />
        <input v-model="lRapide" placeholder="Un autre traiteur à regarder…" aria-label="Nom du traiteur à ajouter" autocomplete="off">
        <MBouton type="submit" taille="petit" variante="trait" :disabled="!lRapide.trim()">Ajouter</MBouton>
      </form>

      <section v-if="lEcartes.length" class="trs__ecartes">
        <button type="button" class="trs__deplier" :aria-expanded="lVoirEcartes" @click="lVoirEcartes = !lVoirEcartes"><MIcone :nom="lVoirEcartes ? 'chevronB' : 'chevronD'" :taille="15" />{{ pluriel(lEcartes.length, 'traiteur écarté', 'traiteurs écartés') }}</button>
        <div v-if="lVoirEcartes" class="trs__liste">
          <CarteTraiteur
            v-for="lB in lEcartes" :key="lB.traiteur.id" :bilan="lB" :criteres="lCriteres" :reglages="reglages" :compare="false"
            @ouvrir="(pO) => ouvrir(lB.traiteur.id, pO)" @statut="(pS) => changerStatut(lB, pS)" @coeur="maj(lB.traiteur.id, { coupDeCoeur: !lB.traiteur.coupDeCoeur })" @noter="(pC, pN) => noter(lB.traiteur.id, pC, pN)"
          />
        </div>
      </section>
    </template>

    <ComparerTraiteurs v-else-if="lVue === 'comparer'" :bilans="lColonnes" :tous="lRanges" :choisis="lCompares" :criteres="lCriteres" :reglages="reglages" @ouvrir="(pId) => ouvrir(pId)" @basculer="basculer" />
    <CriteresTraiteurs v-else />

    <!-- Les notes ont changé le classement : on range quand on le demande -->
    <Transition name="trs-ranger">
      <button v-if="lPrete && lDerange && lVue === 'liste' && lFiche === null" type="button" class="trs__ranger" @click="ranger"><MIcone nom="rotation" :taille="16" />Le classement a changé, remettre dans l’ordre</button>
    </Transition>

    <FicheTraiteur
      :ouvert="lFiche !== null" :bilan="lFiche === 'nouveau' ? null : lFiche" :criteres="lCriteres" :reglages="reglages" :onglet="lOnglet"
      :precedent="voisin(-1)?.nom" :suivant="voisin(1)?.nom"
      @fermer="requete({ fiche: undefined, onglet: undefined })" @onglet="(pO) => requete({ onglet: pO === 'fiche' ? undefined : pO })" @cree="(pId) => ouvrir(pId)"
      @voisin="(pS) => ouvrir(voisin(pS)!.id, lRoute.query.onglet ? lOnglet : undefined)"
    />
  </div>
</template>

<style scoped>
.trs__chateau { display: flex; gap: 8px; margin: -10px 0 18px; font-size: 14px; color: var(--terre); }
.trs__chateau .m-icone { margin-top: 3px; }
.trs__chateau a { color: var(--brun); text-underline-offset: 3px; }
.trs__vues { margin-bottom: 18px; }
.trs__liste { display: flex; flex-direction: column; gap: 16px; }
.trs__rapide { display: flex; align-items: center; gap: 12px; margin-top: 16px; padding: 10px 18px; color: var(--sauge-fonce); }
.trs__rapide input { flex: 1; min-width: 0; border: 0; background: transparent; font: inherit; padding: 8px 0; outline: 0; color: var(--encre); }
.trs__rapide input::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 17px; }
.trs__rapide:focus-within { border-color: var(--brun); }
.trs__ecartes { margin-top: 26px; }
.trs__deplier { display: inline-flex; align-items: center; gap: 8px; margin-bottom: 12px; padding: 8px 0; background: none; border: 0; font-family: var(--f-titre); font-style: italic; font-size: 18px; color: var(--terre); }
.trs__ranger { position: fixed; z-index: 55; bottom: 24px; right: clamp(20px, 4vw, 56px); display: inline-flex; align-items: center; gap: 9px; padding: 11px 18px; background: var(--brun); color: var(--papier-clair); border: 0; border-radius: var(--r); font: inherit; font-size: 14px; box-shadow: var(--ombre-levee); }
.trs__ranger:hover { background: var(--noisette); }
.trs-ranger-enter-active, .trs-ranger-leave-active { transition: opacity 200ms ease; }
.trs-ranger-enter-from, .trs-ranger-leave-to { opacity: 0; }
@media (max-width: 720px) {
  .trs__ranger { right: 16px; bottom: calc(76px + env(safe-area-inset-bottom)); max-width: calc(100vw - 32px); }
}
</style>
