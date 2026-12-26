<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// IX. Lieux — trouver où faire la fête : les fiches classées, la comparaison côte à côte, nos critères.
import type { BilanLieu, StatutLieu } from '~/composables/mariage/useLieuxMariage'
import { STATUTS_LIEU, dresserBilans, libelleDe } from '~/composables/mariage/useLieuxMariage'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Lieux · Carnet de mariage' })

const lRoute = useRoute()
const lRouter = useRouter()
const { liste: lLieux, chargee, charger, creer, maj } = useLieuxMariage()
const { liste: lCriteres, charger: chargerCriteres } = useCriteresMariage()
const { reglages } = useReglagesLieux()
const { toast } = useToast()
onMounted(() => { charger(true); chargerCriteres(true) })

function requete(pModif: Record<string, string | undefined>) {
  const lQ: Record<string, any> = { ...lRoute.query, ...pModif }
  for (const lC of Object.keys(lQ)) if (lQ[lC] === undefined) delete lQ[lC]
  lRouter.replace({ query: lQ })
}

// ── Vues et tri ───────────────────────────────────────────────────────────
const lVue = computed({
  get: () => (['comparer', 'criteres'].includes(String(lRoute.query.vue)) ? String(lRoute.query.vue) : 'liste'),
  set: (pV: string) => requete({ vue: pV === 'liste' ? undefined : pV }),
})
const lVues = computed(() => [{ valeur: 'liste', libelle: 'Les lieux', compte: lEnLice.value.length }, { valeur: 'comparer', libelle: 'Comparer' }, { valeur: 'criteres', libelle: 'Critères', compte: lCriteres.value.length }])
const mTris = [{ valeur: 'classement', libelle: 'Notre classement' }, { valeur: 'cout', libelle: 'Le moins cher' }, { valeur: 'route', libelle: 'Le plus proche' }, { valeur: 'nom', libelle: 'Nom' }]
const lTri = ref('classement')

const lBilans = computed(() => dresserBilans(lLieux.value, lCriteres.value, reglages.value))
const mFin = Number.POSITIVE_INFINITY
function comparer(pA: BilanLieu, pB: BilanLieu) {
  const lSecours = pA.lieu.ordre - pB.lieu.ordre
  const ecart = (pX: number | null, pY: number | null) => ((pX ?? mFin) === (pY ?? mFin) ? lSecours : (pX ?? mFin) - (pY ?? mFin))
  if (lTri.value === 'cout') return ecart(pA.cout.total, pB.cout.total)
  if (lTri.value === 'route') return ecart(pA.lieu.dureeMin, pB.lieu.dureeMin)
  if (lTri.value === 'nom') return pA.lieu.nom.localeCompare(pB.lieu.nom, 'fr')
  // Classement : le lieu retenu d'abord, puis les classés, puis les autres dans l'ordre d'ajout.
  return Number(pB.lieu.statut === 'retenu') - Number(pA.lieu.statut === 'retenu') || ecart(pA.rang, pB.rang)
}
const { liste: lEnLice, deranger: lDerange, ranger } = useOrdreFige(() => lBilans.value.filter((pB) => pB.lieu.statut !== 'ecarte'), (pB) => pB.lieu.id, comparer, [lTri, () => lRoute.query.vue])
const lEcartes = computed(() => lBilans.value.filter((pB) => pB.lieu.statut === 'ecarte').sort(comparer))
const lVoirEcartes = ref(false)
// Prix mélangés : certains comprennent le repas, d'autres non.
const lPrixMelanges = computed(() => {
  const lR = lEnLice.value.filter((pB) => pB.cout.total != null).map((pB) => pB.cout.repas === 'absent')
  return lR.includes(true) && lR.includes(false)
})

const lSousTitre = computed(() => {
  if (!lLieux.value.length) return 'Les endroits à visiter, nos critères et nos notes, pour choisir à deux.'
  const lProchaine = lLieux.value.filter((pL) => pL.statut === 'visite_prevue' && pL.dateVisite && pL.dateVisite >= aujourdhui()).sort((pA, pB) => pA.dateVisite!.localeCompare(pB.dateVisite!))[0]
  const lRetenu = lLieux.value.find((pL) => pL.statut === 'retenu')
  if (lRetenu) return `C’est choisi : ${lRetenu.nom}.`
  return `${pluriel(lEnLice.value.length, 'lieu', 'lieux')} en lice.${lProchaine ? ` Prochaine visite : ${lProchaine.nom}, ${dateLongue(lProchaine.dateVisite)}.` : ''}`
})

// ── Actions ───────────────────────────────────────────────────────────────
async function changerStatut(pB: BilanLieu, pS: StatutLieu) {
  const lAvant = pB.lieu.statut
  if (await maj(pB.lieu.id, { statut: pS })) toast(`${pB.lieu.nom} : ${libelleDe(STATUTS_LIEU, pS).toLowerCase()}`, { action: { libelle: 'Annuler', faire: () => maj(pB.lieu.id, { statut: lAvant }) } })
}
const lRapide = ref('')
async function ajoutRapide() {
  if (!lRapide.value.trim()) return
  const lL = await creer({ nom: lRapide.value.trim() })
  if (lL) { lRapide.value = ''; ouvrir(lL.id) }
}

// ── Fiche : ?fiche=<id>|nouveau & onglet= ─────────────────────────────────
const lFiche = computed<BilanLieu | 'nouveau' | null>(() => {
  if (lRoute.query.fiche === 'nouveau') return 'nouveau'
  return lBilans.value.find((pB) => pB.lieu.id === Number(lRoute.query.fiche)) ?? null
})
const lOnglet = computed(() => String(lRoute.query.onglet ?? 'fiche'))
function ouvrir(pId: number | 'nouveau', pOnglet?: string) { requete({ fiche: String(pId), onglet: pOnglet }) }
</script>

<template>
  <div class="lieux">
    <MEntete chapitre="IX" titre="Lieux" :sous-titre="lSousTitre">
      <MBouton icone="plus" @click="ouvrir('nouveau')">Nouveau lieu</MBouton>
    </MEntete>

    <div class="lieux__barre">
      <MSegment v-model="lVue" :options="lVues" class="pousse" />
      <MListe v-if="lVue === 'liste' && lEnLice.length > 1" v-model="lTri" :options="mTris" compact aria-label="Trier" class="lieux__tri" />
      <MBouton v-if="lDerange && lVue !== 'criteres'" variante="trait" taille="petit" @click="ranger">Remettre dans l’ordre</MBouton>
    </div>

    <p v-if="lPrixMelanges && lVue !== 'criteres'" class="lieux__avis">
      <MIcone nom="info" :taille="16" />
      <span>Certains prix comprennent le repas, d’autres non. <button type="button" @click="lVue = 'criteres'">Indiquez un prix de traiteur par personne</button> pour les comparer à égalité.</span>
    </p>

    <template v-if="lVue === 'liste'">
      <div class="lieux__liste">
        <CarteLieu v-for="lB in lEnLice" :key="lB.lieu.id" :bilan="lB" :reglages="reglages" @ouvrir="(pO) => ouvrir(lB.lieu.id, pO)" @statut="(pS) => changerStatut(lB, pS)" @coeur="maj(lB.lieu.id, { coupDeCoeur: !lB.lieu.coupDeCoeur })" />
      </div>
      <MVide v-if="chargee && !lEnLice.length" dessin="carnet" titre="Aucun lieu en lice" texte="Notez ici le premier endroit qui vous fait envie." />

      <form class="lieux__rapide feuillet" @submit.prevent="ajoutRapide">
        <MIcone nom="plus" :taille="16" />
        <input v-model="lRapide" placeholder="Un autre lieu à regarder…" aria-label="Nom du lieu à ajouter" autocomplete="off">
        <MBouton type="submit" taille="petit" variante="trait" :disabled="!lRapide.trim()">Ajouter</MBouton>
      </form>

      <section v-if="lEcartes.length" class="lieux__ecartes">
        <button type="button" class="lieux__deplier" :aria-expanded="lVoirEcartes" @click="lVoirEcartes = !lVoirEcartes"><MIcone :nom="lVoirEcartes ? 'chevronB' : 'chevronD'" :taille="15" />{{ pluriel(lEcartes.length, 'lieu écarté', 'lieux écartés') }}</button>
        <div v-if="lVoirEcartes" class="lieux__liste">
          <CarteLieu v-for="lB in lEcartes" :key="lB.lieu.id" :bilan="lB" :reglages="reglages" @ouvrir="(pO) => ouvrir(lB.lieu.id, pO)" @statut="(pS) => changerStatut(lB, pS)" @coeur="maj(lB.lieu.id, { coupDeCoeur: !lB.lieu.coupDeCoeur })" />
        </div>
      </section>
    </template>

    <ComparerLieux v-else-if="lVue === 'comparer'" :bilans="lEnLice" :criteres="lCriteres" :reglages="reglages" @ouvrir="(pId) => ouvrir(pId)" />
    <CriteresLieux v-else />

    <FicheLieu
      :ouvert="lFiche !== null" :bilan="lFiche === 'nouveau' ? null : lFiche" :criteres="lCriteres" :reglages="reglages" :onglet="lOnglet"
      @fermer="requete({ fiche: undefined, onglet: undefined })" @onglet="(pO) => requete({ onglet: pO === 'fiche' ? undefined : pO })" @cree="(pId) => ouvrir(pId)"
    />
  </div>
</template>

<style scoped>
.lieux__barre { display: flex; align-items: flex-end; gap: 24px; margin-bottom: 20px; }
.lieux__tri { width: 170px; flex-shrink: 0; }
.lieux__avis { display: flex; align-items: flex-start; gap: 9px; margin-bottom: 18px; padding: 10px 14px; background: var(--ocre-pale); border-radius: var(--r); font-size: 14px; }
.lieux__avis .m-icone { margin-top: 3px; color: var(--ocre); }
.lieux__avis button { padding: 0; background: none; border: 0; font: inherit; color: var(--brun); text-decoration: underline; text-underline-offset: 3px; }
.lieux__liste { display: flex; flex-direction: column; gap: 16px; }
.lieux__rapide { display: flex; align-items: center; gap: 12px; margin-top: 16px; padding: 10px 18px; color: var(--sauge-fonce); }
.lieux__rapide input { flex: 1; min-width: 0; border: 0; background: transparent; font: inherit; padding: 8px 0; outline: 0; color: var(--encre); }
.lieux__rapide input::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 17px; }
.lieux__rapide:focus-within { border-color: var(--brun); }
.lieux__ecartes { margin-top: 26px; }
.lieux__deplier { display: inline-flex; align-items: center; gap: 8px; margin-bottom: 12px; padding: 8px 0; background: none; border: 0; font-family: var(--f-titre); font-style: italic; font-size: 18px; color: var(--terre); }
@media (max-width: 720px) {
  .lieux__barre { flex-direction: column; align-items: stretch; gap: 10px; }
  .lieux__tri { align-self: flex-end; }
}
</style>
