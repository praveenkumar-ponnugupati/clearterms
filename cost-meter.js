// True Cost Meter: what an agreement really costs over the time you keep it.
//
// Two ways to find the amounts, one way to add them up:
//  - The AI review lists each amount with an exact quote (contract-analysis.js checks the quote is in the
//    agreement AND that the amount is written in that quote, using amountInQuote below).
//  - The quick scan finds amounts on this device with extractCosts (no AI, no network).
// computeCost then does the math in plain code. The AI never adds anything up.
// Works in the browser (window.ClearTermsCost) and in Node.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ClearTermsCost = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const PERIODS = ['once', 'day', 'week', 'month', 'quarter', 'year'];
  const KINDS = ['regular', 'conditional', 'deposit'];
  const MAX_MONTHS = 120;

  // Any script's digits (০-৯, ०-९, ٠-٩, ...) become 0-9, so amounts written in Bengali or Hindi digits match too.
  const DIGIT_ZEROS = [0x0660, 0x06F0, 0x07C0, 0x0966, 0x09E6, 0x0A66, 0x0AE6, 0x0B66, 0x0BE6, 0x0C66, 0x0CE6, 0x0D66, 0x0E50, 0x0ED0, 0x0F20, 0x1040, 0x17E0, 0x1810];
  function asciiDigits(text) {
    return String(text || '').normalize('NFKC').replace(/\p{Nd}/gu, d => {
      const c = d.codePointAt(0), zero = DIGIT_ZEROS.find(z => c >= z && c <= z + 9);
      return zero === undefined ? d : String(c - zero);
    });
  }

  // "1,214.50" -> 1214.5, "1.214,50" -> 1214.5, "1,00,000" -> 100000, "39" -> 39, "12,5" -> 12.5.
  function parseNumber(raw) {
    let s = asciiDigits(raw).replace(/[\s  ']/g, '');
    if (!/^\d[\d.,]*$/.test(s)) return null;
    const lastDot = s.lastIndexOf('.'), lastComma = s.lastIndexOf(',');
    const decimalAt = Math.max(lastDot, lastComma);
    // A separator followed by exactly 1 or 2 digits at the end is a decimal point; 3 digits is a thousands group.
    if (decimalAt > 0 && s.length - decimalAt - 1 <= 2 && s.length - decimalAt - 1 >= 1) {
      s = s.slice(0, decimalAt).replace(/[.,]/g, '') + '.' + s.slice(decimalAt + 1);
    } else s = s.replace(/[.,]/g, '');
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  // Currency marks, before or after the number. Order matters: longer marks first.
  const CURRENCY_MARKS = [
    [/^(?:US\$|USD)$/i, 'USD'], [/^(?:CA\$|C\$|CAD)$/i, 'CAD'], [/^(?:AU\$|A\$|AUD)$/i, 'AUD'], [/^(?:R\$|BRL)$/i, 'BRL'], [/^(?:NT\$|TWD|新台幣|新臺幣)$/i, 'TWD'],
    [/^(?:MX\$|MXN)$/i, 'MXN'], [/^\$$/, '$'], [/^(?:€|EUR|euros?)$/i, 'EUR'], [/^(?:£|GBP)$/i, 'GBP'],
    [/^(?:₹|Rs\.?|INR|rupees?|रुपये|रुपए|रु\.?)$/i, 'INR'], [/^(?:₽|руб\.?|рубл[а-я]*|RUB)$/i, 'RUB'], [/^(?:¥|JPY|円)$/i, 'JPY'],
    [/^(?:元|CNY|RMB|人民币)$/i, 'CNY'], [/^(?:৳|টাকা|BDT|Tk\.?)$/i, 'BDT'], [/^(?:روپے|PKR)$/i, 'PKR'], [/^(?:dollars?|d[oó]lares|dola)$/i, '$'], [/^(?:HTG|gourdes?)$/i, 'HTG']
  ];
  const MARK = String.raw`NT\$|新台幣|新臺幣|US\$|CA\$|C\$|AU\$|A\$|R\$|MX\$|\$|€|£|₹|₽|¥|৳|Rs\.?|USD|CAD|AUD|BRL|MXN|EUR|GBP|INR|RUB|JPY|CNY|RMB|BDT|PKR|HTG|Tk\.?`;
  const AFTER_MARK = String.raw`USD|CAD|AUD|EUR|GBP|INR|RUB|JPY|CNY|BDT|PKR|HTG|€|₽|円|元|dollars?|d[oó]lares|dola|euros?|rupees?|рубл[а-я]*|руб\.?|रुपये|रुपए|टका|টাকা|روپے|gourdes?|人民币`;
  const NUM = String.raw`\p{Nd}(?:[\p{Nd}]|[.,\u00a0\u202f](?=\p{Nd}))*`;
  const AMOUNT = new RegExp(String.raw`(?:(${MARK})\s?(${NUM}))|(?:(${NUM})\s?(${AFTER_MARK})(?![\p{L}]))`, 'giu');

  const currencyOf = mark => { const m = String(mark || '').trim(); const hit = CURRENCY_MARKS.find(([rx]) => rx.test(m)); return hit ? hit[1] : null; };

  // Every money amount in a text: [{ value, currency, index, end, raw }].
  function findAmounts(text) {
    const out = [];
    for (const m of String(text || '').matchAll(AMOUNT)) {
      const value = parseNumber(m[2] || m[3]);
      if (value === null || value <= 0) continue;
      out.push({ value, currency: currencyOf(m[1] || m[4]), index: m.index, end: m.index + m[0].length, raw: m[0] });
    }
    return out;
  }

  // Is this amount written in the quote? Checks the numbers written there, with or without a currency mark,
  // so a model cannot report "$49" from a quote that says "$39".
  function amountInQuote(amount, quote) {
    if (!(amount > 0)) return false;
    const nums = asciiDigits(quote).match(/\d(?:\d|[.,\u00a0\u202f'](?=\d))*/g) || [];
    return nums.some(n => { const v = parseNumber(n.replace(/[.,]$/, '')); return v !== null && Math.abs(v - amount) < 0.005; });
  }

  // ---- The quick scan: amounts found on this device, no AI ------------------------------------------
  const WORD_NUMBERS = { tres: 3, seis: 6, doce: 12, veinticuatro: 24, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, eighteen: 18, 'twenty-four': 24, 'twenty four': 24, 'thirty-six': 36, 'thirty six': 36 };
  const COUNT = String.raw`(\d{1,3}|doce|veinticuatro|seis|tres|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|eighteen|twenty[- ]four|thirty[- ]six)`;
  const toCount = v => (/^\d+$/.test(v) ? Number(v) : WORD_NUMBERS[String(v).toLowerCase()] || null);

  const PERIOD_AFTER = [
    [/^\s*(?:\(?\s*(?:plus|\+)\s*tax(?:es)?\s*\)?\s*)?(?:per|a|each|every|\/)\s*(?:calendar\s+)?(?:month|mo)\b|^\s*monthly\b|^\s*\/\s*mo\b|^\s*(?:al mes|por mes|por m[eê]s|ao m[eê]s|mensual(?:es)?|par mois|по месяцам|в месяц|ежемесячно|प्रति माह|प्रति महीने|মাসে|মাসিক|每月|每個月)/i, 'month'],
    [/^\s*(?:per|a|each|every|\/)\s*(?:year|yr|annum)\b|^\s*(?:annually|yearly)\b|^\s*(?:al año|por año|anual(?:es)?|par an|в год|प्रति वर्ष|সালে|每年)/i, 'year'],
    [/^\s*(?:per|a|each|every|\/)\s*(?:week|wk)\b|^\s*weekly\b/i, 'week'],
    [/^\s*(?:per|a|each|every|\/)\s*quarter\b|^\s*quarterly\b/i, 'quarter'],
    [/^\s*(?:per|a|each|every|\/)\s*day\b|^\s*daily\b/i, 'day']
  ];
  const PERIOD_BEFORE = [
    [/\b(?:monthly|month-to-month)\s+(?:\w+\s+){0,3}(?:fee|charge|payment|rate|dues|price|cost|rent|premium|installment|subscription|amount)s?\b[^.;$€£₹]{0,25}$|\bmonthly\s*(?:of|is|:)?\s*$|\b(?:rent|premium|installment|instalment|EMI)\s+(?:of|is|will be|:)?\s*$/i, 'month'],
    [/\b(?:annual|yearly)\s+(?:\w+\s+){0,3}(?:fee|charge|payment|rate|dues|price|cost|premium|subscription|amount)s?\b[^.;$€£₹]{0,25}$/i, 'year'],
    [/(?:மாதம்|மாதாந்திர|నెలకు|నెలవారీ|ತಿಂಗಳಿಗೆ|ಮಾಸಿಕ|പ്രതിമാസ|മാസം|માસિક|દર મહિને|ਮਹੀਨਾ|ਮਹੀਨੇ|ماہانہ|मासिक|माहवार|মাসিক|mensual(?:idad)?|mensal(?:idade)?|mensuel(?:le)?|ежемесячн[а-я]*|月费|月費|每月|每個月|chak mwa)[^.;。]{0,30}$/i, 'month'],
    [/(?:वार्षिक|বার্ষিক|anual(?:idad)?|annuel(?:le)?|годов[а-я]*|年费|年費|每年)[^.;。]{0,30}$/i, 'year'],
    [/\bweekly\s+(?:\w+\s+){0,3}(?:fee|charge|payment|rate|price|cost)s?\b[^.;$€£₹]{0,25}$/i, 'week'],
    [/\bquarterly\s+(?:\w+\s+){0,3}(?:fee|charge|payment|rate|price|cost)s?\b[^.;$€£₹]{0,25}$/i, 'quarter']
  ];
  // Words that make an amount apply only in some cases, with the plain label it gets.
  const CONDITIONAL = [
    [/досрочн|cancelaci[oó]n anticipada|terminaci[oó]n anticipada|r[eé]siliation anticip|frais de r[eé]siliation|rescis[aã]o antecipada|पहले रद्द|আগে বাতিল|提前(?:解约|解約|终止|終止)|early (?:termination|cancell?ation)|terminat\w* (?:before|early|prior)|cancel\w* (?:before|early|within|during)|(?:cancell?ation|termination) (?:fee|charge|penalty)|break fee/i, 'Early cancellation fee'],
    [/atrasad|recargo por mora|pago tard[ií]o|retard de paiement|frais de retard|atraso|просрочк|विलंब|देर से|দেরিতে|বিলম্ব|滞纳金|滯納金|逾期|late (?:fee|charge|payment)|paid late|pay late|after the due date|past due|overdue|not (?:paid|received) (?:by|on|within)/i, 'Late fee'],
    [/returned (?:payment|check|cheque)|insufficient funds|\bNSF\b|bounced|dishonou?red|declined payment/i, 'Returned payment fee'],
    [/no devuelve|no devolver|sin devolver|(?:not|fail\w* to|don't|do not) return\w*|unreturned|lost or damaged|lost,? stolen|replacement (?:fee|cost|charge)|equipment (?:fee|charge)/i, 'Fee if equipment is not returned'],
    [/reconnect|reactivat|restart|reinstat/i, 'Fee to restart service'],
    [/collection|attorney'?s? fees|legal fees/i, 'Collection costs'],
    [/штраф|неустойк|penalizaci[oó]n|p[eé]nalit[eé]|multa|जुर्माना|दंड|জরিমানা|违约金|違約金|罚款|\bpenalt|\bfine\b|violation|breach|cleaning fee|damage/i, 'Penalty'],
    [/\bif you\b|\bin case\b|\bwhere you\b|\bshould you\b|\bper (?:use|visit|transaction|occurrence|incident)\b|\beach time\b/i, 'Fee in some cases']
  ];
  const ONCE = /[uú]nico|activaci[oó]n|inscripci[oó]n|instalaci[oó]n|matr[ií]cula|one[- ]time|setup|set-up|activation|enrol(?:l)?ment|initiation|sign[- ]?up|joining|installation|registration|processing fee|admin(?:istration|istrative)? fee|start(?:ing)? fee|onboarding/i;
  const DEPOSIT = /\bdeposit\b|dep[oó]sito|security deposit|refundable|garant[ií]a|caution|залог|जमा राशि|জামানত/i;
  const NOT_A_COST = /\b(?:we|the company|company|provider|landlord|lender|bank) (?:will )?(?:pay|refund|credit|reimburse)s?\b|\bcredit of\b|\bcashback\b|\breward\b|\bdiscount of\b|\bsave\b|\bliability\b[^.]*\b(?:limited|exceed)|\bup to\b[^.]{0,20}\bcoverage\b|\bcoverage\b|\bvalue of\b|\bcredit limit\b|\bloan amount\b|\bprincipal\b|\bmaximum (?:liability|amount)/i;
  const REGULAR_LABEL = { month: 'Monthly charge', year: 'Yearly charge', week: 'Weekly charge', quarter: 'Quarterly charge', day: 'Daily charge' };

  // Split into sentences, keeping where each starts. A period inside a number (39.99) or after a short
  // abbreviation ("Rs. 500", "No. 4") does not end a sentence.
  function sentences(text) {
    const out = [], rx = /[.!?](?=\s|$)|[。！？；;]|\n/g;
    let start = 0, m;
    while ((m = rx.exec(text))) {
      const end = m.index + m[0].length;
      if (m[0] === '.' && /(?:\bRs|\bNo|\bapprox|\be\.g|\bi\.e|\bInc|\bLtd|\bCo|\bSt|\bMr|\bMrs|\bDr|\bvs)$/i.test(text.slice(Math.max(start, m.index - 7), m.index))) continue;
      if (text.slice(start, end).trim()) out.push({ text: text.slice(start, end), start });
      start = end;
    }
    if (text.slice(start).trim()) out.push({ text: text.slice(start), start });
    return out;
  }

  function timing(before, after) {
    let ends = null, starts = null, m;
    const intro = new RegExp(String.raw`(?:(?:for|during) the first|durante los primeros|los primeros) ${COUNT} (?:months?|meses)`, 'i'), promo = /(?:introductory|promotional|intro) (?:price|rate|period)[^.]{0,40}?(\d{1,2}) months?/i;
    if ((m = intro.exec(after) || promo.exec(after))) ends = toCount(m[1]);
    if ((m = new RegExp(String.raw`(?:after|from|beginning(?: in| with)?|starting(?: in| with)?) (?:the )?(?:first )?${COUNT} months?`, 'i').exec(before + after))) starts = toCount(m[1]) + 1;
    else if ((m = /(?:from|beginning(?: in| with)?|starting(?: in| with)?) month (\d{1,3})|a partir del mes (\d{1,3})/i.exec(before + after))) starts = Number(m[1] || m[2]);
    else if ((m = /\b(?:then|thereafter|after that|afterwards|after the (?:promotional|introductory|intro) (?:period|price))\b|\b(?:despu[eé]s|luego|a continuaci[oó]n)\b/i.exec(before))) starts = 'after-intro';
    // "For the first 3 months you pay $10": the phrase comes before, and nothing says this price comes later.
    if (ends === null && starts === null && (m = intro.exec(before) || promo.exec(before))) ends = toCount(m[1]);
    return { starts, ends };
  }

  function termOf(text) {
    const pats = [
      new RegExp(String.raw`(?:minimum|initial|fixed|contract|commitment|agreement|lease|membership) (?:term|period|commitment)?\s*(?:of|is|:)?\s*${COUNT}[- ]?(months?|years?)`, 'i'),
      new RegExp(String.raw`${COUNT}[- ]?(months?|years?)\s*(?:\(\d+\)\s*)?(?:minimum |initial |fixed |contract |service )?(?:term|contract|commitment|agreement|lease|membership|period)\b`, 'i'),
      new RegExp(String.raw`(?:term|lease|contract|agreement) (?:of|for|is|lasts|will last|runs for)\s*(?:a period of\s*)?${COUNT}[- ]?(months?|years?)`, 'i'),
      new RegExp(String.raw`(?:plazo|per[ií]odo|duraci[oó]n|permanencia)(?: m[ií]nim[oa]| inicial| forzos[oa])? (?:de|es de)\s*${COUNT} (meses|mes|años|año)`, 'i')
    ];
    for (const rx of pats) {
      const m = rx.exec(text);
      if (!m) continue;
      const n = toCount(m[1]);
      if (!n) continue;
      const months = /^(?:y|a)/i.test(m[2]) ? n * 12 : n;
      if (months < 1 || months > MAX_MONTHS) continue;
      const s = sentences(text).find(x => m.index >= x.start && m.index < x.start + x.text.length);
      return { months, quote: (s ? s.text : m[0]).trim().slice(0, 300) };
    }
    return null;
  }

  function extractCosts(text) {
    text = String(text || '');
    const items = [], seen = new Set(), notes = [];
    for (const s of sentences(text)) {
      const amounts = findAmounts(s.text).filter(a => a.currency);
      if (!amounts.length || NOT_A_COST.test(s.text)) continue;
      const cond = CONDITIONAL.find(([rx]) => rx.test(s.text));
      const isDeposit = DEPOSIT.test(s.text);
      const isOnce = ONCE.test(s.text);
      for (const a of amounts.slice(0, 3)) {
        const prev = amounts[amounts.indexOf(a) - 1], next = amounts[amounts.indexOf(a) + 1];
        const before = s.text.slice(Math.max(prev ? prev.end : 0, a.index - 70), a.index), after = s.text.slice(a.end, Math.min(next ? next.index : s.text.length, a.end + 60));
        const period = (PERIOD_AFTER.find(([rx]) => rx.test(after)) || PERIOD_BEFORE.find(([rx]) => rx.test(before)) || [])[1] || null;
        let item;
        if (isDeposit && !period) item = { label: 'Deposit', period: 'once', kind: 'deposit' };
        else if (cond && !(period && cond[1] === 'Fee in some cases')) item = { label: cond[1], period: 'once', kind: 'conditional' };
        else if (period) item = { label: REGULAR_LABEL[period], period, kind: 'regular' };
        else if (isOnce) item = { label: 'One-time fee', period: 'once', kind: 'regular' };
        else continue; // an amount with no clear meaning is left out rather than guessed
        const { starts, ends } = item.kind === 'regular' && item.period !== 'once' ? timing(before, after) : {};
        const key = [a.value, a.currency, item.period, item.kind, item.label].join('|');
        if (seen.has(key)) continue;
        seen.add(key);
        items.push({ ...item, amount: a.value, currency: a.currency, condition: null, startsMonth: starts ?? null, endsMonth: ends ?? null, quote: s.text.trim().slice(0, 300), quoteIndex: s.start });
      }
    }
    // "then $59 a month" after an intro price: starts once the intro price ends.
    const introEnd = items.find(i => i.endsMonth)?.endsMonth;
    for (const i of items) if (i.startsMonth === 'after-intro') i.startsMonth = introEnd ? introEnd + 1 : null;
    const apr = /(\d{1,2}(?:[.,]\d{1,3})?)\s?%\s*(?:\(?\s*)?(?:APR|annual percentage rate|interest|p\.a\.|per annum)/i.exec(text) || /(?:APR|annual percentage rate|interest rate)[^.%]{0,30}?(\d{1,2}(?:[.,]\d{1,3})?)\s?%/i.exec(text);
    const aprEs = !apr && /inter[eé]s(?:es)?[^.%]{0,30}?(\d{1,2}(?:[.,]\d{1,3})?)\s?%/i.exec(text);
    if (aprEs) notes.push({ type: 'interest', rate: aprEs[1] });
    if (apr) notes.push({ type: 'interest', rate: apr[1] });
    return { source: 'scan', items: items.slice(0, 30), term: termOf(text), notes };
  }

  // ---- The math ----------------------------------------------------------------------------------
  // How many times a charge is paid while you keep the agreement for `months` months.
  function timesPaid(period, months, startsMonth, endsMonth) {
    const from = Math.max(1, Number.isInteger(startsMonth) ? startsMonth : 1);
    const to = Math.min(months, Number.isInteger(endsMonth) ? endsMonth : months);
    const active = Math.max(0, to - from + 1);
    if (period === 'once') return from <= months ? 1 : 0;
    if (!active) return 0;
    if (period === 'month') return active;
    if (period === 'year') return Math.ceil(active / 12); // billed at the start of each year
    if (period === 'quarter') return Math.ceil(active / 3);
    if (period === 'week') return Math.round(active * 52 / 12);
    if (period === 'day') return Math.round(active * 365 / 12);
    return 0;
  }

  const round2 = n => Math.round(n * 100) / 100;

  // costs: { items, term } as returned by extractCosts or the AI review. Returns the lines and totals
  // for one currency (the most common one), and lists amounts in other currencies separately.
  // skip: indexes of items the reader chose not to count.
  function computeCost(costs, months, skip = []) {
    const items = (costs && Array.isArray(costs.items) ? costs.items : []).map((x, index) => ({ ...x, index }));
    months = Math.min(MAX_MONTHS, Math.max(1, Math.round(Number(months) || (costs && costs.term && costs.term.months) || 12)));
    const tally = {};
    for (const i of items) tally[i.currency || '?'] = (tally[i.currency || '?'] || 0) + (i.kind === 'regular' ? 3 : 1);
    const currency = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0] || null;
    const mine = items.filter(i => (i.currency || '?') === currency);
    const lines = mine.filter(i => i.kind === 'regular').map(i => {
      const count = timesPaid(i.period, months, i.startsMonth, i.endsMonth);
      return { ...i, count, subtotal: round2(i.amount * count), counted: !skip.includes(i.index) };
    });
    const extras = mine.filter(i => i.kind === 'conditional').map(i => ({ ...i, counted: !skip.includes(i.index) }));
    const deposits = mine.filter(i => i.kind === 'deposit');
    const expected = round2(lines.filter(l => l.counted).reduce((s, l) => s + l.subtotal, 0));
    const worst = round2(expected + extras.filter(e => e.counted).reduce((s, e) => s + e.amount, 0));
    const perMonth = months ? round2(expected / months) : 0;
    return {
      currency: currency === '?' ? null : currency, months, lines, extras, deposits,
      otherCurrency: items.filter(i => (i.currency || '?') !== currency),
      expected, worst, perMonth, hasRegular: lines.some(l => l.counted && l.count > 0)
    };
  }

  return { PERIODS, KINDS, MAX_MONTHS, parseNumber, findAmounts, amountInQuote, extractCosts, timesPaid, computeCost, termOf, asciiDigits };
});
