// verdicts.js — the Floor Manager's grading system. Every deal on the board
// carries one of four grades, and the grade is a judgement about the ANCHOR
// (the "usual" price) as much as the ticket: a big percentage off a price
// nobody ever paid is theater, however cheap the ticket is.
//
//   true-low  TRUE LOW     the best ticket this product sees all year,
//                          backed by a floor seen at several stores or a
//                          tracked record low
//   real      REAL DEAL    a genuine cut from a price the product really
//                          sells at, worth buying now
//   fair      FAIR PRICE   an honest ticket that recurs through the year;
//                          fine to buy, no need to hurry
//   theater   PRICE THEATER the headline percentage is built on an inflated
//                          anchor; judge the ticket, never the percentage
//
// The anchor scale runs beside it:
//   honest    the usual price is the price the product really carries
//   soft      the usual price is a list price the street often beats
//   inflated  the usual price is a costume number, printed to be cut

export const VERDICTS = {
  'true-low': {
    label: 'TRUE LOW',
    short: 'The best ticket of the year',
    blurb:
      'This is the floor: the lowest price this product reaches, confirmed against other stores or its own tracked history. When it is gone, it is gone until the next big event.',
  },
  real: {
    label: 'REAL DEAL',
    short: 'A genuine cut, worth taking now',
    blurb:
      'The anchor is a price this product really sells at, and the cut is deep or rare for its kind. If you were waiting for a sign, this is the sign.',
  },
  fair: {
    label: 'FAIR PRICE',
    short: 'Honest ticket, no rush',
    blurb:
      'Nothing is faked here, but this price comes back around — at the next holiday, the next school sale, the next brand event. Buy it if you need it; skip the adrenaline.',
  },
  theater: {
    label: 'PRICE THEATER',
    short: 'The percentage is a costume',
    blurb:
      'The "was" price was printed to be crossed out. The ticket itself may still be fine — sometimes it is even good — but the discount is acting. Grade the dollars, never the drama.',
  },
};

export const ANCHORS = {
  honest: { label: 'Anchor: honest', blurb: 'The usual price is the price this product really carries.' },
  soft: { label: 'Anchor: soft', blurb: 'The usual price is a list price the street often beats.' },
  inflated: { label: 'Anchor: inflated', blurb: 'The usual price is a costume number, printed to be cut.' },
};

export const VERDICT_ORDER = ['true-low', 'real', 'fair', 'theater'];

// discountPct: the headline percentage, computed from the two prices so the
// numbers on the board always add up.
export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.usual) * 100);
}

export function savedUsd(deal) {
  return deal.usual - deal.price;
}

// trueScore: the board's own ranking number, 0-100. It starts from the
// verdict (a grade is worth more than a percentage), then weighs the real
// dollars saved and the depth of the cut, and docks points for a costume
// anchor. Two deals at "50% off" can score 40 points apart here — that is
// the whole point of the board.
const VERDICT_BASE = { 'true-low': 62, real: 48, fair: 30, theater: 12 };

export function trueScore(deal) {
  let score = VERDICT_BASE[deal.verdict];
  score += Math.min(18, discountPct(deal) / 4);
  score += Math.min(12, savedUsd(deal) / 60);
  if (deal.anchor === 'soft') score -= 4;
  if (deal.anchor === 'inflated') score -= 8;
  return Math.max(1, Math.min(99, Math.round(score)));
}

export function formatUsd(n) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
