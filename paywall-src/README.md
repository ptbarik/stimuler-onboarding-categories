# Stimuler · Christmas — first paywall → the fireplace → 50% offer

- **The first paywall** (card-sway) with snow falling and settling on the gold
  card; tap the snow to knock it off, or leave it 11s for the wind.
- **×** drops it into a blizzard that whites the screen out, then clears onto
  a cold room: a stone fireplace with embers in the grate and a wreath over
  the mantel. **Tap to light the fire**: it catches, the room warms, the
  garland lights come on from the middle, and the wreath turns out to be
  holding **50% off**.
- **The offer page**: the fireplace falls away and the wreath alone rises
  into the hero, the offer in its middle; the clock under it glows like an
  ember.

```bash
npm install
npm run dev        # http://localhost:5173
```

`?step=mid` starts at the fireplace; `?step=offer` opens the offer paywall;
`?sound=off` mutes. (A Rudolph tab was explored and dropped; its art is still
in `src/art/Reindeer.jsx`, `RudolphFace.jsx`, `RudolphScene.jsx`, unused.)

## The first paywall, with snow

The first paywall is `card-sway` as built (Paper, Paywalls 2.0 → PRO, the gold
card on its gyro), vendored as `src/flow/CardSway.jsx`. One canvas
(`src/flow/Snow.jsx`) sits over it:

- **Flakes on three depths** — far, mid, near — each swaying on its own beat;
  70 of them, thinning to about a third once the first paywall is scrolled.
- **Snow settles on the gold card only.** The cap is an SVG path drawn
  *inside* the card's own 3D transform (an empty twin on the same gyro), so
  it turns with the card and never comes away from its edge. Any element
  with `data-ledge` can take snow; the card is the only one marked.
- **It builds unevenly and slowly.** Each ledge is a heightfield of 4px
  cells, each filling at its own rate (two or three favoured drifts, thin
  elsewhere) plus a small mound wherever a flake lands — so it starts as
  patches and joins up over time. The cap sits on the element's real
  outline: round a corner its base follows the arc and it thins to nothing,
  so it hugs the corner instead of hanging off it.
- **Tap a cap** and it breaks into clumps that fall (with a soft *flump*).
- **Leave the screen alone for 11s** and a gust blows every cap off as
  spindrift, with wind streaks; it keeps snowing, and the caps start again.
- **On ×** the caps ride the first paywall down as it leaves.

## The fireplace

`src/art/Hearth.jsx` + `src/art/Fire.jsx` + `src/art/OfferWreath.jsx`, in the
illustration system's grammar (front-on, one sliver of depth, every shape
split lit/shaded from the top-left, gold only for the offer).

**The wreath** (`OfferWreath`) is botanical rather than fir: a fine gold vine
in two halves rising from the bottom to meet at the top, dark green and gold
leaves (each split down its midrib), cream Christmas roses with gold hearts,
gold berry sprigs and a few gold stars. It is open, so the middle belongs to
the offer: 50% in gold over OFF (both bold italic, Paper X4's type), centred in the ring, nothing else. The wreath itself is still; eighteen gold stars scattered round it flare one at a time on their own clocks, so the twinkle wanders round the ring. It is
a separate piece from the fireplace so it can fly to the offer page alone;
in the cold room it is dimmed, and the offer fades up as the fire catches.

**The fireplace** is stone: random-coursed blocks in warm greys, each with
its own split light and a lit lip, set in dark mortar; a segmental arch of
wedge stones with a keystone; a flagstone hearth; a heavy oak beam for the
mantel with grain and end checks, dressed with the wreath's botanicals and a
string of warm lights; stockings; candles.

**The fire** is the first-lesson streak flame (roadmap-lesson, Day 1 "Day
streak"): three layers — outer red-orange, middle orange, inner cream — each
morphing between three outlines with CSS `d: path()` keyframes (the streak's
own paths and 1.5 / 1.3 / 1.1s periods), so the tongues stretch, lean and
split like real flame instead of a cut-out being scaled. Two smaller,
mirrored copies burn either side on slower, offset clocks, so it reads as a
log fire. (`d: path()` animates in Chrome; Safari shows the shapes still,
with the sway.)

One switch, `lit`. Cold: an indigo veil over the room, dark bulbs, embers
breathing. Lit: the fire grows in core → outer, the veil lifts, warm light
comes up the stone, the bulbs come on from the middle out, the candles take.

## The offer paywall

Paper, Paywalls 2.0 → `X4 · Offer paywall — the wreath` (530-0): hero,
clock, headline, proof band, premium benefits as a numbers-first list (gold
figure lane, one line each), learners, FAQ, glass price sheet. In the gold theme of the mithai Diwali flow (deep browns and golds),
so the page the wreath lands on reads as the warm room the fire just lit. `src/XmasPaywall.jsx`.

## Sound

All synthesised (`src/flow/sfx.js`): wind gusts, the *flump* of a cap
falling, a match strike and the fire's *whoomp*, a quiet crackle, a glass
note per bulb, sleigh bells panned with the sleigh, hooves on snow, and the
nose's beam.
