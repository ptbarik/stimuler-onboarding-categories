/**
 * Everything the Christmas offer paywall says — Paper, Paywalls 2.0 → `Paywall`
 * (the Diwali offer page's structure), with the festival swapped.
 *
 * The proof band, the testimonials and the FAQ are the first paywall's
 * (stimuler-pro-paywall-v2) where the Paper node leaves a card unfinished:
 * four of its five testimonial photos are still uploading in the file, so
 * those are the first paywall's photos of the same four people.
 */

/* sentence case: only the first word and the festival are capitalised */
export const HEADLINE = {
  fireplace: ['Let your confidence glow', 'this Christmas'],
  rudolph: ['Let your confidence shine', 'this Christmas'],
}

export const PROOF = [
  { id: 'rank', big: '#1', sub: 'App\nAppstore India', w: 104 },
  { id: 'users', eyebrow: 'LOVED BY', big: '13Mn+\nusers', w: 92 },
  { id: 'rating', big: '4.9', sub: 'Learner’s\nrating', w: 96, stars: true },
  { id: 'award', eyebrow: 'GOOGLE AWARDS', big: 'Best AI\nApp’23', fs: 20, w: 104 },
]

/* Paper X4 (530-0): the benefits as a numbers-first list — the figure in a
   gold lane, a few words after it, one line each, for a reader in a hurry */
export const BENEFITS = {
  eyebrow: 'PREMIUM BENEFITS',
  head: ['Unlock everything you need', 'to speak confidently'],
  rows: [
    { fig: '100+', text: 'bite-sized lessons' },
    { fig: '50+', text: 'real-life roleplays' },
    { fig: '30 min', text: 'a day with Sarah, your AI tutor' },
    { fig: 'Daily', text: 'fluency drills to sound clearer' },
  ],
}

/* broken where the node breaks it: the last line is `12 weeks` on its own */
export const CLAIM = { figure: '92%', text: ['Stimuler users speak fluently in', '12 weeks'] }

export const TESTIMONIALS = [
  { quote: '“At last I found an app that really helps you to grow. Direct to the point instructions for every lesson”',
    name: 'Mateo González', role: 'Software developer, Mexico City', photo: '/paywall/assets/learner-1.png' },
  { quote: '“I am an introvert. The app is really helpful for me personally. I am practicing English consistently now “',
    name: 'Santiago Rodríguez', role: 'Accountant ,Buenos Aires', photo: '/paywall/assets/t2.png' },
  { quote: '“This app really helped me with my pronunciation. The features improved my English”',
    name: 'Camila López', role: 'Architect, Chicago', photo: '/paywall/assets/t3.png' },
  { quote: '“Excellent app for speaking and chatting! It’s improved my English with effective practice”',
    name: 'Isabella Hernández', role: 'Designer, Los Angeles', photo: '/paywall/assets/t4.png' },
  { quote: '“Its worthy guys! Its not expensive among quality they provide! Smarty professional & effective app”',
    name: 'Valentina Martínez', role: 'Beautician, Rio de Janeiro', photo: '/paywall/assets/t5.png' },
]

export const FAQ = [
  ['Why should I get Stimuler Pro?',
    'It unlocks all 100+ lessons, daily calls with Sarah and instant feedback on every sentence you speak — the plan our fastest-improving learners are on.'],
  ['Will the price increase in future ?',
    'Your rate is locked for as long as your plan stays active. The Christmas price is for this festive offer only and is not guaranteed to return.'],
  ['Is my payment secure & can I  cancel my plan anytime',
    'Payments run through the App Store and Play Store, so we never see your card. Cancel from your store settings at any time and keep access until the period ends.'],
  ['What to do if I am facing any  problems in purchase ?',
    'Write to us at support@stimuler.tech with your order ID and we will sort it within one working day.'],
]

export const REASSURE = 'Learn with confidence. Cancel anytime.'
export const CTA = 'Get started'
export const LATER = 'Save it for later'

export const PLANS = [
  { id: 'yearly', label: 'Yearly Plan', badge: 'Save 70%', price: '₹99/month', note: 'Just ₹999 per year' },
  { id: 'monthly', label: 'Monthly Plan', badge: null, price: '₹249/month', note: 'Billed monthly' },
]

/* Onboarding by category (New Year 2027): ?cat=1..5 swaps the paywall words, art unchanged */
const CATCOPY = {
  1: { p1h: 'Resolutions fade. Your streak will not.', p1b: 'Start my streak with PRO', road: 'Your first 8 weeks of the streak',
       p3e: 'RESOLUTIONS FADE. STREAKS STAY.', p3h: ['Your streak is waiting', 'by the fire'],
       p4h: ['Keep your streak glowing', 'all of 2027'], p4b: 'Start Day 1' },
  2: { p1h: 'The best investment of 2027: your English', p1b: 'Invest in 1 Year of PRO', road: 'What your first 8 weeks return',
       p3e: 'A GIFT TO FUTURE YOU', p3h: ['Your best investment is', 'waiting by the fire'],
       p4h: ['Same return, half the price', 'this New Year'], p4b: 'Invest in my English' },
  3: { p1h: 'Make your 2027 move, with AI on your side', p1b: 'Make my move with PRO', road: 'Your first 8 weeks toward the move',
       p3e: '2027 WILL NOT WAIT', p3h: ['Your head start is', 'waiting by the fire'],
       p4h: ['Walk into 2027', 'ready for your move'], p4b: 'Start today' },
  4: { p1h: 'Make 2027 the year you study abroad', p1b: 'Get test-ready with PRO', road: 'Your first 8 weeks toward test day',
       p3e: '2027 WILL NOT WAIT', p3h: ['Your head start is', 'waiting by the fire'],
       p4h: ['Walk into 2027', 'test-ready'], p4b: 'Start today' },
  5: { p1h: 'Get to your fluent state in 2027', p1b: 'Start my climb with PRO', road: 'Your first 8 weeks up the ladder',
       p3e: 'NEW YEAR, NEXT LEVEL', p3h: ['Your next level is', 'waiting by the fire'],
       p4h: ['Reach your next level', 'this New Year'], p4b: 'Start my climb' },
}
export const CC = CATCOPY[new URLSearchParams(location.search).get('cat')] || null
