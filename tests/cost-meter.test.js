// Offline tests for the True Cost Meter (cost-meter.js) and the check on amounts the AI reports.
// No AI calls, no network, no keys. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseNumber, amountInQuote, extractCosts, computeCost, timesPaid } = require('../cost-meter');
const { parseAnalysis } = require('../contract-analysis');

const GYM = `SUNNYSIDE GYM MEMBERSHIP AGREEMENT (sample, made up)
1. Term. This is a 12-month minimum term membership.
2. Fees. You agree to pay $39.99 per month, billed on the 1st of each month. A one-time enrollment fee of $49 is due at signing. An annual maintenance fee of $29.99 is charged each year.
3. Cancellation. If you cancel before the end of the minimum term, an early termination fee of $150 applies.
4. Late Payment. A late fee of $15 applies to any payment more than 10 days late.
5. Deposit. A refundable key card deposit of $20 is required.
6. Referrals. We will give you a $10 credit for each friend who joins.`;

test('numbers are read the way they are written around the world', () => {
  const cases = { '1,214.50': 1214.5, '1.214,50': 1214.5, '1,00,000': 100000, '39': 39, '12,5': 12.5, '৫০০': 500, '१,४९९': 1499, '5,000': 5000 };
  for (const [raw, want] of Object.entries(cases)) assert.equal(parseNumber(raw), want, raw);
});

test('the quick scan finds each kind of amount and leaves out what you do not pay', () => {
  const c = extractCosts(GYM);
  const got = c.items.map(i => `${i.label}|${i.amount}|${i.period}|${i.kind}`);
  assert.deepEqual(got, [
    'Monthly charge|39.99|month|regular',
    'One-time fee|49|once|regular',
    'Yearly charge|29.99|year|regular',
    'Early cancellation fee|150|once|conditional',
    'Late fee|15|once|conditional',
    'Deposit|20|once|deposit'
  ]);
  assert.equal(c.term.months, 12);
  for (const i of c.items) assert.ok(GYM.includes(i.quote), `quote for ${i.label} is from the text`);
});

test('the math: totals, average and worst case', () => {
  const r = computeCost(extractCosts(GYM), 24);
  assert.equal(r.expected, 1068.74); // 39.99 x 24 + 49 + 29.99 x 2
  assert.equal(r.worst, 1233.74); // plus 150 and 15, once each
  assert.equal(r.perMonth, 44.53);
  assert.equal(r.deposits.length, 1, 'the deposit is listed but not added');
  const skipLate = computeCost(extractCosts(GYM), 24, [4]);
  assert.equal(skipLate.worst, 1218.74, 'an unticked fee is not counted');
  assert.equal(computeCost(extractCosts(GYM)).months, 12, 'starts at the minimum term');
});

test('an intro price and the price after it are counted for the right months', () => {
  const c = extractCosts('Internet service: $30 per month for the first 12 months, then $65 per month. Installation fee $99.');
  const [intro, later] = c.items;
  assert.deepEqual([intro.amount, intro.endsMonth, later.amount, later.startsMonth], [30, 12, 65, 13]);
  assert.equal(computeCost(c, 24).expected, 30 * 12 + 65 * 12 + 99);
  assert.equal(computeCost(c, 6).expected, 30 * 6 + 99);
});

test('how often a charge is paid', () => {
  assert.equal(timesPaid('month', 24), 24);
  assert.equal(timesPaid('year', 13), 2, 'a yearly fee is paid at the start of each year');
  assert.equal(timesPaid('quarter', 7), 3);
  assert.equal(timesPaid('week', 12), 52);
  assert.equal(timesPaid('once', 1), 1);
  assert.equal(timesPaid('month', 6, 13), 0, 'a later price is not paid before it starts');
});

test('amounts in other scripts and currencies are found in the samples', () => {
  const samples = path.join(__dirname, 'samples');
  const want = { 'en.txt': [39.99, '$'], 'es.txt': [45, '$'], 'ru.txt': [790, 'RUB'], 'hi.txt': [1499, 'INR'], 'zh-Hant.txt': [699, 'TWD'], 'pt.txt': [39.9, 'BRL'], 'bn.txt': [500, 'BDT'] };
  for (const [file, [amount, currency]] of Object.entries(want)) {
    const c = extractCosts(fs.readFileSync(path.join(samples, file), 'utf8'));
    assert.ok(c.items.some(i => i.kind === 'regular' && i.amount === amount && i.currency === currency), file);
  }
});

test('mixed currencies are not added together', () => {
  const r = computeCost(extractCosts('The fee is $10 per month. A setup fee of €50 applies.'), 12);
  assert.equal(r.expected, 120);
  assert.equal(r.otherCurrency.length, 1);
});

test('an amount must be written in its quote', () => {
  assert.ok(amountInQuote(39.99, 'You agree to pay $39.99 per month'));
  assert.ok(amountInQuote(5000, '須支付違約金新台幣5,000元'));
  assert.ok(!amountInQuote(49, 'You agree to pay $39.99 per month'));
  assert.ok(!amountInQuote(3999, 'You agree to pay $39.99 per month'));
});

test('the AI review keeps only amounts it really quoted', () => {
  const item = (amount, quote, extra = {}) => ({ label: 'Fee', amount, currency: 'USD', period: 'month', kind: 'regular', condition: null, starts_month: null, ends_month: null, quote, ...extra });
  const answer = JSON.stringify({
    clauses: [],
    costs: {
      term_months: 12, term_quote: 'This is a 12-month minimum term membership.',
      items: [
        item(39.99, 'You agree to pay $39.99 per month'),
        item(49.99, 'You agree to pay $39.99 per month'), // wrong amount
        item(25, 'A cleaning fee of $25 applies each month.'), // quote not in the agreement
        item(150, 'an early termination fee of $150 applies', { kind: 'conditional', period: 'month', condition: 'if you cancel early' })
      ]
    }
  });
  const { costs } = parseAnalysis(answer, GYM);
  assert.deepEqual(costs.items.map(i => i.amount), [39.99, 150]);
  assert.equal(costs.dropped, 2);
  assert.equal(costs.items[1].period, 'once', 'a conditional fee is counted once');
  assert.deepEqual(costs.term, { months: 12, quote: 'This is a 12-month minimum term membership.' });
});

test('a Spanish agreement: term, promo price, one-time fee, deposit and extra fees', () => {
  const c = extractCosts(`1. Plazo. Este contrato tiene un plazo mínimo de 24 meses.
2. Precio mensual. Usted pagará $25 al mes durante los primeros 6 meses, y después $55 al mes.
3. Cargo de activación. Se cobrará un cargo único de activación de $35 en su primera factura.
4. Depósito. Se requiere un depósito reembolsable de $100 al firmar este contrato.
5. Si usted no devuelve el teléfono prestado dentro de 15 días después de cancelar, se le cobrarán $300.
6. Los saldos pendientes generan intereses del 21% anual.`);
  assert.equal(c.term.months, 24);
  assert.deepEqual(c.items.map(i => `${i.amount}|${i.kind}|${i.startsMonth}|${i.endsMonth}`), ['25|regular|null|6', '55|regular|7|null', '35|regular|null|null', '100|deposit|null|null', '300|conditional|null|null']);
  assert.equal(computeCost(c, 24).expected, 25 * 6 + 55 * 18 + 35);
  assert.equal(c.notes[0].rate, '21');
});
