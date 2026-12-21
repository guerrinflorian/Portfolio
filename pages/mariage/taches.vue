<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// VIII. Tâches — le rétroplanning façon carnet : chapitres (« 12 mois avant »… « La semaine J » + ceux créés),
// coche tracée, qui s'en occupe, échéances (en retard en brique), prestataire lié, ajout rapide,
// rangement par glisser (souris) ou par flèches (mode « Ranger », au doigt). Filtres : ?filtre=retard | moi.
import type { Tache, PourTache } from '~/composables/mariage/useTachesMariage'
import { CATEGORIES_TACHES, enRetard } from '~/composables/mariage/useTachesMariage'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Tâches · Carnet de mariage' })

const lRoute = useRoute()
const lRouter = useRouter()
const { utilisateur } = useSessionMariage()
const { maries } = useParametresMariage()
const { liste: lTaches, charger, creer, maj, chargee, reordonner } = useTachesMariage()
const { liste: lPrestataires, charger: chargerPrestataires } = usePrestatairesMariage()
const { toast } = useToast()

onMounted(() => { charger(true); chargerPrestataires() })

// ── Filtres (synchronisés avec l'URL) ─────────────────────────────────────
type Filtre = 'toutes' | 'moi' | 'retard'
const lFiltre = computed<Filtre>({
  get: () => (['moi', 'retard'].includes(String(lRoute.query.filtre)) ? lRoute.query.filtre as Filtre : 'toutes'),
  set: (pF) => { const { filtre: _f, ...lQ } = lRoute.query; lRouter.replace({ query: pF === 'toutes' ? lQ : { ...lQ, filtre: pF } }) },
})
const lAfficherFaites = ref(true)
onMounted(() => { try { lAfficherFaites.value = localStorage.getItem('m-taches-faites') !== 'non' } catch { /* */ } })
watch(lAfficherFaites, (pV) => { try { localStorage.setItem('m-taches-faites', pV ? 'oui' : 'non') } catch { /* */ } })

const lMoi = computed<PourTache | null>(() => (utilisateur.value?.identifiant === 'florian' || utilisateur.value?.identifiant === 'lisa' ? utilisateur.value.identifiant : null))
const estPourMoi = (pT: Tache) => pT.pour === 'nous' || pT.pour === lMoi.value

// Tâches cochées à l'instant : restent visibles un moment même si les faites sont masquées.
const lRecentes = ref<Set<number>>(new Set())
function visible(pT: Tache) {
  if (pT.faite && !lAfficherFaites.value && !lRecentes.value.has(pT.id)) return false
  if (lFiltre.value === 'retard') return enRetard(pT) || lRecentes.value.has(pT.id)
  if (lFiltre.value === 'moi') return estPourMoi(pT)
  return true
}

// ── Chapitres ─────────────────────────────────────────────────────────────
const lCategories = computed(() => {
  const lAutres = [...new Set(lTaches.value.map((pT) => pT.categorie).filter((pC) => pC && !CATEGORIES_TACHES.includes(pC)))].sort((pA, pB) => pA.localeCompare(pB, 'fr'))
  return [...CATEGORIES_TACHES, ...lAutres]
})
const lTrieesParChapitre = computed(() => {
  const lOrdre = [...lCategories.value, '']
  return [...lTaches.value].sort((pA, pB) => lOrdre.indexOf(pA.categorie) - lOrdre.indexOf(pB.categorie) || pA.ordre - pB.ordre || pA.id - pB.id)
})
const lChapitres = computed(() => {
  const lNoms = [...lCategories.value]
  if (lTaches.value.some((pT) => !pT.categorie)) lNoms.push('')
  return lNoms.map((pNom) => {
    const lToutes = lTrieesParChapitre.value.filter((pT) => pT.categorie === pNom)
    return {
      nom: pNom,
      toutes: lToutes,
      visibles: lToutes.filter(visible),
      faites: lToutes.filter((pT) => pT.faite).length,
      retard: lToutes.filter(enRetard).length,
    }
  }).filter((pC) => pC.toutes.length || CATEGORIES_TACHES.includes(pC.nom))
})
const lReplies = ref<Set<string>>(new Set())
function replier(pNom: string) { const lS = new Set(lReplies.value); lS.has(pNom) ? lS.delete(pNom) : lS.add(pNom); lReplies.value = lS }

// ── Chiffres ──────────────────────────────────────────────────────────────
const lNbFaites = computed(() => lTaches.value.filter((pT) => pT.faite).length)
const lNbRetard = computed(() => lTaches.value.filter(enRetard).length)
const lNbMoi = computed(() => lTaches.value.filter((pT) => !pT.faite && estPourMoi(pT)).length)
const lProchaine = computed(() => lTaches.value.filter((pT) => !pT.faite && pT.echeance && pT.echeance >= aujourdhui()).sort((pA, pB) => pA.echeance!.localeCompare(pB.echeance!))[0] ?? null)
const lSousTitre = computed(() => {
  if (!lTaches.value.length) return 'Le rétroplanning, chapitre par chapitre.'
  const lReste = lTaches.value.length - lNbFaites.value
  if (!lReste) return 'Tout est coché. Il ne reste plus qu’à se marier.'
  return `${pluriel(lReste, 'chose')} à faire, chapitre par chapitre${lProchaine.value ? `. Prochaine échéance : « ${lProchaine.value.titre} », ${dateBreve(lProchaine.value.echeance).replace(/\.$/, '')}.` : '.'}`
})
const lPourcent = computed(() => (lTaches.value.length ? Math.round((lNbFaites.value / lTaches.value.length) * 100) : 0))

// ── Actions sur une tâche ─────────────────────────────────────────────────
async function cocher(pT: Tache, pFaite: boolean) {
  if (pFaite) {
    lRecentes.value = new Set(lRecentes.value).add(pT.id)
    setTimeout(() => { const lS = new Set(lRecentes.value); lS.delete(pT.id); lRecentes.value = lS }, 1600)
  }
  const lR = await maj(pT.id, { faite: pFaite })
  if (lR && pFaite) toast(`« ${pT.titre} » : fait`, { action: { libelle: 'Annuler', faire: () => maj(pT.id, { faite: false }) } })
}
const lOptionsPour = computed(() => [
  { valeur: 'florian', libelle: `Pour ${maries.value.prenom1}` },
  { valeur: 'lisa', libelle: `Pour ${maries.value.prenom2}` },
  { valeur: 'nous', libelle: 'Pour tous les deux' },
])
const lNomPresta = (pId: number | null) => lPrestataires.value.find((pP) => pP.id === pId)?.nom ?? null

// ── Ajout rapide ──────────────────────────────────────────────────────────
const lRapide = reactive({ titre: '', categorie: '', pour: 'nous' as PourTache })
const lRapideChamp = ref<HTMLInputElement | null>(null)
watch(() => lTaches.value.length, () => {
  // Par défaut : le chapitre en cours (le premier qui a encore quelque chose à faire).
  if (!lRapide.categorie) lRapide.categorie = lChapitres.value.find((pC) => pC.toutes.some((pT) => !pT.faite))?.nom ?? CATEGORIES_TACHES[0]
}, { immediate: true })
async function ajoutRapide() {
  const lTitre = lRapide.titre.trim()
  if (!lTitre) { lRapideChamp.value?.focus(); return }
  const lApres = lTaches.value.filter((pT) => pT.categorie === lRapide.categorie)
  const lT = await creer({ titre: lTitre, categorie: lRapide.categorie, pour: lRapide.pour, ordre: lApres.length ? Math.max(...lApres.map((pT) => pT.ordre)) + 1 : undefined })
  if (lT) { lRapide.titre = ''; lRapideChamp.value?.focus(); toast('Tâche ajoutée') }
}
function ajouterDans(pChapitre: string) {
  lRapide.categorie = pChapitre
  lRapideChamp.value?.focus()
  lRapideChamp.value?.scrollIntoView({ block: 'center', behavior: 'smooth' })
}

// ── Fiche (tiroir) : ?fiche=<id> | nouveau ────────────────────────────────
const lFiche = computed(() => {
  const lV = lRoute.query.fiche
  if (lV === 'nouveau') return 'nouveau'
  const lId = Number(lV)
  return lId ? lTaches.value.find((pT) => pT.id === lId) ?? null : null
})
function ouvrirFiche(pId: number | 'nouveau') { lRouter.replace({ query: { ...lRoute.query, fiche: String(pId) } }) }
function fermerFiche() { const { fiche: _f, ...lQ } = lRoute.query; lRouter.replace({ query: lQ }) }
const lModeleNouvelle = computed(() => ({ categorie: lRapide.categorie, pour: lRapide.pour, prestataireId: Number(lRoute.query.prestataire) || null }))

// ── Ranger : glisser à la souris, flèches au doigt ────────────────────────
const lRanger = ref(false)
const lGlissee = ref<number | null>(null)
const lCible = ref<{ id: number | null; chapitre: string; avant: boolean } | null>(null)
let lFantome: HTMLElement | null = null
let lDepart = { x: 0, y: 0 }
let lEnAttente: Tache | null = null

function commencerGlisser(pE: PointerEvent, pT: Tache) {
  if (pE.button !== 0) return
  lEnAttente = pT
  lDepart = { x: pE.clientX, y: pE.clientY }
  window.addEventListener('pointermove', bougerGlisser, { passive: false })
  window.addEventListener('pointerup', finirGlisser)
  window.addEventListener('pointercancel', finirGlisser)
}
function bougerGlisser(pE: PointerEvent) {
  if (!lEnAttente) return
  if (lGlissee.value === null) {
    if (Math.hypot(pE.clientX - lDepart.x, pE.clientY - lDepart.y) < 5) return
    lGlissee.value = lEnAttente.id
    lFantome = document.createElement('div')
    lFantome.className = 'carnet taches-fantome'
    lFantome.textContent = lEnAttente.titre
    document.body.appendChild(lFantome)
    document.documentElement.classList.add('glisser-actif')
  }
  pE.preventDefault()
  if (lFantome) lFantome.style.transform = `translate(${pE.clientX + 14}px, ${pE.clientY - 28}px) rotate(-1.5deg)`
  const lEl = document.elementFromPoint(pE.clientX, pE.clientY) as HTMLElement | null
  const lLigne = lEl?.closest<HTMLElement>('[data-tache]')
  const lChap = lEl?.closest<HTMLElement>('[data-chapitre]')
  if (lLigne) {
    const lR = lLigne.getBoundingClientRect()
    lCible.value = { id: Number(lLigne.dataset.tache), chapitre: lLigne.dataset.chapitreTache ?? '', avant: pE.clientY < lR.top + lR.height / 2 }
  } else if (lChap) {
    lCible.value = { id: null, chapitre: lChap.dataset.chapitre ?? '', avant: false }
  } else lCible.value = null
}
async function finirGlisser() {
  window.removeEventListener('pointermove', bougerGlisser)
  window.removeEventListener('pointerup', finirGlisser)
  window.removeEventListener('pointercancel', finirGlisser)
  lFantome?.remove(); lFantome = null
  document.documentElement.classList.remove('glisser-actif')
  const lId = lGlissee.value
  const lC = lCible.value
  lGlissee.value = null; lCible.value = null; lEnAttente = null
  if (lId === null || !lC || lC.id === lId) return
  await deplacer(lId, lC.chapitre, lC.id, lC.avant)
}
onBeforeUnmount(() => { lFantome?.remove(); document.documentElement.classList.remove('glisser-actif') })

/** Place la tâche avant/après une autre (ou en fin de chapitre), change de chapitre si besoin, enregistre l'ordre. */
async function deplacer(pId: number, pChapitre: string, pRepere: number | null, pAvant: boolean) {
  const lT = lTaches.value.find((pX) => pX.id === pId)
  if (!lT) return
  const lIds = lTrieesParChapitre.value.map((pX) => pX.id).filter((pX) => pX !== pId)
  let lIndex: number
  if (pRepere !== null) lIndex = lIds.indexOf(pRepere) + (pAvant ? 0 : 1)
  else {
    const lDuChapitre = lTrieesParChapitre.value.filter((pX) => pX.categorie === pChapitre && pX.id !== pId)
    lIndex = lDuChapitre.length ? lIds.indexOf(lDuChapitre[lDuChapitre.length - 1].id) + 1 : lIds.length
  }
  lIds.splice(lIndex, 0, pId)
  if (lT.categorie !== pChapitre) {
    if (!(await maj(pId, { categorie: pChapitre }))) return
    toast(`Déplacée dans « ${pChapitre || 'Sans chapitre'} »`)
  }
  await reordonner(lIds)
}
async function monter(pT: Tache, pSens: -1 | 1) {
  const lDuChapitre = lTrieesParChapitre.value.filter((pX) => pX.categorie === pT.categorie)
  const lI = lDuChapitre.findIndex((pX) => pX.id === pT.id)
  const lVoisin = lDuChapitre[lI + pSens]
  if (lVoisin) await deplacer(pT.id, pT.categorie, lVoisin.id, pSens === -1)
}
</script>

<template>
  <div class="taches">
    <MEntete chapitre="VIII" titre="Tâches" :sous-titre="lSousTitre">
      <MBouton icone="plus" class="masque-mobile" @click="ouvrirFiche('nouveau')">Nouvelle tâche</MBouton>
    </MEntete>

    <!-- Avancement + filtres -->
    <section class="avance apparait">
      <div class="avance__compte">
        <p class="avance__phrase"><b>{{ lNbFaites }}</b> <span>faites sur {{ lTaches.length }}</span><i v-if="lTaches.length" class="avance__pc">{{ lPourcent }} %</i></p>
        <CompteBatons :faites="lNbFaites" :total="lTaches.length" />
      </div>
      <div class="avance__outils">
        <MSegment
          v-model="lFiltre"
          :options="[
            { valeur: 'toutes', libelle: 'Toutes' },
            { valeur: 'moi', libelle: 'Pour moi', compte: lNbMoi },
            { valeur: 'retard', libelle: 'En retard', compte: lNbRetard },
          ]"
          :class="{ 'segment-retard': lNbRetard > 0 }"
        />
        <div class="avance__bascules">
          <MInterrupteur v-model="lAfficherFaites" libelle="Afficher les faites" />
          <MBouton variante="discret" taille="petit" :icone="lRanger ? 'coche' : 'glisser'" class="avance__ranger" @click="lRanger = !lRanger">{{ lRanger ? 'Terminé' : 'Ranger' }}</MBouton>
        </div>
      </div>
    </section>

    <div class="feuillet taches__feuillet apparait">
      <!-- Ajout rapide : Entrée pour ajouter, le curseur reste dans le champ -->
      <form class="rapide" @submit.prevent="ajoutRapide">
        <MIcone nom="plus" :taille="16" class="rapide__plus" />
        <input ref="lRapideChamp" v-model="lRapide.titre" class="rapide__champ" placeholder="Une chose à faire…" aria-label="Nouvelle tâche" autocomplete="off">
        <span class="rapide__options">
          <MChoixDiscret v-model="lRapide.categorie" :options="lCategories" titre="Chapitre"><span class="rapide__chapitre">{{ lRapide.categorie }}</span></MChoixDiscret>
          <MChoixDiscret v-model="lRapide.pour" :options="lOptionsPour" titre="Qui s'en occupe"><SceauPour :pour="lRapide.pour" /></MChoixDiscret>
          <MBouton type="submit" taille="petit" variante="trait" :disabled="!lRapide.titre.trim()">Ajouter</MBouton>
        </span>
      </form>

      <section
        v-for="lC in lChapitres" v-show="lC.visibles.length || lFiltre === 'toutes'" :key="lC.nom || '—'"
        class="chapitre" :class="{ 'chapitre--cible': lGlissee !== null && lCible?.id === null && lCible?.chapitre === lC.nom }"
        :data-chapitre="lC.nom"
      >
        <header class="chapitre__tete">
          <button type="button" class="chapitre__titre" :aria-expanded="!lReplies.has(lC.nom)" @click="replier(lC.nom)">
            <MIcone :nom="lReplies.has(lC.nom) ? 'chevronD' : 'chevronB'" :taille="14" class="chapitre__chevron" />
            <span>{{ lC.nom || 'Sans chapitre' }}</span>
          </button>
          <span class="chapitre__compte" :class="{ 'chapitre__compte--fini': lC.toutes.length && lC.faites === lC.toutes.length }">
            <template v-if="lC.toutes.length && lC.faites === lC.toutes.length"><MIcone nom="coche" :taille="14" /> terminé</template>
            <template v-else>{{ lC.faites }}<i>/</i>{{ lC.toutes.length }}</template>
          </span>
          <span v-if="lC.retard" class="chapitre__retard">{{ lC.retard }} en retard</span>
        </header>

        <ul v-show="!lReplies.has(lC.nom)" class="liste">
          <TransitionGroup name="tache">
            <li
              v-for="lT in lC.visibles" :key="lT.id"
              class="tache"
              :class="{
                'tache--rangement': lRanger,
                'tache--faite': lT.faite,
                'tache--glissee': lGlissee === lT.id,
                'tache--avant': lCible?.id === lT.id && lCible.avant,
                'tache--apres': lCible?.id === lT.id && !lCible.avant,
              }"
              :data-tache="lT.id" :data-chapitre-tache="lT.categorie"
            >
              <span class="tache__poignee masque-mobile" title="Glisser pour ranger" @pointerdown="commencerGlisser($event, lT)"><MIcone nom="glisser" :taille="16" /></span>
              <CaseTache :model-value="lT.faite" :titre="lT.titre" @update:model-value="(pV) => cocher(lT, pV)" />
              <div class="tache__corps">
                <button type="button" class="tache__titre" @click="ouvrirFiche(lT.id)"><span>{{ lT.titre }}</span></button>
                <p v-if="lT.notes && !lT.faite" class="tache__notes">{{ lT.notes }}</p>
                <div class="tache__meta">
                  <span v-if="lT.faite && lT.faiteLe" class="tache__faite-le">fait {{ depuis(lT.faiteLe) }}</span>
                  <DateSurPlace v-else :model-value="lT.echeance" :retard="enRetard(lT)" vide="Sans échéance" @valider="(pV) => maj(lT.id, { echeance: pV })" />
                  <span v-if="enRetard(lT)" class="tache__retard">en retard</span>
                  <NuxtLink v-if="lNomPresta(lT.prestataireId)" :to="`/mariage/prestataires?fiche=${lT.prestataireId}`" class="tache__presta">
                    <MIcone nom="prestataires" :taille="13" /> {{ lNomPresta(lT.prestataireId) }}
                  </NuxtLink>
                </div>
              </div>
              <MChoixDiscret :model-value="lT.pour" :options="lOptionsPour" titre="Qui s'en occupe" class="tache__pour" @update:model-value="(pV) => maj(lT.id, { pour: pV })">
                <SceauPour :pour="lT.pour" />
              </MChoixDiscret>
              <span v-if="lRanger" class="tache__fleches">
                <MBoutonIcone icone="chevronH" titre="Monter" :taille="36" @click="monter(lT, -1)" />
                <MBoutonIcone icone="chevronB" titre="Descendre" :taille="36" @click="monter(lT, 1)" />
              </span>
            </li>
          </TransitionGroup>
          <li v-if="!lC.visibles.length && lFiltre === 'toutes'" class="liste__vide t-italique">
            {{ lC.toutes.length ? 'Tout est fait ici (les tâches faites sont masquées).' : 'Rien pour l’instant.' }}
          </li>
        </ul>
        <button v-show="!lReplies.has(lC.nom) && lFiltre === 'toutes'" type="button" class="chapitre__ajouter" @click="ajouterDans(lC.nom)">
          <MIcone nom="plus" :taille="13" /> ajouter ici
        </button>
      </section>

      <MVide
        v-if="chargee && lFiltre !== 'toutes' && !lChapitres.some((pC) => pC.visibles.length)"
        dessin="liste"
        :titre="lFiltre === 'retard' ? 'Rien en retard' : 'Rien pour vous en ce moment'"
        :texte="lFiltre === 'retard' ? 'Toutes les échéances passées sont tenues. Bravo à vous deux.' : 'Les tâches de l’autre attendent peut-être un coup de main.'"
      >
        <MBouton variante="trait" taille="petit" @click="lFiltre = 'toutes'">Voir toutes les tâches</MBouton>
      </MVide>
    </div>

    <FicheTache :ouvert="lFiche !== null" :tache="lFiche === 'nouveau' ? null : lFiche" :categories="lCategories" :modele="lModeleNouvelle" @fermer="fermerFiche" />
  </div>
</template>

<style scoped>
.taches { display: flex; flex-direction: column; }

/* Avancement : le compte au bâton, puis les filtres */
.avance { display: flex; align-items: flex-end; gap: 28px; flex-wrap: wrap; margin-bottom: 16px; }
.avance__compte { display: flex; flex-direction: column; gap: 6px; }
.avance__phrase { display: flex; align-items: baseline; gap: 8px; color: var(--terre); font-size: 14px; }
.avance__phrase b { font-family: var(--f-titre); font-weight: 500; font-size: 40px; line-height: 0.9; color: var(--sauge-fonce); font-variant-numeric: lining-nums; }
.avance__pc { font-family: var(--f-titre); font-style: italic; font-size: 17px; color: var(--sable); margin-left: 4px; }
.avance__outils { flex: 1; display: flex; align-items: flex-end; justify-content: flex-end; gap: 22px; flex-wrap: wrap; min-width: 0; }
.avance__bascules { display: flex; align-items: center; gap: 14px; font-size: 13.5px; color: var(--terre); padding-bottom: 6px; }
.segment-retard :deep(.m-segment__option:last-child sup) { color: var(--brique); }

/* Feuillet et ajout rapide */
.taches__feuillet { overflow: hidden; }
.rapide { display: flex; align-items: center; gap: 14px; padding: 10px 16px; border-bottom: 1px dashed var(--lin-fonce); background: var(--papier); }
.rapide__plus { color: var(--sauge-fonce); flex-shrink: 0; }
.rapide__champ { flex: 1; min-width: 0; border: 0; border-bottom: 1px solid transparent; background: transparent; font: inherit; font-size: 15px; padding: 6px 0; outline: 0; color: var(--encre); }
.rapide__champ::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 17px; }
.rapide__champ:focus { border-bottom-color: var(--brun); }
.rapide__options { display: flex; align-items: center; gap: 12px; }
.rapide__chapitre { font-size: 12.5px; color: var(--terre); white-space: nowrap; }

/* Chapitres */
.chapitre { padding: 4px 0 6px; border-bottom: 1px solid var(--lin); transition: background var(--transition); }
.chapitre:last-of-type { border-bottom: 0; }
.chapitre--cible { background: var(--sauge-pale); }
.chapitre__tete { display: flex; align-items: baseline; gap: 12px; padding: 16px 22px 6px; }
.chapitre__titre { display: inline-flex; align-items: baseline; gap: 8px; background: none; border: 0; padding: 0; font-family: var(--f-titre); font-style: italic; font-size: 22px; color: var(--encre); text-align: left; }
.chapitre__chevron { color: var(--sable); align-self: center; }
.chapitre__compte { font-size: 12px; color: var(--terre); letter-spacing: 0.06em; font-variant-numeric: tabular-nums; display: inline-flex; align-items: center; gap: 4px; }
.chapitre__compte i { font-style: normal; color: var(--sable); margin: 0 1px; }
.chapitre__compte--fini { color: var(--sauge-fonce); font-family: var(--f-titre); font-style: italic; font-size: 15px; letter-spacing: 0; }
.chapitre__retard { margin-left: auto; font-size: 12px; color: var(--brique); }
.chapitre__ajouter { display: inline-flex; align-items: center; gap: 6px; margin: 2px 0 8px 58px; padding: 4px 0; background: none; border: 0; font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--sable); }
.chapitre__ajouter:hover { color: var(--brun); }

/* Une tâche : une ligne du carnet */
.liste { list-style: none; margin: 0; padding: 0 22px 0 8px; }
.liste__vide { padding: 8px 0 8px 50px; color: var(--sable); font-size: 15px; }
.tache { position: relative; display: flex; align-items: flex-start; gap: 12px; padding: 10px 0 10px; border-bottom: 1px dotted var(--lin); }
.tache:last-child { border-bottom: 0; }
.tache__poignee { width: 18px; display: grid; place-items: center; align-self: stretch; color: var(--sable); opacity: 0; cursor: grab; touch-action: none; transition: opacity var(--transition); }
.tache:hover .tache__poignee { opacity: 1; }
.tache__poignee:active { cursor: grabbing; }
.tache__corps { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; padding-top: 1px; }
.tache__titre { align-self: flex-start; background: none; border: 0; padding: 0; text-align: left; font: inherit; font-size: 15.5px; line-height: 1.35; color: var(--encre); }
.tache__titre span {
  background: linear-gradient(var(--brun), var(--brun)) 0 58% / 0 1px no-repeat;
  transition: background-size 380ms cubic-bezier(0.4, 0, 0.2, 1), color 300ms;
}
.tache__titre:hover span { text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }
.tache--faite .tache__titre span { background-size: 100% 1px; color: var(--terre); }
.tache__notes { font-size: 13px; color: var(--terre); line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; max-width: 640px; }
.tache__meta { display: flex; align-items: center; gap: 2px 14px; flex-wrap: wrap; min-height: 22px; }
.tache__faite-le { font-family: var(--f-titre); font-style: italic; font-size: 14px; color: var(--sauge-fonce); }
.tache__retard { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--brique); }
.tache__presta { display: inline-flex; align-items: center; gap: 5px; font-size: 13px; color: var(--terre); text-decoration: none; border-bottom: 1px dotted var(--sable); }
.tache__presta:hover { color: var(--encre); border-bottom-color: var(--brun); }
.tache__pour { flex-shrink: 0; margin-top: -1px; }
.tache__fleches { display: flex; gap: 2px; margin: -6px 0; }
.tache--faite .tache__meta, .tache--faite .tache__pour { opacity: 0.6; }
/* « Sans échéance » n'apparaît qu'au survol : la liste reste lisible */
.tache :deep(.dsp--vide) { opacity: 0; transition: opacity var(--transition); }
.tache:hover :deep(.dsp--vide), .tache :deep(.dsp--vide:focus-within) { opacity: 1; }
@media (hover: none) { .tache :deep(.dsp--vide) { display: none; } }
.tache--glissee { opacity: 0.35; }
.tache--avant { box-shadow: inset 0 2px 0 var(--brun); }
.tache--apres { box-shadow: inset 0 -2px 0 var(--brun); }

/* Apparition / disparition */
.tache-enter-active, .tache-leave-active { transition: opacity 280ms ease, transform 280ms ease; }
.tache-enter-from, .tache-leave-to { opacity: 0; transform: translateX(-6px); }
.tache-move { transition: transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1); }

@media (hover: none) { .tache__poignee { display: none; } }
@media (max-width: 720px) {
  .avance { gap: 14px; align-items: stretch; flex-direction: column; }
  .avance__outils { flex-direction: column; align-items: stretch; gap: 10px; }
  .avance__bascules { justify-content: space-between; padding-bottom: 0; }
  .rapide { flex-wrap: wrap; gap: 8px 12px; padding: 10px 14px; }
  .rapide__champ { flex-basis: calc(100% - 30px); }
  .rapide__options { width: 100%; padding-left: 30px; }
  .rapide__options .m-bouton { margin-left: auto; }
  .chapitre__tete { padding: 14px 14px 4px; flex-wrap: wrap; row-gap: 2px; }
  .chapitre__titre { font-size: 21px; }
  .chapitre__ajouter { margin-left: 46px; }
  .liste { padding: 0 12px 0 14px; }
  .tache { gap: 10px; padding: 11px 0; }
  .tache__titre { font-size: 15px; }
  .tache__notes { display: none; }
  .tache--rangement .tache__pour { display: none; }
}
</style>

<style>
/* Fantôme du glisser-déposer (hors du composant, accroché au body) */
.carnet.taches-fantome {
  position: fixed; left: 0; top: 0; z-index: 500; pointer-events: none; max-width: 340px; overflow: hidden; text-overflow: ellipsis;
  padding: 7px 12px; background: #33251b; color: #faf6ee; font-family: 'Jost', system-ui, sans-serif; font-size: 13px; white-space: nowrap;
  border-radius: 2px; box-shadow: 0 18px 30px -16px rgba(51, 37, 27, 0.7);
}
</style>
