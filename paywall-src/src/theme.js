/**
 * NIGHT is the app's own indigo night — the first paywall's ground
 * (card-sway / aura). GOLD is the offer paywall's, from the Diwali flow.
 */

const AURA_TOP = 'radial-gradient(ellipse 90% 46% at 50% 0%,rgba(108,99,255,.30) 0%,rgba(108,99,255,.08) 55%,rgba(108,99,255,0) 100%)'

export const NIGHT = {
  id: 'night',
  page: `${AURA_TOP},linear-gradient(180deg,#16122A 0%,#120F22 60%,#0D0B16 100%)`,
  scrim: '#16122A',

  panel: 'linear-gradient(180deg,#201C38DB 0%,#120F22D9 60.1%,#0D0B16C9 100%)',
  benefitCard: 'rgba(111,145,255,.05)',
  benefitLine: 'rgba(255,255,255,.08)',
  chip: '#100D20',
  testimonial: 'radial-gradient(ellipse 114.33% 152.97% at 85.34% 76.09%,rgba(111,145,255,.08) 0%,#1A1733 100%)',
  rule: 'linear-gradient(90deg,rgba(139,128,255,0) 0%,#8B80FF 51%,rgba(139,128,255,0) 100%)',

  sheetGlass: 'linear-gradient(180deg,rgba(24,22,52,.52) 0%,rgba(46,40,95,.32) 100%)',
  sheetLine: 'rgba(231,202,121,.42)',
  sheetSide: 'rgba(231,202,121,.16)',
  planOn: 'radial-gradient(ellipse 54% 96% at 50% 50%,#39357B 0%,#1B1445 69.95%)',
  planOff: '#191342',
  planOffLine: '#45456C',
  note: '#C2B28C',
  later: '#C2B28C',
  saveInk: '#201C47',
}

/* The offer paywall in gold — the gold theme from the mithai Diwali flow
   (mithai-flow/src/theme.js → GOLD), key for key: deep browns and golds, so
   the page the wreath lands on reads as the warm room the fire just lit. */
export const GOLD = {
  id: 'gold',
  page: 'linear-gradient(180deg,#2A1804 0%,#1A0E02 60%,#120800 100%)',
  scrim: '#2A1804',

  panel: 'linear-gradient(180deg,#3A2508 0%,rgba(58,37,8,.85) 38.06%,rgba(13,7,0,.79) 100%)',
  benefitCard: 'rgba(231,202,121,.05)',
  benefitLine: 'rgba(231,202,121,.12)',
  chip: '#170D02',
  testimonial: 'radial-gradient(ellipse 114.33% 152.97% at 85.34% 76.09%,rgba(231,202,121,.08) 0%,#241707 100%)',
  rule: 'linear-gradient(90deg,rgba(167,134,44,0) 0%,#A7862C 51%,rgba(167,134,44,0) 100%)',

  sheetGlass: 'linear-gradient(180deg,rgba(34,23,10,.46) 0%,rgba(95,84,70,.30) 100%)',
  sheetLine: 'rgba(231,202,121,.48)',
  sheetSide: 'rgba(231,202,121,.18)',
  planOn: 'radial-gradient(ellipse 54% 96% at 50% 50%,#4A3613 0%,#2A1B08 82.07%)',
  planOff: '#33240F',
  planOffLine: '#6B5428',
  note: 'rgba(245,226,190,.66)',
  later: '#D9C08A',
  saveInk: '#2A1804',
}

/* the light at the top of the offer page: the gold theme's own glow from
   above, and the wreath's warmth around it */
export const HERO_GLOW = {
  /* a wide, soft wash of gold from above the screen, fading in several
     gentle steps so it has no visible edge against the page */
  fireplace: 'radial-gradient(ellipse 140% 75% at 50% -18%,rgba(255,191,77,.20) 0%,rgba(255,191,77,.12) 30%,rgba(255,191,77,.05) 55%,rgba(255,191,77,.015) 75%,rgba(255,191,77,0) 100%)',
  rudolph: 'radial-gradient(ellipse 80% 40% at 50% 8%,rgba(139,128,255,.22) 0%,rgba(0,0,0,0) 100%)',
}

export const SPARKS = ['#FFD27A', '#FFB547', '#FF8A3A', '#FFF3CF', '#FFE3A3']
export const SKY_BITS = ['#FFFFFF', '#FFD9DD', '#FF6170', '#F7D46A', '#D9D4FF']
