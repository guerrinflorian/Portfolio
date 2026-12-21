<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Page invité » : le fond, puis les sections de /m/<jeton> — activées, ordonnées, éditées.
// Ouvrir une section la montre dans l'aperçu téléphone (page déjà ouverte, défilée jusqu'à elle).
// Les sections encore remplies du texte d'exemple portent la mention « exemple ».
import type { FairePart, MariagePourFairePart } from '~/composables/mariage/useFairePart'
import {
  FP_FONDS_COULEURS, FP_FONDS_PAGE, FP_SECTIONS, aquarellePage, couleurFondPage, idCourt, pageParDefaut, televerserMedia, type IdSection,
} from '~/composables/mariage/useFairePartPage'

const props = defineProps<{ fp: FairePart; mariage: MariagePourFairePart }>()
const lP = computed(() => props.fp.page)
const { erreur, toast } = useToast()

// ── Section ouverte → aperçu ──
const lOuverte = ref<IdSection | null>(null)
const lFocus = useState<string | null>('fp-focus-page', () => null)
onMounted(() => { lFocus.value = lOuverte.value ?? 'haut' })
onBeforeUnmount(() => { lFocus.value = null })
function basculer(pId: IdSection) {
  lOuverte.value = lOuverte.value === pId ? null : pId
  lFocus.value = lOuverte.value ?? 'haut'
}

// ── Sections : ordre et activation ──
const lLignes = computed(() => lP.value.sections.map((pS) => ({ ...pS, info: FP_SECTIONS.find((pX) => pX.id === pS.id)! })))
function deplacer(pI: number, pD: number) {
  const lJ = pI + pD
  if (lJ < 0 || lJ >= lP.value.sections.length) return
  const [lX] = lP.value.sections.splice(pI, 1)
  lP.value.sections.splice(lJ, 0, lX)
}
function activer(pId: IdSection, pV: boolean) {
  const lS = lP.value.sections.find((pX) => pX.id === pId)
  if (lS && pId !== 'reponse') lS.actif = pV
  if (pV) { lOuverte.value = pId; lFocus.value = pId }
}
// Glisser-déposer au pointeur (souris et doigt) sur la poignée
const lGlisse = ref<number | null>(null)
function saisir(pE: PointerEvent, pI: number) {
  lGlisse.value = pI
  const lListe = (pE.currentTarget as HTMLElement).closest('.fpop__sections') as HTMLElement
  ;(pE.currentTarget as HTMLElement).setPointerCapture(pE.pointerId)
  const bouger = (pM: PointerEvent) => {
    const lItems = [...lListe.querySelectorAll<HTMLElement>('.fpop__section')]
    const lCible = lItems.findIndex((pEl) => { const lB = pEl.getBoundingClientRect(); return pM.clientY >= lB.top && pM.clientY <= lB.bottom })
    if (lCible >= 0 && lGlisse.value !== null && lCible !== lGlisse.value) { deplacer(lGlisse.value, lCible - lGlisse.value); lGlisse.value = lCible }
  }
  const lacher = () => { lGlisse.value = null; window.removeEventListener('pointermove', bouger); window.removeEventListener('pointerup', lacher) }
  window.addEventListener('pointermove', bouger); window.addEventListener('pointerup', lacher)
}

// Texte d'exemple encore en place ?
const mDefaut = pageParDefaut()
function exemple(pId: IdSection): boolean {
  if (['programme', 'reponse', 'carte', 'galerie', 'fin'].includes(pId)) return false
  const lA = JSON.stringify((lP.value as any)[pId]); const lB = JSON.stringify((mDefaut as any)[pId])
  return lA === lB
}

// ── Fond ──
const lApercuFond = (pF: string) => {
  const lBase = couleurFondPage({ fond: pF as any, fondCouleur: lP.value.fondCouleur }, props.fp.couleurs?.papier || '#f8f2e6')
  if (pF === 'lin') return { backgroundColor: lBase, backgroundImage: `url("${textureEnveloppe('lin')}")`, backgroundSize: '60px' }
  if (pF === 'aquarelle') return { backgroundColor: lBase, backgroundImage: `url("${aquarellePage(props.fp)}")`, backgroundSize: 'cover' }
  if (pF === 'photo' && lP.value.fondImage) return { backgroundImage: `url("${lP.value.fondImage.url}")`, backgroundSize: 'cover', filter: 'blur(2px)' }
  return { backgroundColor: lBase }
}

// ── Galerie : envoi de plusieurs images ──
const lEnvoi = ref<{ fait: number; total: number } | null>(null)
async function ajouterImages(pE: Event) {
  const lFichiers = [...((pE.target as HTMLInputElement).files ?? [])]
  ;(pE.target as HTMLInputElement).value = ''
  if (!lFichiers.length) return
  lEnvoi.value = { fait: 0, total: lFichiers.length }
  for (const lF of lFichiers) {
    try { lP.value.galerie.images.push(await televerserMedia(lF)) } catch (pErr) { erreur(pErr) }
    lEnvoi.value.fait++
  }
  lEnvoi.value = null
}
function deplacerImage(pI: number, pD: number) {
  const lL = lP.value.galerie.images; const lJ = pI + pD
  if (lJ < 0 || lJ >= lL.length) return
  const [lX] = lL.splice(pI, 1); lL.splice(lJ, 0, lX)
}
async function imageEtape(pE: Event, pEtape: { image: any }) {
  const lF = (pE.target as HTMLInputElement).files?.[0]
  ;(pE.target as HTMLInputElement).value = ''
  if (!lF) return
  try { pEtape.image = await televerserMedia(lF) } catch (pErr) { erreur(pErr) }
}

// ── Palette de tenue ──
function ajouterTeinte(pC: string) { if (lP.value.infos.dressCodeCouleurs.length < 8) lP.value.infos.dressCodeCouleurs.push(pC) }

// ── Plan : placer un lieu sur la carte (OpenStreetMap / Nominatim) ──
const lLieux = computed(() => props.mariage.lieux.filter((pL) => pL.nom?.trim() || pL.adresse?.trim()))
const lRecherche = ref<string | null>(null)
async function localiser(pL: { id: string; nom: string; adresse: string }) {
  lRecherche.value = pL.id
  try {
    const lQ = encodeURIComponent([pL.adresse || pL.nom].join(', '))
    const lR = await $fetch<{ lat: string; lon: string }[]>(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${lQ}`, { headers: { 'Accept-Language': 'fr' } })
    if (!lR.length) throw new Error('Adresse introuvable sur la carte : précisez-la dans les réglages du mariage.')
    lP.value.carte.points[pL.id] = { lat: Number(Number(lR[0].lat).toFixed(5)), lon: Number(Number(lR[0].lon).toFixed(5)) }
    toast('Lieu placé sur la carte')
  } catch (pErr: any) { erreur(pErr?.message ? pErr : new Error('La carte ne répond pas : réessayez dans un instant.')) } finally { lRecherche.value = null }
}
function retirerPoint(pId: string) { delete lP.value.carte.points[pId] }

const mDispositions = [{ valeur: 'mosaique', libelle: 'Mosaïque' }, { valeur: 'polaroids', libelle: 'Tirages' }, { valeur: 'bande', libelle: 'Bande' }]
const mStyles = [{ valeur: 'jours', libelle: 'En jours' }, { valeur: 'complet', libelle: 'Jours, heures, minutes' }]
</script>

<template>
  <div class="fpop">
    <!-- Fond -->
    <FairePartChoixVisuel v-model="lP.fond" :options="FP_FONDS_PAGE" libelle="Fond de la page" :largeur="66" :hauteur="76">
      <template #visuel="{ option }">
        <span class="fpop__fond" :class="[`fpop__fond--${option.valeur}`, { 'carnet-grain': option.valeur === 'papier' }]" :style="lApercuFond(option.valeur)">
          <i v-if="option.valeur === 'photo' && !lP.fondImage"><MIcone nom="image" :taille="20" /></i>
          <span class="fpop__fond-carte" />
        </span>
      </template>
    </FairePartChoixVisuel>
    <FairePartTeleverseur
      v-if="lP.fond === 'photo'" v-model="lP.fondImage" libelle="Photo du fond" cadrage
      aide="Elle sera floutée et voilée de papier : une photo de paysage, de fleurs ou de lieu convient mieux qu’un portrait."
    />
    <label v-if="lP.fond === 'photo'" class="fpop__curseur">
      <span class="t-capitales">Voile</span>
      <input v-model.number="lP.fondVoile" type="range" min="0.3" max="0.9" step="0.05">
      <span class="fpop__valeur">{{ Math.round(lP.fondVoile * 100) }} %</span>
    </label>
    <FairePartTeintes
      v-if="lP.fond !== 'photo'" v-model="lP.fondCouleur" :options="FP_FONDS_COULEURS" libelle="Teinte du fond"
      :vide="lP.fond === 'couleur' ? 'Assortie au papier de la carte' : 'Ivoire du carnet'"
    />
    <div class="fpop__options">
      <MInterrupteur v-model="lP.boutonRepondre" libelle="Bouton « Répondre » toujours visible" />
      <MInterrupteur v-model="lP.sommaire" libelle="Petit sommaire sous la carte" />
    </div>

    <!-- Sections -->
    <div class="fpop__bloc">
      <p class="t-capitales">Sections de la page</p>
      <p class="fpop__aide">Activez, ordonnez (poignée ou flèches) et ouvrez une section pour la rédiger : l’aperçu s’y rend.</p>
      <ol class="fpop__sections">
        <li
          v-for="(lS, lI) in lLignes" :key="lS.id" class="fpop__section"
          :class="{ 'fpop__section--ouverte': lOuverte === lS.id, 'fpop__section--eteinte': !lS.actif, 'fpop__section--glisse': lGlisse === lI }"
        >
          <div class="fpop__ligne">
            <button type="button" class="fpop__poignee" :aria-label="`Déplacer « ${lS.info.libelle} »`" @pointerdown.prevent="saisir($event, lI)"><MIcone nom="glisser" :taille="16" /></button>
            <button type="button" class="fpop__nom" :aria-expanded="lOuverte === lS.id" @click="basculer(lS.id)">
              <MIcone :nom="lS.info.icone" :taille="16" />
              <span class="fpop__libelle">{{ lS.info.libelle }}<em v-if="lS.actif && exemple(lS.id)" class="fpop__exemple">exemple</em></span>
              <MIcone :nom="lOuverte === lS.id ? 'croix' : 'crayon'" :taille="14" class="fpop__chevron" />
            </button>
            <span class="fpop__fleches">
              <MBoutonIcone icone="chevronH" :titre="`Monter « ${lS.info.libelle} »`" :disabled="lI === 0" @click="deplacer(lI, -1)" />
              <MBoutonIcone icone="chevronB" :titre="`Descendre « ${lS.info.libelle} »`" :disabled="lI === lLignes.length - 1" @click="deplacer(lI, 1)" />
            </span>
            <MInterrupteur v-if="!lS.info.fixe" :model-value="lS.actif" :aria-label="`Afficher « ${lS.info.libelle} »`" @update:model-value="activer(lS.id, $event)" />
            <span v-else class="fpop__fixe" title="Toujours présente">toujours</span>
          </div>

          <!-- Éditeurs -->
          <div v-if="lOuverte === lS.id" class="fpop__editeur">
            <p class="fpop__aide">{{ lS.info.description }}</p>

            <template v-if="lS.id === 'accueil'">
              <MChamp v-model="lP.accueil.titre" libelle="Titre (écrit à la plume)" placeholder="Bienvenue" />
              <MChamp v-model="lP.accueil.texte" type="textarea" :lignes="5" libelle="Mot d’accueil" />
              <MInterrupteur v-model="lP.accueil.photo" libelle="Montrer la photo du couple (onglet Photo & images)" />
            </template>

            <template v-else-if="lS.id === 'compte'">
              <MChamp v-model="lP.compte.titre" libelle="Titre" />
              <div class="fpop__ligne-champ"><span class="t-capitales">Affichage</span><MSegment v-model="lP.compte.style" :options="mStyles" /></div>
              <MChamp v-model="lP.compte.legende" libelle="Légende" placeholder="avant de nous dire oui" />
              <p v-if="!mariage.date" class="fpop__alerte">La date du mariage n’est pas encore réglée : le compte à rebours l’attendra.</p>
            </template>

            <template v-else-if="lS.id === 'programme'">
              <MChamp v-model="lP.programme.titre" libelle="Surtitre" />
              <p class="fpop__aide">Les étapes (cérémonie, vin d’honneur…) se règlent dans l’onglet Textes ; les lieux et horaires, dans les réglages du mariage.</p>
            </template>

            <template v-else-if="lS.id === 'histoire'">
              <MChamp v-model="lP.histoire.titre" libelle="Titre" />
              <MChamp v-model="lP.histoire.intro" libelle="Introduction" />
              <FairePartListeEditable
                v-model="lP.histoire.etapes" libelle-ajout="Ajouter une date" :titre="(pE) => pE.date || pE.titre"
                :nouveau="() => ({ id: idCourt('h'), date: '', titre: '', texte: '', image: null })"
              >
                <template #default="{ element }">
                  <div class="fpop__deux">
                    <MChamp v-model="element.date" libelle="Quand" placeholder="Été 2021" compact />
                    <MChamp v-model="element.titre" libelle="Titre" placeholder="La rencontre" compact />
                  </div>
                  <MChamp v-model="element.texte" type="textarea" :lignes="2" libelle="Récit" compact />
                  <div class="fpop__photo-etape">
                    <img v-if="element.image" :src="element.image.url" alt="">
                    <label class="fpop__fichier"><MIcone nom="image" :taille="15" />{{ element.image ? 'Changer la photo' : 'Ajouter une photo' }}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" @change="imageEtape($event, element)"></label>
                    <MBouton v-if="element.image" variante="discret" taille="petit" icone="croix" @click="element.image = null">Retirer</MBouton>
                  </div>
                </template>
              </FairePartListeEditable>
            </template>

            <template v-else-if="lS.id === 'infos'">
              <MChamp v-model="lP.infos.titre" libelle="Titre" />
              <fieldset class="fpop__groupe">
                <legend class="t-capitales">Hébergement</legend>
                <MChamp v-model="lP.infos.hebergement" type="textarea" :lignes="2" />
                <FairePartListeEditable
                  v-model="lP.infos.hebergementLiens" libelle-ajout="Ajouter une adresse" :titre="(pE) => pE.nom" :max="12"
                  :nouveau="() => ({ id: idCourt('l'), nom: '', detail: '', url: '' })"
                >
                  <template #default="{ element }">
                    <MChamp v-model="element.nom" libelle="Nom" placeholder="Hôtel du Parc" compact />
                    <div class="fpop__deux">
                      <MChamp v-model="element.detail" libelle="Précision" placeholder="À 10 minutes" compact />
                      <MChamp v-model="element.url" type="url" libelle="Lien" placeholder="https://…" compact />
                    </div>
                  </template>
                </FairePartListeEditable>
              </fieldset>
              <MChamp v-model="lP.infos.transport" type="textarea" :lignes="2" libelle="Transport & parking" />
              <fieldset class="fpop__groupe">
                <legend class="t-capitales">Tenue</legend>
                <MChamp v-model="lP.infos.dressCode" type="textarea" :lignes="2" />
                <div class="fpop__palette">
                  <button v-for="(lC, lN) in lP.infos.dressCodeCouleurs" :key="`${lC}-${lN}`" type="button" class="fpop__teinte" :style="{ background: lC }" :title="`Retirer ${lC}`" @click="lP.infos.dressCodeCouleurs.splice(lN, 1)"><MIcone nom="croix" :taille="12" /></button>
                  <label v-if="lP.infos.dressCodeCouleurs.length < 8" class="fpop__teinte fpop__teinte--ajout" title="Ajouter une teinte"><MIcone nom="plus" :taille="14" /><input type="color" value="#b9c2a8" @change="ajouterTeinte(($event.target as HTMLInputElement).value)"></label>
                </div>
                <p class="fpop__aide">La palette suggérée à vos invités : touchez une teinte pour la retirer.</p>
              </fieldset>
              <MChamp v-model="lP.infos.enfants" type="textarea" :lignes="2" libelle="Les enfants" />
              <fieldset class="fpop__groupe">
                <legend class="t-capitales">Témoins à contacter</legend>
                <MChamp v-model="lP.infos.temoinsTexte" />
                <FairePartListeEditable
                  v-model="lP.infos.temoins" libelle-ajout="Ajouter un témoin" :titre="(pE) => pE.nom" :max="8"
                  :nouveau="() => ({ id: idCourt('t'), nom: '', role: '', telephone: '', email: '' })"
                >
                  <template #default="{ element }">
                    <div class="fpop__deux">
                      <MChamp v-model="element.nom" libelle="Prénom" compact />
                      <MChamp v-model="element.role" libelle="Rôle" placeholder="Témoin de Lisa" compact />
                    </div>
                    <div class="fpop__deux">
                      <MChamp v-model="element.telephone" type="tel" libelle="Téléphone" compact />
                      <MChamp v-model="element.email" type="email" libelle="Courriel" compact />
                    </div>
                  </template>
                </FairePartListeEditable>
              </fieldset>
              <p class="fpop__aide">Une rubrique laissée vide n’apparaît pas.</p>
            </template>

            <template v-else-if="lS.id === 'reponse'">
              <p class="fpop__aide">Le formulaire reprend vos questions (onglet Questions). Il reste toujours sur la page ; placez-le où vous voulez.</p>
              <MInterrupteur v-model="lP.boutonRepondre" libelle="Bouton « Répondre » toujours visible" />
            </template>

            <template v-else-if="lS.id === 'liste'">
              <MChamp v-model="lP.liste.titre" libelle="Titre" />
              <MChamp v-model="lP.liste.texte" type="textarea" :lignes="3" libelle="Mot" />
              <FairePartListeEditable
                v-model="lP.liste.liens" libelle-ajout="Ajouter un lien" :titre="(pE) => pE.nom" :max="12"
                :nouveau="() => ({ id: idCourt('c'), nom: '', detail: '', url: '' })"
              >
                <template #default="{ element }">
                  <MChamp v-model="element.nom" libelle="Nom" placeholder="Notre cagnotte" compact />
                  <div class="fpop__deux">
                    <MChamp v-model="element.detail" libelle="Précision" placeholder="Pour notre voyage" compact />
                    <MChamp v-model="element.url" type="url" libelle="Lien" placeholder="https://…" compact />
                  </div>
                </template>
              </FairePartListeEditable>
            </template>

            <template v-else-if="lS.id === 'galerie'">
              <MChamp v-model="lP.galerie.titre" libelle="Titre" />
              <MChamp v-model="lP.galerie.texte" libelle="Légende" />
              <div class="fpop__ligne-champ"><span class="t-capitales">Disposition</span><MSegment v-model="lP.galerie.disposition" :options="mDispositions" /></div>
              <ul v-if="lP.galerie.images.length" class="fpop__galerie">
                <li v-for="(lI2, lN) in lP.galerie.images" :key="lI2.id || lI2.url">
                  <img :src="lI2.url" alt="" loading="lazy">
                  <span class="fpop__galerie-actions">
                    <button type="button" :disabled="lN === 0" aria-label="Avancer" @click="deplacerImage(lN, -1)"><MIcone nom="chevronG" :taille="14" /></button>
                    <button type="button" :disabled="lN === lP.galerie.images.length - 1" aria-label="Reculer" @click="deplacerImage(lN, 1)"><MIcone nom="chevronD" :taille="14" /></button>
                    <button type="button" aria-label="Retirer" @click="lP.galerie.images.splice(lN, 1)"><MIcone nom="poubelle" :taille="14" /></button>
                  </span>
                </li>
              </ul>
              <label class="fpop__fichier fpop__fichier--grand">
                <MIcone nom="televerser" :taille="18" />
                <span>{{ lEnvoi ? `Envoi ${lEnvoi.fait + 1} / ${lEnvoi.total}…` : 'Ajouter des photos' }}</span>
                <small>JPEG, PNG, WebP · plusieurs à la fois</small>
                <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" :disabled="!!lEnvoi" @change="ajouterImages">
              </label>
            </template>

            <template v-else-if="lS.id === 'faq'">
              <MChamp v-model="lP.faq.titre" libelle="Titre" />
              <FairePartListeEditable
                v-model="lP.faq.questions" libelle-ajout="Ajouter une question" :titre="(pE) => pE.question"
                :nouveau="() => ({ id: idCourt('q'), question: '', reponse: '' })"
              >
                <template #default="{ element }">
                  <MChamp v-model="element.question" libelle="Question" compact />
                  <MChamp v-model="element.reponse" type="textarea" :lignes="2" libelle="Réponse" compact />
                </template>
              </FairePartListeEditable>
            </template>

            <template v-else-if="lS.id === 'carte'">
              <MChamp v-model="lP.carte.titre" libelle="Titre" />
              <MChamp v-model="lP.carte.texte" type="textarea" :lignes="2" libelle="Mot (facultatif)" placeholder="Le domaine est à vingt minutes de la mairie…" />
              <MInterrupteur v-model="lP.carte.plan" libelle="Montrer une carte pour chaque lieu placé" />
              <ul class="fpop__lieux">
                <li v-for="lL in lLieux" :key="lL.id">
                  <span class="fpop__lieu-nom">{{ lL.nom || lL.titre }}<small>{{ lL.adresse }}</small></span>
                  <template v-if="lP.carte.points[lL.id]">
                    <span class="fpop__place"><MIcone nom="coche" :taille="14" />placé</span>
                    <MBoutonIcone icone="croix" titre="Retirer de la carte" @click="retirerPoint(lL.id)" />
                  </template>
                  <MBouton v-else variante="trait" taille="petit" icone="lieu" :charge="lRecherche === lL.id" @click="localiser(lL)">Placer</MBouton>
                </li>
              </ul>
              <p v-if="!lLieux.length" class="fpop__alerte">Aucun lieu n’est encore renseigné dans les réglages du mariage.</p>
              <p class="fpop__aide">Les itinéraires (Google Maps, Plans, Waze) sont toujours proposés à partir de l’adresse.</p>
            </template>

            <template v-else-if="lS.id === 'fin'">
              <MChamp v-model="lP.fin.titre" libelle="Titre (facultatif)" />
              <MChamp v-model="lP.fin.texte" type="textarea" :lignes="4" libelle="Mot de la fin" :placeholder="fp.textes.message" aide="Vide : le message du faire-part." />
              <MChamp v-model="lP.fin.signature" libelle="Signature" :placeholder="`${mariage.maries?.prenom1 ?? 'Florian'} & ${mariage.maries?.prenom2 ?? 'Lisa'}`" />
            </template>
          </div>
        </li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
.fpop { display: flex; flex-direction: column; gap: 24px; }
.fpop__bloc { display: flex; flex-direction: column; gap: 8px; }
.fpop__bloc > .t-capitales { margin: 0; }
.fpop__aide { margin: 0; font-size: 12.5px; color: var(--terre); line-height: 1.45; }
.fpop__alerte { margin: 0; font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--ocre); }
.fpop__options { display: flex; flex-direction: column; gap: 10px; }
.fpop__fond { position: relative; display: block; width: 100%; height: 100%; }
.fpop__fond i { position: absolute; inset: 0; display: grid; place-items: center; color: var(--sable); }
.fpop__fond-carte { position: absolute; left: 26%; right: 26%; top: 16%; height: 46%; background: #fbf8f1; box-shadow: 0 6px 10px -6px rgba(51, 37, 27, 0.5); }
.fpop__curseur { display: flex; align-items: center; gap: 12px; }
.fpop__curseur input { flex: 1; accent-color: var(--brun); }
.fpop__valeur { font-size: 13px; color: var(--terre); width: 44px; text-align: right; }

.fpop__sections { list-style: none; margin: 6px 0 0; padding: 0; border-top: 1px solid var(--lin); }
.fpop__section { border-bottom: 1px solid var(--lin); background: var(--papier); transition: background var(--transition); }
.fpop__section--glisse { background: var(--papier-clair); box-shadow: var(--ombre-feuillet); position: relative; z-index: 2; }
.fpop__section--ouverte { background: var(--papier-clair); }
.fpop__ligne { display: flex; align-items: center; gap: 4px; min-height: 48px; padding-right: 2px; }
.fpop__poignee { width: 30px; height: 40px; display: grid; place-items: center; border: 0; background: none; color: var(--sable); cursor: grab; touch-action: none; }
.fpop__poignee:active { cursor: grabbing; }
.fpop__nom { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 4px; border: 0; background: none; text-align: left; color: var(--encre); }
.fpop__section--eteinte .fpop__nom { color: var(--sable); }
.fpop__libelle { flex: 1; min-width: 0; font-family: var(--f-titre); font-size: 18px; line-height: 1.2; }
.fpop__exemple { margin-left: 8px; font-family: var(--f-texte); font-style: normal; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ocre); }
.fpop__chevron { color: var(--sable); }
.fpop__fleches { display: flex; }
.fpop__fleches :deep(.m-bouton-icone) { width: 30px; height: 30px; }
.fpop__fixe { font-size: 10.5px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--sable); padding: 0 6px; }
.fpop__editeur { display: flex; flex-direction: column; gap: 16px; padding: 6px 14px 20px 34px; animation: carnet-monte 200ms ease both; }
.fpop__groupe { border: 0; padding: 0; margin: 0; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
.fpop__groupe legend { padding: 0; margin-bottom: 6px; }
.fpop__deux { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
@media (max-width: 420px) { .fpop__deux { grid-template-columns: 1fr; } }
.fpop__ligne-champ { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.fpop__palette { display: flex; flex-wrap: wrap; gap: 8px; }
.fpop__teinte { position: relative; width: 34px; height: 34px; border-radius: 50%; border: 0; box-shadow: inset 0 0 0 1px rgba(51, 37, 27, 0.18); display: grid; place-items: center; color: transparent; cursor: pointer; }
.fpop__teinte:hover { color: rgba(51, 37, 27, 0.7); }
.fpop__teinte--ajout { background: var(--papier-clair); color: var(--terre); }
.fpop__teinte input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
.fpop__photo-etape { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.fpop__photo-etape img { width: 54px; height: 42px; object-fit: cover; border: 1px solid var(--lin); }
.fpop__fichier { position: relative; display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 0 12px; border: 1px dashed var(--lin-fonce); border-radius: var(--r); font-size: 13px; color: var(--brun); cursor: pointer; background: var(--papier); }
.fpop__fichier input { position: absolute; inset: 0; opacity: 0; width: 100%; cursor: pointer; }
.fpop__fichier--grand { flex-direction: column; justify-content: center; gap: 4px; min-height: 92px; width: 100%; font-family: var(--f-titre); font-style: italic; font-size: 18px; color: var(--encre); }
.fpop__fichier--grand small { font-family: var(--f-texte); font-style: normal; font-size: 12px; color: var(--terre); }
.fpop__galerie { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)); gap: 8px; }
.fpop__galerie li { position: relative; aspect-ratio: 1; border: 1px solid var(--lin); background: var(--papier-fonce); }
.fpop__galerie img { width: 100%; height: 100%; object-fit: cover; display: block; }
.fpop__galerie-actions { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; background: rgba(250, 246, 238, 0.92); }
.fpop__galerie-actions button { flex: 1; height: 28px; display: grid; place-items: center; border: 0; background: none; color: var(--brun); }
.fpop__galerie-actions button:disabled { opacity: 0.3; }
.fpop__lieux { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.fpop__lieux li { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px dashed var(--lin); }
.fpop__lieu-nom { flex: 1; min-width: 0; display: flex; flex-direction: column; font-family: var(--f-titre); font-size: 17px; }
.fpop__lieu-nom small { font-family: var(--f-texte); font-size: 12px; color: var(--terre); }
.fpop__place { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--sauge-fonce); }
</style>
