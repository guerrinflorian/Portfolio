<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Impression des faire-part : un exemplaire par invité, au format choisi dans le studio
// (5 × 7 po, 7 × 5 po, carré 15 cm, A6, allongée 10 × 21 cm), recto puis verso
// (le verso porte le QR code propre à l'invité). Deux formats :
//   « planche » : carte centrée sur A4 avec traits de coupe (imprimante de bureau, massicot)
//   « carte »   : page au format exact de la carte (papeterie, imprimante qui accepte le 5 × 7)
// /mariage/imprimer?ids=1,2,3 · ?tous=1 (invités « sûrs ») · &verso=0 (recto seul)
import '~/assets/mariage/mariage.css'
import { fusionnerFairePart, type MariagePourFairePart } from '~/composables/mariage/useFairePart'
import { FP_ACCORDS, FP_FORMATS } from '~/composables/mariage/useFairePartStyle'

definePageMeta({ layout: false, middleware: 'mariage-auth' })

interface Invite { id: number; prenom: string; nom: string; jeton: string; etat: string; envoyeLe: string | null }

const lRoute = useRoute()
const lApi = useApiMariage()
const { toast, erreur } = useToast()
const { parametres, charger: chargerParametres } = useParametresMariage()
const { liste: lInvites, charger: chargerInvites, remplacer } = useRessourceMariage<Invite>('invites', '/admin/invites', 'invites')

const lFormat = ref<'planche' | 'carte'>('planche')
const lVerso = ref(lRoute.query.verso !== '0')
const lTeinte = ref(true)
const lPret = ref(false)
const lErreur = ref('')
const lImpression = ref(false)

useHead(() => ({
  htmlAttrs: { class: 'carnet-racine' },
  title: 'Impression des faire-part',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
  // Le format de page dépend du choix : on réécrit la règle @page.
  style: [{ key: 'fp-page', innerHTML: lFormat.value === 'carte' ? `@page { size: ${lDims.value.l}mm ${lDims.value.h}mm; margin: 0; }` : '@page { size: A4 portrait; margin: 0; }' }],
}))

onMounted(async () => {
  try {
    await Promise.all([chargerParametres(), chargerInvites(true)])
    lPret.value = true
  } catch (pErr: any) { lErreur.value = pErr?.message ?? 'Chargement impossible.' }
})

const lChoisis = computed<Invite[]>(() => {
  // Les mariés n'ont pas de faire-part (ni par « tous », ni par ids)
  if (lRoute.query.tous) return lInvites.value.filter((pI) => pI.etat === 'sur' && !pI.estMarie)
  const lIds = String(lRoute.query.ids ?? '').split(',').map(Number).filter(Boolean)
  const lParId = new Map(lInvites.value.map((pI) => [pI.id, pI]))
  return lIds.map((pId) => lParId.get(pId)).filter((pI): pI is Invite => !!pI && !pI.estMarie)
})
const lFp = computed(() => fusionnerFairePart(parametres.value.fairePart, lApi.base))
// Dimensions de la carte (mm) : toutes tiennent sur un A4 portrait avec leurs traits de coupe.
const lDims = computed(() => FP_FORMATS[lFp.value.format] ?? FP_FORMATS.portrait)
const lStyleCarte = computed(() => ({ '--carte-l': `${lDims.value.l}mm`, '--carte-h': `${lDims.value.h}mm` }))
const lFamilles = computed(() => { const lA = FP_ACCORDS.find((pA) => pA.id === lFp.value.typo.accord) ?? FP_ACCORDS[0]; return [lA.texte, lA.capitales, lA.script, 'Jost'] })
const lMariage = computed<MariagePourFairePart>(() => ({
  maries: parametres.value.maries, date: parametres.value.date, heure: parametres.value.heure,
  lieux: parametres.value.lieux ?? [], dateLimiteReponse: parametres.value.dateLimiteReponse,
}))
const lFaces = computed(() => (lVerso.value ? (['recto', 'verso'] as const) : (['recto'] as const)))
const lPages = computed(() => lChoisis.value.length * lFaces.value.length)

// Attendre les polices (Pinyon, Cormorant) et les images avant d'ouvrir la boîte d'impression.
async function imprimer() {
  lImpression.value = true
  try {
    await policesPretes(lFamilles.value)
    await Promise.all([...document.images].map((pI) => (pI.complete ? null : new Promise((pOk) => { pI.onload = pOk; pI.onerror = pOk }))))
    await new Promise((pOk) => requestAnimationFrame(() => requestAnimationFrame(pOk)))
    window.print()
  } finally { lImpression.value = false }
}

async function marquerEnvoyes() {
  const lIds = lChoisis.value.filter((pI) => !pI.envoyeLe).map((pI) => pI.id)
  if (!lIds.length) { toast('Ces faire-part sont déjà marqués comme envoyés'); return }
  try {
    const lR = await lApi.post<{ invites: Invite[] }>('/admin/invites/lot', { ids: lIds, modif: { envoyeLe: true } })
    remplacer(lR.invites)
    toast(`${pluriel(lIds.length, 'faire-part marqué', 'faire-part marqués')} comme envoyé${lIds.length > 1 ? 's' : ''}`)
  } catch (pErr) { erreur(pErr) }
}
</script>

<template>
  <div class="carnet carnet-grain fpp" :class="`fpp--${lFormat}`" :style="lStyleCarte">
    <header class="fpp-outils">
      <div class="fpp-outils__titre">
        <NuxtLink to="/mariage/faire-part" class="fpp-retour"><MIcone nom="chevronG" :taille="16" />Studio</NuxtLink>
        <h1 class="t-sous-titre">Impression des faire-part</h1>
        <p class="t-discret">
          {{ pluriel(lChoisis.length, 'invité') }} · {{ pluriel(lPages, 'page') }}
          <template v-if="lVerso"> · recto verso, retournement bord long</template>
        </p>
      </div>
      <div class="fpp-outils__reglages">
        <MSegment v-model="lFormat" :options="[{ valeur: 'planche', libelle: 'Planche A4 avec traits de coupe' }, { valeur: 'carte', libelle: 'Format carte seul' }]" />
        <div class="fpp-outils__interrupteurs">
          <MInterrupteur v-model="lVerso" libelle="Verso avec QR code" />
          <MInterrupteur v-model="lTeinte" libelle="Imprimer la teinte du papier" />
        </div>
      </div>
      <div class="fpp-outils__actions">
        <MBouton variante="discret" taille="petit" icone="enveloppeOuverte" :disabled="!lChoisis.length" @click="marquerEnvoyes">Marquer comme envoyés</MBouton>
        <MBouton variante="encre" icone="imprimer" :charge="lImpression" :disabled="!lPret || !lChoisis.length" @click="imprimer">Imprimer</MBouton>
      </div>
    </header>

    <div v-if="lErreur" class="fpp-message"><MVide titre="Impossible de préparer l’impression" :texte="lErreur" dessin="enveloppe" /></div>
    <div v-else-if="!lPret" class="fpp-message t-italique">Préparation des cartes…</div>
    <div v-else-if="!lChoisis.length" class="fpp-message">
      <MVide titre="Aucun faire-part à imprimer" texte="Choisissez des invités dans la liste, puis « Imprimer leur faire-part »." dessin="enveloppe">
        <MBouton variante="trait" to="/mariage/invites">Aller aux invités</MBouton>
      </MVide>
    </div>

    <main v-else class="fpp-feuilles">
      <template v-for="lI in lChoisis" :key="lI.id">
        <section v-for="lFace in lFaces" :key="lFace" class="fpp-feuille">
          <div class="fpp-carte">
            <FairePartCarte :fp="lFp" :mariage="lMariage" :face="lFace" :jeton="lI.jeton" impression :teinte="lTeinte" />
            <template v-if="lFormat === 'planche'">
              <i v-for="lC in ['hg', 'hd', 'bg', 'bd']" :key="lC" class="fpp-coupe" :class="`fpp-coupe--${lC}`" aria-hidden="true" />
            </template>
          </div>
          <p v-if="lFormat === 'planche'" class="fpp-repere">{{ lI.prenom }} {{ lI.nom }} · {{ lFace }} · {{ lDims.l }} × {{ lDims.h }} mm</p>
        </section>
      </template>
    </main>
    <MToasts />
  </div>
</template>

<style scoped>
.fpp { min-height: 100vh; }
.fpp-outils {
  position: sticky; top: 0; z-index: 20; display: flex; align-items: center; gap: 24px; flex-wrap: wrap;
  padding: 14px clamp(16px, 3vw, 36px); background: rgba(243, 236, 224, 0.96); border-bottom: 1px solid var(--lin-fonce);
}
.fpp-outils__titre { display: flex; flex-direction: column; gap: 1px; min-width: 220px; }
.fpp-outils__titre h1, .fpp-outils__titre p { margin: 0; }
.fpp-retour { display: inline-flex; align-items: center; gap: 2px; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--terre); text-decoration: none; }
.fpp-outils__reglages { flex: 1; display: flex; flex-direction: column; gap: 8px; min-width: 280px; }
.fpp-outils__interrupteurs { display: flex; gap: 22px; flex-wrap: wrap; font-size: 13.5px; }
.fpp-outils__actions { display: flex; align-items: center; gap: 8px; }
.fpp-message { min-height: 50vh; display: grid; place-items: center; color: var(--terre); font-size: 20px; }

/* Feuilles : vraie taille en millimètres, réduites à l'écran par zoom. */
.fpp-feuilles { display: flex; flex-direction: column; align-items: center; gap: 28px; padding: 32px 16px 80px; }
.fpp-feuille { position: relative; width: 210mm; height: 297mm; display: grid; place-items: center; background: #fff; box-shadow: var(--ombre-feuillet); }
.fpp--carte .fpp-feuille { width: var(--carte-l); height: var(--carte-h); background: transparent; box-shadow: none; }
.fpp-carte { position: relative; width: var(--carte-l); height: var(--carte-h); }
.fpp--carte .fpp-carte { box-shadow: var(--ombre-feuillet); }
@media screen {
  .fpp-feuilles { zoom: 0.62; }
  .fpp--carte .fpp-feuilles { zoom: 0.85; }
  @media (max-width: 720px) { .fpp-feuilles { zoom: 0.42; } .fpp--carte .fpp-feuilles { zoom: 0.62; } }
}

/* Traits de coupe : 0,25 pt, à 3 mm du bord de la carte, 6 mm de long. */
.fpp-coupe { position: absolute; width: 0; height: 0; }
.fpp-coupe::before, .fpp-coupe::after { content: ''; position: absolute; background: #2e211a; }
.fpp-coupe::before { width: 6mm; height: 0.09mm; }
.fpp-coupe::after { width: 0.09mm; height: 6mm; }
.fpp-coupe--hg { left: 0; top: 0; }
.fpp-coupe--hg::before { right: 3mm; top: 0; } .fpp-coupe--hg::after { left: 0; bottom: 3mm; }
.fpp-coupe--hd { right: 0; top: 0; }
.fpp-coupe--hd::before { left: 3mm; top: 0; } .fpp-coupe--hd::after { left: 0; bottom: 3mm; }
.fpp-coupe--bg { left: 0; bottom: 0; }
.fpp-coupe--bg::before { right: 3mm; top: 0; } .fpp-coupe--bg::after { left: 0; top: 3mm; }
.fpp-coupe--bd { right: 0; bottom: 0; }
.fpp-coupe--bd::before { left: 3mm; top: 0; } .fpp-coupe--bd::after { left: 0; top: 3mm; }
.fpp-repere { position: absolute; bottom: 12mm; left: 0; right: 0; margin: 0; text-align: center; font-family: var(--f-texte); font-size: 7pt; letter-spacing: 0.08em; color: #8b7a63; }

@media print {
  .fpp-outils, .fpp-message { display: none !important; }
  .fpp, .fpp.carnet-grain { background: none !important; min-height: 0; }
  .fpp-feuilles { padding: 0; gap: 0; display: block; zoom: 1; }
  .fpp-feuille { box-shadow: none; background: none; break-after: page; page-break-after: always; margin: 0; }
  .fpp-feuille:last-child { break-after: auto; page-break-after: auto; }
  .fpp--carte .fpp-carte { box-shadow: none; }
}
</style>

<style>
/* Hors de la portée scopée : fond blanc à l'impression (le papier fait le reste). */
@media print { html.carnet-racine, html.carnet-racine body { background: #fff !important; } }
</style>
