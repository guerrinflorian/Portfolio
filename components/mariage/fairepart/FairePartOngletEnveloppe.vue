<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Enveloppe » : cinq volets — Papier (forme, couleur, texture, écriture), Doublure,
// Cachet de cire, Ornements (timbre, ruban, brin séché, calque), Ouverture (mise en scène, effet).
// Chaque choix est montré par son dessin ; l'aperçu à droite suit (recto, dos ou ouverte selon le réglage).
import type { FairePart } from '~/composables/mariage/useFairePart'
import {
  FP_ANIMATIONS, FP_BRINS, FP_CACHET_FORMES, FP_CIRES_PLUS, FP_DOUBLURE_ENCRES, FP_DOUBLURE_FONDS, FP_DOUBLURES, FP_EFFETS,
  FP_EMPREINTES, FP_ENCRES_ECRITURE, FP_ECRITURES, FP_ENV_COULEURS, FP_ENV_FORMES, FP_ENV_TEXTURES, FP_LIEN_COULEURS, FP_LIENS, FP_TIMBRES,
  geometrieRabat, teintesEnveloppe,
} from '~/composables/mariage/useFairePartPage'

const props = defineProps<{ fp: FairePart }>()
const lE = computed(() => props.fp.enveloppe)
const lT = computed(() => teintesEnveloppe(lE.value))
const lId = useId()

type Volet = 'papier' | 'doublure' | 'cachet' | 'ornements' | 'ouverture'
const lVolet = ref<Volet>('papier')
// L'aperçu montre la face utile au volet : doublure → enveloppe ouverte, timbre → côté adresse, cachet → dos.
const lPoseApercu = useState<string | null>('fp-pose-enveloppe', () => null)
watch(lVolet, (pV) => {
  lPoseApercu.value = pV === 'doublure' ? 'ouverte' : pV === 'cachet' ? 'dos' : pV === 'ornements' && lE.value.timbre !== 'aucun' ? 'recto' : null
})
const mVolets: { valeur: Volet; libelle: string }[] = [
  { valeur: 'papier', libelle: 'Papier' }, { valeur: 'doublure', libelle: 'Doublure' }, { valeur: 'cachet', libelle: 'Cachet' },
  { valeur: 'ornements', libelle: 'Décor' }, { valeur: 'ouverture', libelle: 'Ouverture' },
]

const lCouleurs = computed(() => [...Object.entries(FP_ENV_COULEURS).map(([lV, lC]) => ({ valeur: lV, libelle: lC.libelle, fond: lC.fond }))])
const lPerso = computed({
  get: () => lE.value.couleurPerso,
  set: (pV: string) => { lE.value.couleurPerso = pV; lE.value.couleur = 'perso' },
})
const lCires = Object.entries(FP_CIRES_PLUS).map(([lV, lC]) => ({ valeur: lV, libelle: lC.libelle }))
const lTimbres = [{ valeur: 'aucun', libelle: 'Aucun' }, ...FP_TIMBRES.map((pT) => ({ valeur: pT.valeur, libelle: pT.libelle }))]
const lTailles = [{ valeur: 'petit', libelle: 'Petit' }, { valeur: 'moyen', libelle: 'Moyen' }, { valeur: 'grand', libelle: 'Grand' }]
const lExemple = 'Marie'
const lAnimation = computed(() => FP_ANIMATIONS.find((pA) => pA.valeur === lE.value.animation))
const lLienAvecCouleur = computed(() => lE.value.lien !== 'aucun')
</script>

<template>
  <div class="fpev">
    <div class="fpev__volets"><MSegment v-model="lVolet" :options="mVolets" /></div>

    <!-- ═══ Papier ═══ -->
    <div v-if="lVolet === 'papier'" class="fpev__volet">
      <FairePartChoixVisuel v-model="lE.forme" :options="FP_ENV_FORMES" libelle="Forme du rabat" :largeur="84" :hauteur="60">
        <template #visuel="{ option }">
          <svg viewBox="0 0 162 114" class="fpev__mini" aria-hidden="true">
            <rect width="162" height="114" :fill="lT.fond" />
            <path :d="geometrieRabat(option.valeur).rabat" :fill="lT.fond" :stroke="lT.pli" stroke-width="2" />
            <path :d="geometrieRabat(option.valeur).rabat" fill="#000" opacity="0.05" />
            <circle cx="81" :cy="geometrieRabat(option.valeur).y" r="11" fill="#8f3f30" />
          </svg>
        </template>
      </FairePartChoixVisuel>

      <FairePartChoixVisuel v-model="lE.couleur" :options="lCouleurs" libelle="Couleur de l’enveloppe" :largeur="52" :hauteur="40">
        <template #visuel="{ option }">
          <span class="fpev__papier" :style="{ background: option.fond }" />
        </template>
      </FairePartChoixVisuel>
      <label class="fpev__libre" :class="{ 'fpev__libre--actif': lE.couleur === 'perso' }">
        <span class="fpev__libre-pastille" :style="{ background: lE.couleurPerso }"><input v-model="lPerso" type="color" :aria-label="'Couleur libre de l’enveloppe'"></span>
        <span>Couleur libre<small v-if="lE.couleur === 'perso'"> · {{ lE.couleurPerso }}</small></span>
      </label>

      <FairePartChoixVisuel v-model="lE.texture" :options="FP_ENV_TEXTURES" libelle="Texture du papier" :largeur="62" :hauteur="46">
        <template #visuel="{ option }">
          <span class="fpev__papier" :style="{ backgroundColor: lT.fond, backgroundImage: option.valeur === 'lisse' ? 'none' : `url(&quot;${textureEnveloppe(option.valeur)}&quot;)`, backgroundSize: '60px 60px' }" />
        </template>
      </FairePartChoixVisuel>

      <div class="fpev__groupe">
        <MChamp v-model="fp.textes.destinataire" libelle="Écrit sur l’enveloppe" aide="{prenom} sera remplacé par le prénom de l’invité." />
        <FairePartChoixVisuel v-model="lE.ecriture" :options="FP_ECRITURES" libelle="Écriture" :largeur="94" :hauteur="48">
          <template #visuel="{ option }">
            <span
              class="fpev__ecriture" :class="`fpev__ecriture--${option.valeur}`"
              :style="{ fontFamily: (option as any).police, fontSize: `${26 * (option as any).echelle}px`, color: lT.ecriture, background: lT.fond }"
            >{{ lExemple }}</span>
          </template>
        </FairePartChoixVisuel>
        <FairePartChoixVisuel v-model="lE.ecritureEncre" :options="FP_ENCRES_ECRITURE" libelle="Encre" :largeur="56" :hauteur="34" rond>
          <template #visuel="{ option }">
            <span class="fpev__encre" :style="{ background: (option as any).couleur || lT.ecriture }"><i v-if="!(option as any).couleur">auto</i></span>
          </template>
        </FairePartChoixVisuel>
      </div>
    </div>

    <!-- ═══ Doublure ═══ -->
    <div v-else-if="lVolet === 'doublure'" class="fpev__volet">
      <FairePartChoixVisuel v-model="lE.doublure" :options="FP_DOUBLURES" libelle="Motif de la doublure" :largeur="66" :hauteur="66">
        <template #visuel="{ option }">
          <img v-if="option.valeur === 'image' && lE.doublureImage" :src="lE.doublureImage.url" alt="" class="fpev__image">
          <svg v-else viewBox="0 0 60 60" class="fpev__mini" aria-hidden="true">
            <defs>
              <FairePartDoublure :id="`${lId}-${option.valeur}`" :motif="option.valeur" :encre="lT.doublureEncre" :fond="lT.doublureFond" :uni="lT.pli" :echelle="option.valeur === 'marbre' ? 0.7 : 1" />
            </defs>
            <rect width="60" height="60" :fill="`url(#${lId}-${option.valeur})`" />
            <g v-if="option.valeur === 'image'" fill="none" :stroke="lT.doublureEncre" stroke-width="1.2"><path d="M18 22h24v18H18z" /><path d="M18 36l7-6 5 4 4-3 8 7" /></g>
          </svg>
        </template>
      </FairePartChoixVisuel>

      <FairePartTeleverseur
        v-if="lE.doublure === 'image'" v-model="lE.doublureImage" libelle="Image de la doublure"
        aide="Un motif, une photo de vos fleurs, une carte ancienne… Elle tapisse l’intérieur du rabat."
      />
      <template v-if="lE.doublure !== 'image' && lE.doublure !== 'aucune'">
        <FairePartTeintes v-model="lE.doublureEncre" :options="FP_DOUBLURE_ENCRES" libelle="Couleur du motif" vide="Assortie à l’enveloppe" />
        <FairePartTeintes v-model="lE.doublureFond" :options="FP_DOUBLURE_FONDS" libelle="Fond de la doublure" vide="Ivoire assorti" />
        <label class="fpev__curseur">
          <span class="t-capitales">Taille du motif</span>
          <input v-model.number="lE.doublureEchelle" type="range" min="0.6" max="1.6" step="0.1">
          <span class="fpev__valeur">{{ Math.round(lE.doublureEchelle * 100) }} %</span>
        </label>
      </template>
    </div>

    <!-- ═══ Cachet ═══ -->
    <div v-else-if="lVolet === 'cachet'" class="fpev__volet">
      <FairePartChoixVisuel v-model="lE.cachet" :options="lCires" libelle="Cire" :largeur="58" :hauteur="52" rond>
        <template #visuel="{ option }">
          <span class="fpev__cachet"><FairePartCachet :cire="option.valeur" :forme="lE.cachetForme" empreinte="monogramme" :lettres="['F', 'L']" :graine="5" /></span>
        </template>
      </FairePartChoixVisuel>
      <FairePartChoixVisuel v-model="lE.cachetForme" :options="FP_CACHET_FORMES" libelle="Forme" :largeur="70" :hauteur="62" rond>
        <template #visuel="{ option }">
          <span class="fpev__cachet fpev__cachet--grand"><FairePartCachet :cire="lE.cachet" :forme="option.valeur" :empreinte="lE.cachetEmpreinte" :texte="lE.cachetTexte" :graine="7" /></span>
        </template>
      </FairePartChoixVisuel>
      <FairePartChoixVisuel v-model="lE.cachetEmpreinte" :options="FP_EMPREINTES" libelle="Empreinte" :largeur="70" :hauteur="62" rond>
        <template #visuel="{ option }">
          <span class="fpev__cachet fpev__cachet--grand"><FairePartCachet :cire="lE.cachet" :forme="lE.cachetForme" :empreinte="option.valeur" :texte="lE.cachetTexte" :graine="11" /></span>
        </template>
      </FairePartChoixVisuel>
      <MChamp
        v-if="lE.cachetEmpreinte === 'initiales'" v-model="lE.cachetTexte" libelle="Initiales gravées" placeholder="FL"
        aide="Une à trois lettres. Vide : les initiales du monogramme." :maxlength="3"
      />
      <div class="fpev__ligne">
        <span class="t-capitales">Taille</span>
        <MSegment v-model="lE.cachetTaille" :options="lTailles" />
      </div>
    </div>

    <!-- ═══ Ornements ═══ -->
    <div v-else-if="lVolet === 'ornements'" class="fpev__volet">
      <FairePartChoixVisuel v-model="lE.timbre" :options="lTimbres" libelle="Timbre" :largeur="64" :hauteur="78">
        <template #visuel="{ option }">
          <span v-if="option.valeur === 'aucun'" class="fpev__aucun">—</span>
          <span v-else class="fpev__timbre"><FairePartTimbre :dessin="option.valeur" :oblitere="false" :valeur="lE.timbreValeur" /></span>
        </template>
      </FairePartChoixVisuel>
      <div v-if="lE.timbre !== 'aucun'" class="fpev__groupe fpev__groupe--serre">
        <div class="fpev__deux">
          <MChamp v-model="lE.timbreValeur" libelle="Valeur" placeholder="2,10 €" :maxlength="12" compact />
          <MInterrupteur v-model="lE.timbreOblitere" libelle="Oblitéré" />
        </div>
        <p class="fpev__note">Le timbre se colle côté adresse : l’enveloppe arrive de face, puis se retourne avant de s’ouvrir.</p>
      </div>

      <FairePartChoixVisuel v-model="lE.lien" :options="FP_LIENS" libelle="Ficelle ou ruban" :largeur="74" :hauteur="52">
        <template #visuel="{ option }">
          <span class="fpev__lien-mini" :style="{ background: lT.fond }">
            <FairePartLien v-if="option.valeur !== 'aucun'" :lien="option.valeur" :couleur="lE.lienCouleur" :y="57" />
          </span>
        </template>
      </FairePartChoixVisuel>
      <FairePartTeintes v-if="lLienAvecCouleur" v-model="lE.lienCouleur" :options="FP_LIEN_COULEURS.filter((pC) => pC.valeur)" libelle="Couleur du lien" vide="Naturel" />

      <FairePartChoixVisuel v-model="lE.brin" :options="FP_BRINS" libelle="Brin séché" :largeur="74" :hauteur="46">
        <template #visuel="{ option }">
          <span class="fpev__brin" :style="{ background: lT.fond }"><FairePartBrin v-if="option.valeur !== 'aucun'" :brin="option.valeur" /><i v-else>—</i></span>
        </template>
      </FairePartChoixVisuel>

      <div class="fpev__groupe fpev__groupe--serre">
        <MInterrupteur v-model="lE.calque" libelle="Feuille de calque sur la carte" />
        <p class="fpev__note">Un vélin translucide, imprimé de vos prénoms, qui se soulève quand la carte sort de l’enveloppe.</p>
      </div>
    </div>

    <!-- ═══ Ouverture ═══ -->
    <div v-else class="fpev__volet">
      <FairePartChoixVisuel v-model="lE.animation" :options="FP_ANIMATIONS" libelle="Mise en scène" :largeur="90" :hauteur="70">
        <template #visuel="{ option }">
          <svg viewBox="0 0 90 70" class="fpev__schema" aria-hidden="true">
            <g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">
              <template v-if="option.valeur === 'classique'">
                <path d="M22 30h46v28H22z" /><path d="M22 30 45 14l23 16" /><path d="M30 33V20h30v13" stroke-dasharray="2 2" /><path d="M45 9v-5M42 7l3-3 3 3" />
              </template>
              <template v-else-if="option.valeur === 'cachet'">
                <path d="M22 26h46v32H22z" /><path d="M22 26l23 18 23-18" /><circle cx="45" cy="44" r="7" /><path d="M45 36l-2 4 3 3-2 4 1 5" /><path d="M36 54l-4 6M54 54l4 6" />
              </template>
              <template v-else-if="option.valeur === 'glisse'">
                <path d="M16 34h40v24H16z" /><path d="M16 34l20 14 20-14" /><path d="M46 12h24v34H46z" fill="var(--papier-clair)" /><path d="M50 18h16M50 23h12M50 28h16" stroke-width="0.8" /><path d="M38 14c-4 4-5 9-3 14" stroke-dasharray="2 2" />
              </template>
              <template v-else>
                <path d="M28 22h34v26H28z" /><path d="M54 27h5v6h-5z" /><path d="M33 40h14" /><path d="M18 35c0-12 12-20 27-20s27 8 27 20" stroke-dasharray="2 2" /><path d="M69 31l3 4 4-3" />
              </template>
            </g>
          </svg>
        </template>
      </FairePartChoixVisuel>
      <p v-if="lAnimation" class="fpev__note">{{ lAnimation.description }}</p>

      <FairePartChoixVisuel v-model="lE.effet" :options="FP_EFFETS" libelle="Effet à l’ouverture" :largeur="90" :hauteur="54">
        <template #visuel="{ option }">
          <svg viewBox="0 0 90 54" class="fpev__schema" aria-hidden="true">
            <g v-if="option.valeur === 'petales'">
              <path v-for="(lP, lI) in [[18, 12, 20], [40, 26, -30], [62, 10, 60], [72, 34, 10], [28, 38, -60], [52, 44, 30]]" :key="lI" d="M0-5c3 2 4 6 0 10-4-4-3-8 0-10Z" :transform="`translate(${lP[0]} ${lP[1]}) rotate(${lP[2]})`" fill="#e3b8b0" />
            </g>
            <g v-else-if="option.valeur === 'confettis'">
              <rect v-for="(lP, lI) in [[16, 12, 20, '#d9c3a0'], [38, 24, -30, '#b9c2a8'], [60, 10, 50, '#ead5cb'], [70, 34, 10, '#efdfa9'], [26, 36, -50, '#ead5cb'], [52, 44, 30, '#d9c3a0']]" :key="lI" x="-3" y="-2" width="6" height="4" :fill="String(lP[3])" :transform="`translate(${lP[0]} ${lP[1]}) rotate(${lP[2]})`" />
            </g>
            <path v-else d="M38 27h14" stroke="currentColor" stroke-width="1" />
          </svg>
        </template>
      </FairePartChoixVisuel>
      <p class="fpev__note">Toujours discret, et désactivé pour les invités qui ont demandé à réduire les animations sur leur téléphone : l’enveloppe s’ouvre alors d’un coup.</p>
    </div>
  </div>
</template>

<style scoped>
.fpev { display: flex; flex-direction: column; gap: 20px; }
.fpev__volets { margin-top: -6px; }
.fpev__volet { display: flex; flex-direction: column; gap: 26px; animation: carnet-monte 220ms ease both; }
.fpev__groupe { display: flex; flex-direction: column; gap: 18px; }
.fpev__groupe--serre { gap: 8px; margin-top: -10px; }
.fpev__deux { display: flex; align-items: flex-end; gap: 22px; }
.fpev__deux > :first-child { flex: 0 0 120px; }
.fpev__ligne { display: flex; align-items: center; gap: 18px; }
.fpev__note { margin: 0; font-family: var(--f-titre); font-style: italic; font-size: 16px; line-height: 1.35; color: var(--terre); }
.fpev__mini { display: block; width: 100%; height: 100%; }
.fpev__image { width: 100%; height: 100%; object-fit: cover; }
.fpev__papier { display: block; width: 100%; height: 100%; }
.fpev__libre { display: inline-flex; align-items: center; gap: 10px; margin-top: -16px; font-size: 13px; color: var(--terre); cursor: pointer; }
.fpev__libre small { color: var(--sable); font-size: 12px; }
.fpev__libre--actif { color: var(--encre); }
.fpev__libre-pastille { position: relative; width: 28px; height: 28px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(51, 37, 27, 0.2); }
.fpev__libre--actif .fpev__libre-pastille { outline: 1.5px solid var(--encre); outline-offset: 3px; }
.fpev__libre-pastille input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.fpev__ecriture { display: grid; place-items: center; width: 100%; height: 100%; line-height: 1; white-space: nowrap; }
.fpev__ecriture--capitales { font-size: 13px !important; letter-spacing: 0.3em; text-transform: uppercase; font-weight: 500; }
.fpev__ecriture--romaine { font-style: italic; }
.fpev__encre { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(51, 37, 27, 0.2); }
.fpev__encre i { font-style: normal; font-size: 9px; letter-spacing: 0.08em; color: #faf6ee; }
.fpev__cachet { display: block; width: 46px; }
.fpev__cachet--grand { width: 54px; }
.fpev__timbre { display: block; width: 44px; }
.fpev__aucun, .fpev__brin i { font-family: var(--f-titre); font-size: 22px; color: var(--sable); font-style: normal; }
.fpev__lien-mini { position: relative; display: block; width: 100%; height: 100%; }
.fpev__brin { display: grid; place-items: center; width: 100%; height: 100%; padding: 0 6px; }
.fpev__brin :deep(.fp-brin) { transform: rotate(-12deg); }
.fpev__schema { width: 100%; height: 100%; color: var(--brun); }
.fpev__curseur { display: flex; align-items: center; gap: 12px; }
.fpev__curseur input { flex: 1; accent-color: var(--brun); }
.fpev__valeur { font-size: 13px; color: var(--terre); width: 44px; text-align: right; }
</style>
