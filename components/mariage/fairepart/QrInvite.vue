<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// QR code du lien d'invitation d'un invité (/m/<jeton>), tracé en SVG à l'encre brune sur fond transparent.
// Les modules sont regroupés en segments horizontaux : un seul chemin, net à l'impression comme à l'écran.
// <QrInvite :jeton="lInvite.jeton" :taille="120" />
import QRCode from 'qrcode'

const props = withDefaults(defineProps<{
  jeton: string
  taille?: number          // côté en px (ignoré si `pleine` : le SVG occupe alors la largeur du parent)
  encre?: string           // couleur des modules
  marge?: number           // zone de silence, en modules (2 suffit sur papier clair)
  pleine?: boolean
  niveau?: 'L' | 'M' | 'Q' | 'H' // correction d'erreur : H si un monogramme masque le centre
}>(), { taille: 120, encre: '#4a3426', marge: 2, pleine: false, niveau: 'M' })

const { lien } = useLienInvitation()

const lTrace = computed(() => {
  if (!props.jeton) return null
  try {
    const lQr = QRCode.create(lien(props.jeton), { errorCorrectionLevel: props.niveau })
    const lTaille: number = lQr.modules.size
    const lDonnees: ArrayLike<number> = lQr.modules.data
    let lChemin = ''
    for (let lY = 0; lY < lTaille; lY++) {
      let lX = 0
      while (lX < lTaille) {
        if (!lDonnees[lY * lTaille + lX]) { lX++; continue }
        const lDebut = lX
        while (lX < lTaille && lDonnees[lY * lTaille + lX]) lX++
        lChemin += `M${lDebut + props.marge} ${lY + props.marge}h${lX - lDebut}v1h-${lX - lDebut}z`
      }
    }
    return { chemin: lChemin, cote: lTaille + props.marge * 2 }
  } catch { return null }
})
</script>

<template>
  <svg
    v-if="lTrace"
    class="qr-invite"
    :viewBox="`0 0 ${lTrace.cote} ${lTrace.cote}`"
    :width="pleine ? '100%' : taille"
    :height="pleine ? undefined : taille"
    shape-rendering="crispEdges"
    role="img"
    :aria-label="`QR code de l'invitation : ${lien(jeton)}`"
  >
    <path :d="lTrace.chemin" :fill="encre" />
  </svg>
  <span v-else class="qr-invite qr-invite--vide" :style="{ width: `${taille}px`, height: `${taille}px` }" aria-hidden="true" />
</template>

<style scoped>
.qr-invite { display: block; }
.qr-invite--vide { display: inline-block; border: 1px dashed currentColor; opacity: 0.3; }
</style>
