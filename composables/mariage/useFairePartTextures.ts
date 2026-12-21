// Auteur : GUERRINF - Florian Guerrin
// Textures de papier de l’enveloppe (images SVG en data-URI, calculées une fois par le navigateur, jamais animées) :
// vélin (grain fin), vergé (lignes de forme), coton (fibres et grains), toilé lin (trame), fibré (kraft), lisse.
import type { TextureEnveloppe } from './useFairePartPage'

const enc = (pSvg: string) => `data:image/svg+xml,${encodeURIComponent(pSvg)}`
const mBruit = (pFreq: string, pOct: number, pAlpha: number, pTaille = 160, pSeed = 2) =>
  `<filter id='g' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${pFreq}' numOctaves='${pOct}' seed='${pSeed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .3 0 0 0 0 .22 0 0 0 0 .14 0 0 0 ${pAlpha} 0'/></filter><rect width='${pTaille}' height='${pTaille}' filter='url(#g)'/>`

const mTextures: Record<TextureEnveloppe, string> = {
  lisse: '',
  velin: enc(`<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'>${mBruit('.8', 3, 0.09)}</svg>`),
  verge: enc(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>${mBruit('.9', 2, 0.06, 120)}<g stroke='#4d3a28' stroke-opacity='.05' stroke-width='.6'>${Array.from({ length: 60 }, (_, i) => `<path d='M0 ${i * 2 + 0.5}h120'/>`).join('')}</g><path d='M30 0v120M90 0v120' stroke='#4d3a28' stroke-opacity='.06' stroke-width='1.2'/></svg>`),
  coton: enc(`<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>${mBruit('.45', 4, 0.13, 200, 5)}<g fill='none' stroke='#6b5540' stroke-opacity='.12' stroke-width='.5' stroke-linecap='round'><path d='M20 30q6 -3 11 1'/><path d='M120 60q4 5 10 4'/><path d='M60 150q7 -1 9 -6'/><path d='M160 140q-3 6 2 10'/><path d='M90 100q5 2 8 -2'/><path d='M170 20q-5 4 -2 9'/></g></svg>`),
  lin: enc(`<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'>${mBruit('.7', 2, 0.07, 80, 9)}<g stroke='#4d3a28' stroke-opacity='.06' stroke-width='.7'>${Array.from({ length: 27 }, (_, i) => `<path d='M0 ${i * 3}h80'/><path d='M${i * 3 + 1.5} 0v80'/>`).join('')}</g></svg>`),
  kraft: enc(`<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.9 .05' numOctaves='3' seed='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .28 0 0 0 0 .19 0 0 0 0 .1 0 0 0 .16 0'/></filter><rect width='200' height='200' filter='url(#f)'/>${mBruit('.8', 2, 0.07, 200, 8).replace("id='g'", "id='h'").replace('url(#g)', 'url(#h)')}<g fill='#3b2a1b' fill-opacity='.22'><circle cx='23' cy='40' r='.7'/><circle cx='140' cy='18' r='.5'/><circle cx='88' cy='120' r='.8'/><circle cx='170' cy='170' r='.6'/><circle cx='50' cy='180' r='.5'/></g></svg>`),
}

/** URI de la texture (pour un `<image href>` SVG ou un `background-image`). '' si lisse. */
export function textureEnveloppe(pT: TextureEnveloppe): string { return mTextures[pT] ?? '' }
