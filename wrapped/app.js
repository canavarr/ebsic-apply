(() => {
const D = window.IC_DATA, C = window.IC_CONTENT, P = C.portfolio;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n = v => Math.round(v).toLocaleString('en-GB'), eur = v => '€' + n(v), usd = v => '$' + v.toFixed(2);
const signed = v => (v < 0 ? '−' : '+') + eur(Math.abs(v));
const day = (iso, month = 'long') => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month, timeZone: 'UTC' });
const word = v => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][v] ?? String(v), Word = v => word(v).replace(/^./, c => c.toUpperCase());
const sum = (a, f) => a.reduce((t, x) => t + f(x), 0), group = (a, f) => a.reduce((o, x) => ((o[f(x)] ??= []).push(x), o), {});
const ticker = s => C.tickerNames[s] ?? s, clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), ramp = (v, a, b) => clamp((v - a) / (b - a)), smooth = t => t * t * (3 - 2 * t);

// ---- facts ----
const events = D.events.map(e => { const u = C.eventUpdates.find(x => e.name.includes(x.match)) ?? {}; return { ...e, name: u.name ?? e.name, photo: C.photos.find(x => e.name.includes(x.match))?.file, cancelled: u.cancelled, tickets: u.tickets ?? e.tickets, guests: e.guests ?? u.guests ?? null }; }).filter(e => !e.cancelled);
const guests = sum(events, e => e.guests ?? 0), english = events.filter(e => e.language === 'Inglise keel').length;
const sundays = Math.round((Date.parse(C.meetings.last) - Date.parse(C.meetings.first)) / 6048e5) + 1;
const symbols = Object.entries(group(D.trades, t => t.symbol)).map(([symbol, trades]) => ({ symbol, trades })).sort((a, b) => b.trades.length - a.trades.length), fav = symbols[0];
const rocket = symbols.find(s => s.symbol === 'SPCX').trades, si = rocket.findIndex(t => t.side === 'sell'), sell = rocket[si], cost = -sum(rocket.slice(0, si), t => t.total), profit = sell.total - cost, again = rocket[si + 1];
const flipDays = Math.round((Date.parse(sell.date) - Date.parse(rocket[0].date)) / 864e5);
const flight = [[rocket[0], 'Lift-off'], [sell, 'Sold'], [again, 'Bought'], [{ date: P.date, price: P.prices.SPCX }, 'Now']].map(([t, label]) => ({ date: t.date, price: t.price, label }));
const assets = Object.values(P.holdings.reduce((o, [name, value, gain]) => { o[name] ??= { name, value: 0, gain: 0 }; o[name].value += value; o[name].gain += gain; return o; }, {}));
const cash = P.total - sum(assets, a => a.value), movers = [...assets].sort((a, b) => b.gain - a.gain), pots = [...assets, { name: 'Cash', value: cash, cash: true }].sort((a, b) => b.value - a.value);
function deal(values, total) { const raw = values.map(v => v * total / sum(values, x => x)), out = raw.map(Math.floor); raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0]).slice(0, total - sum(out, x => x)).forEach(([, i]) => out[i]++); return out; }
const runners = [...movers.slice(0, 4), movers.at(-1)];   // the bull run: four best holdings and the worst one
const cutCoins = Math.round(guests * P.clubShare), clubCut = P.gain * P.clubShare;
const potCoins = deal(pots.map(p => p.value), guests);
const posts = C.instagram.posts, total = k => posts.reduce((s, p) => s + p[k], 0), reels = posts.filter(p => p.reel), topPost = posts.reduce((a, b) => b.views > a.views ? b : a);
const postCoins = deal(posts.map(p => p.views), guests), reelShare = Math.round(100 * reels.reduce((s, p) => s + p.views, 0) / total('views'));

// ---- building blocks ----
// Only big numbers count up. Small ones would show a wrong value on the way.
const count = (v, pre = '') => v < 100 ? pre + n(v) : `<span data-count="${v}" data-pre="${pre}" aria-label="${pre}${n(v)}">${pre}${n(v)}</span>`;
const names = a => a.map(esc).join(', ').replace(/, ([^,]*)$/, ' and $1');
const lines = a => `<ul class="lines">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
const card = (t, label, num, title, body = '', extra = '') => `<div data-t="${t}"><p class="label">${label}</p>${num ? `<div class="num ${/[€$]/.test(num) ? 'long' : /[\/,]/.test(num) ? 'deep' : ''}">${num}</div>` : ''}<h2>${title}</h2>${body ? `<p class="lede">${body}</p>` : ''}${extra}</div>`;
const IN = '-.5 -.12 2 3';
const crew = k => { const { label, who, text } = C.teams[k], last = who.length - 1; return card(IN, label, count(who.length), `<span class="who">${who.map((a, i) => `<span class="nb">${i === last ? '&amp; ' : ''}${esc(a)}${i < last - 1 ? ',' : ''}</span>`).join(' ')}</span>`, esc(text)); };
const list = [   // one entry per pinned scene: text plus the illustration and coins behind it
  { id: 'open', hero: 1, accent: 'teal', len: 2.8, art: 'opening', form: 'pile', c: ['teal', 'sky', 'lavender'], turn: .2, html: `<div data-t="-1 -.9 .12 .36"><h1 class="grad"><span>Investment</span> <span>Club</span> <br>Wrapped</h1><p class="lede">And with that, the 2026 season comes to an end. <span class="nb">Many happy returns.</span></p></div>`, foot: 'Scroll down. It\'s the only dip you have to buy.' },
  { id: 'members', accent: 'teal', art: 'caps', n: C.members, form: 'plinth', y: -.75, r: 3.1, c: ['sky', 'teal', 'lavender'], zoom: 1, html: card(IN, 'Human capital', count(C.members), 'members, zero passive holdings', 'All blue chips. All heavily invested. Everyone pulled more than their weighting, and nobody charged a management fee.') },
  { id: 'sundays', accent: 'lavender', sy: .8, art: 'calendar', n: sundays, form: 'orbit', c: ['lavender', 'magenta', 'sky'], zoom: .88, html: card(IN, 'Compound interest', count(sundays), 'Sundays in a row', `The day of rest became the day of invest. Add ${esc(C.meetings.others)} more meetings with EBS, student organisations and partners, and our calendar traded at full capacity. Never bored, always board.`) },
  { id: 'crowd', fit: .9, up: .2, accent: 'teal', sy: .3, form: 'crowd', c: ['sky', 'teal', 'green'], html: card(IN, 'Public interest', count(guests), 'seats filled', 'Our interest rate kept rising all semester. Unlike the central bank, we have no plans to cut it.') },
  { id: 'events', rail: 1, dark: 1, accent: 'gold', form: 'tape', c: ['gold', 'teal', 'lavender'] },
  { id: 'social', fit: .9, accent: 'lavender', sy: .4, art: 'phone', form: 'orbit', c: ['magenta', 'lavender', 'sky'], r: 2.7, drop: .3, rx: .12, ry: -.42, html: card(IN, 'Socially responsible investing', count(total('views')), 'market views', `${posts.length} posts on Instagram, ${total('likes')} likes and ${total('shares')} shares issued. Zero comments, on the advice of our lawyers.`) },
  { id: 'reels', fit: .95, accent: 'magenta', sy: 1, form: 'bars', bars: posts.map((p, i) => ({ n: postCoins[i], color: p === topPost ? 'gold' : p.reel ? 'magenta' : 'sky' })), top: posts.indexOf(topPost), html: card(IN, 'Reel estate', count(topPost.views), 'views on our top reel', `Our Eesti Pank teaser beat the market. ${Word(reels.length)} reels, in pink and gold, earned ${reelShare}% of all views, so we remain overweight in video.`), tags: [[n(topPost.views), esc(topPost.name)], ['', day(posts[0].date, 'short')], ['', day(posts.at(-1).date, 'short')]] },
  { id: 'fx', accent: 'green', art: 'globe', form: 'orbit', c: ['green', 'teal', 'light'], r: 2.75, html: card(IN, 'Foreign exchange', `${english}/${events.length}`, 'events in English', 'All accents accepted at par value. The conversation rate was excellent.') },
  { id: 'unis', fit: .78, up: .4, accent: 'gold', sy: .75, art: 'campus', form: 'plinth', y: -1.75, r: 3.05, c: ['gold', 'light', 'sky'], html: card(IN, 'Mergers and acquaintances', count(C.universities.length), 'universities, very strong bonds', '', lines(C.universities)) },
  { id: 'stack', up: -.5, accent: 'teal', form: 'towers', groups: pots.map((p, i) => ({ n: potCoins[i], color: p.cash ? 'gold' : ['teal', 'sky', 'lavender'][i % 3] })), html: card(IN, 'Estonia\'s largest student portfolio', count(P.total, '€'), 'We\'re stacked', `We took stock, then we took more stock. ${Math.round(100 * cash / P.total)}% is still in cash, because we have commitment issues.`), tags: pots.map(p => ['', esc(p.name)]) },
  { id: 'money', accent: 'magenta', sy: .7, art: 'pig', form: 'rain', c: ['gold', 'teal', 'light'], rx: .3, ry: -.75, zoom: .98, html: card(IN, 'Bringing home the bacon', count(D.invested, '€'), 'put to work', 'It moved out of the savings account after losing interest. The piggy bank is now open to new opportunities.') },
  { id: 'profit', fit: .9, up: -.1, accent: 'teal', sy: .5, form: 'pie', slice: cutCoins, c: ['sky', 'teal', 'gold'], html: card(IN, 'No pain, all gain', count(P.gain, '+€'), 'profit on our portfolio', `${100 * P.clubShare}% of the profit goes to the club, for events and education. That's a ${eur(clubCut)} slice of the pie once we cash in. The rest stays in the oven.`), tags: [[eur(clubCut), `${100 * P.clubShare}% for the club`], [eur(P.gain - clubCut), `${100 - 100 * P.clubShare}% stays invested`]] },
  { id: 'quiz', fit: .72, up: .5, accent: 'gold', art: 'quiz', form: 'orbit', drop: .95, c: ['gold', 'sky', 'teal'], rx: .14, ry: -.22, turn: 0, html: `<div data-t="${IN}"><p class="label">Ebsic wants you to speculate</p><div class="num">${count(D.trades.length)}</div><h2>trades. Which one did we make most?</h2><p class="lede" id="verdict" aria-live="polite">Your answer is an option, not an obligation.</p><div class="options">${symbols.slice(0, 4).map(s => s.symbol).sort().map(s => `<button data-s="${esc(s)}" class="${s === fav.symbol ? 'right' : ''}"><span>${esc(ticker(s))}</span><small></small></button>`).join('')}</div></div>` },
  { id: 'rocket', up: -.5, accent: 'magenta', sy: .85, len: 3.2, form: 'line', points: flight, c: ['royal', 'sky', 'teal', 'magenta'], html: card('-.5 -.12 .25 .32', 'Our favourite trade', '', 'We took SpaceX to the moon', `${esc(sell.quantity)} shares of personal space. Seat belts optional.`) + card('.34 .41 .57 .64', 'Houston, we have a profit', `+$${n(profit)}`, `in ${flipDays} days`, `${(100 * profit / cost).toFixed(1)}% after fees. The sky was not our limit order.`) + card('.66 .73 2 3', 'Guacamole not included', '', 'Then we bought the dip', `We got back on at ${usd(again.price)}. Every rocket needs a <span class="nb">re-entry</span> point.`), tags: flight.map(f => [usd(f.price), `${f.label}, ${day(f.date, 'short')}`]) },
  { id: 'race', dark: 1, fit: .97, up: -.42, accent: 'teal', sy: .8, len: 3.4, art: 'race', form: 'lanes', racers: runners, rx: 0, ry: 0, turn: 0, c: ['royal', 'sky', 'teal'], html: card('-.5 -.12 .2 .27', 'The bull run', '', 'And they\'re off!', 'Four bulls, one bear and no financial advice. Please hold your horses. And your shares.') + card('.29 .36 .62 .69', 'Live from the trading floor', '', 'It\'s neck and Nasdaq', 'The chips are fuelled by chips, SpaceX has asked for more space, and Alphabet is stuck on plan B.') + card('.71 .78 2 3', 'Photo finish', signed(runners[0].gain), `${esc(runners[0].name)} wins by a margin`, `A profit margin. ${esc(runners.at(-1).name)} could bearly finish, so we need to have a few words.`), tags: runners.map(r => ['', `${esc(r.name)} <em class="${r.gain < 0 ? 'loss' : ''}">${signed(r.gain)}</em>`]) },
  { id: 'dictionary', accent: 'lavender', sy: .3, art: 'ebsic', pose: 'scholar', form: 'orbit', drop: 1, c: ['magenta', 'lavender', 'sky'], r: 3.1, rx: .14, ry: 0, turn: 0, html: card(IN, 'Terms and conditions', '', 'We speak fluent finance', '', `<ul class="lines terms">${C.dictionary.map(([a, b]) => `<li>${esc(a)}: <span>${esc(b)}</span></li>`).join('')}</ul>`) },
  { id: 'liquid', accent: 'gold', sy: .6, art: 'drinks', form: 'orbit', c: ['gold', 'teal', 'sky'], r: 3, rx: .3, ry: -.3, html: card(IN, 'Liquid assets', count(Object.values(C.sponsors).flat().length), 'sponsors kept us solvent', `${names(C.sponsors.liquid)} provided the liquidity. ${names(C.sponsors.dough)} brought the dough. ${names(C.sponsors.dates)} kept us up to date.`) },
  { id: 'dividends', fit: .88, up: .25, accent: 'green', art: 'gift', form: 'burst', c: ['green', 'teal', 'gold'], rx: .42, zoom: .84, html: card(IN, 'Dividends, paid in person', count(C.givingBack.length), 'ways we gave back to EBS', '', lines(C.givingBack)) },
  { id: 'next', fit: .92, accent: 'lavender', sy: .6, art: 'ebsic', pose: 'scout', form: 'orbit', drop: .95, c: ['lavender', 'teal', 'light'], r: 3.1, rx: .14, ry: -.35, turn: .2, html: card(IN, 'Now trading: futures', count(C.next.events), `events planned for ${esc(C.next.name)}`, `Ebsic has a very bullish outlook for a bulldog. Target price: ${esc(C.next.guests)} guests. Forward guidance: bring a friend.`) },
  { id: 'portfolio', fit: .9, up: .1, accent: 'teal', sy: .75, art: 'briefcase', form: 'plinth', y: -1.6, r: 2.9, c: ['sky', 'teal', 'lavender'], rx: .3, ry: -.5, html: crew('portfolio') },
  { id: 'stage', fit: .9, accent: 'gold', sy: .4, art: 'microphone', form: 'orbit', c: ['gold', 'magenta', 'sky'], r: 2.9, drop: .5, rx: .15, ry: -.3, html: crew('events') },
  { id: 'marketing', fit: .9, accent: 'magenta', sy: .8, art: 'megaphone', form: 'shout', c: ['magenta', 'sky', 'lavender'], rx: .1, ry: -.25, turn: 0, html: crew('marketing') },
];
const tones = ['teal', 'gold', 'lavender', 'green', 'magenta'];
const tagHtml = t => (t ?? []).map(([a, b]) => `<div class="tag">${a ? `<b>${a}</b>` : ''}${b}</div>`).join('');
$('#main').innerHTML = list.map(s => s.rail ? `<section class="scene rail" id="events" data-coins style="--len:${(1.3 + events.length * .32).toFixed(2)};--a:var(--gold)"><div class="stage"><div class="head"><p class="label">Initial public offerings</p><h2>We went public. ${Word(events.length)} times.</h2><p class="key">Tickets: sold / attended</p></div><div class="track">${events.map((e, i) => `<article class="ticket" style="--a:var(--${tones[i % 5]});--b:var(--${tones[(i + 3) % 5]})"><div class="main"><div class="photo">${e.photo ? `<img src="${esc(e.photo)}" alt="" decoding="async">` : '<span>Event photo</span>'}</div><h3 class="${e.name.length > 45 ? 'long' : ''}">${esc(e.name).replace(/\w+-\w+/g, '<span class="nb">$&</span>')}</h3><dl><div><dt>Date</dt><dd>${day(e.date)}</dd></div><div><dt>Tickets</dt><dd>${esc(e.tickets)}/${esc(e.guests)}</dd></div></dl></div><div class="side"><b>Wrapped 2026</b><span>${esc(C.formats[e.format] ?? e.format)}</span><span>Share ${i + 1} of ${events.length}</span></div></article>`).join('')}</div></div></section>`
  : `<section class="scene ${s.hero ? 'hero' : ''}" id="${s.id}" data-coins style="--len:${s.len ?? 2};--a:var(--${s.accent})"><div class="stage"><div class="copy">${s.html}</div>${s.foot ? `<p class="foot" data-t="-1 -.9 .08 .25">${s.foot}</p>` : ''}${tagHtml(s.tags)}</div></section>`).join('')
  + `<section class="close" id="close" data-coins><div class="bell"><h2><span class="nb">Thank you,</span> team</h2><p class="lede">The best assets of this club. We are holding you long term.</p></div>
    <div class="thanks"><button id="again">Buy back in</button></div>
    <p class="small">Portfolio values from ${day(P.date)} and Instagram views from ${day(C.instagram.date)} 2026. Not investment advice. Barely comedy.</p></section>`;
const specs = [...list.filter(s => s.id), { hero: 1, accent: 'teal', art: 'finale', form: 'pile', c: ['teal', 'sky', 'lavender'], last: 1 }];

// ---- scroll engine ----
const coinEls = $$('[data-coins]'), K = Object.fromEntries(coinEls.map((e, i) => [e.id, i])), timed = $$('[data-t]').map(el => ({ el, t: el.dataset.t.split(' ').map(Number), host: el.closest('.scene') }));
const counts = $$('[data-count]').map(el => ({ el, v: +el.dataset.count, pre: el.dataset.pre, host: el.closest('.scene') })), tagEls = coinEls.map(el => $$('.tag', el));
const track = $('.track'), tickets = $$('.ticket'), gl = $('#gl'), header = $('header');
let art, box = new Map(), vh = 1, y = scrollY, time = 0, last = 0, mix = 0, answered = false, px = 0, py = 0, tx = 0, ty = 0, wasW = 0, railMax = 0;
const stage = $('.stage'), sections = $$('main > section'), tagW = new Map(), tagOn = coinEls.map(() => false), EV = $('#events'), RO = $('#rocket'), CL = $('#close');
let spot = null, dirty = true, shownY = -1, shownMix = -1, shownRail = -1;
// vh is the stage height (100svh): unlike innerHeight it stays put when a phone's address bar slides away.
function measure() {
  vh = stage.clientHeight; wasW = innerWidth; box = new Map(sections.map(el => { const r = el.getBoundingClientRect(); return [el, { top: r.top + scrollY, h: r.height }]; }));
  if (spot) { const b = box.get(spot.el); scrollTo({ top: b.top + spot.p * Math.max(0, b.h - vh) + spot.q * vh, behavior: 'instant' }); y = scrollY; }   // same scene as before the resize
  railMax = track.scrollWidth - innerWidth; tagEls.flat().forEach(t => tagW.set(t, t.offsetWidth)); tagOn.fill(true); shownRail = -1; dirty = true;
  art?.layout(art.ready ? null : specs); if (art) art.ready = true;
}
function remember() { if (innerWidth !== wasW) return; for (const [el, b] of box) if (y < b.top + b.h || el === CL) { const go = Math.max(0, b.h - vh), d = y - b.top; spot = { el, p: go ? clamp(d / go) : 0, q: Math.max(0, d - go) / vh }; return; } }
const prog = el => { const b = box.get(el); return (y - b.top) / Math.max(1, b.h - vh); };
// The rocket: scrolling decides how far it may go, then it flies there by itself. It starts over when you scroll back above it.
let flown = 0, aim = 0;
function fly(dt) {
  const b = box.get(RO), p = prog(RO), top = y - b.top; if (!art) return; if (still) { flown = aim = flightDraw(p); return; }
  if (top < -vh * .9) { flown = aim = 0; return; } if (top > b.h) { flown = aim = 1; return; }
  aim = top < -vh * .25 ? 0 : p < .6 ? art.forms()[K.rocket].len[1] : 1; const gap = aim - flown; flown += Math.sign(gap) * Math.min(Math.abs(gap), dt * .17 * Math.min(1, .2 + Math.abs(gap) * 9));
}
// Coins start moving as one scene unpins and land as the next one pins.
function morph() { for (let k = coinEls.length - 1; k > 0; k--) { const a = box.get(coinEls[k - 1]), b = box.get(coinEls[k]), end = b.top + vh * .02, start = Math.max(a.top + a.h - vh, end - vh * 1.1); if (y >= end) return { from: k, to: k, t: 0 }; if (y >= start) return { from: k - 1, to: k, t: (y - start) / (end - start) }; } return { from: 0, to: 0, t: 0 }; }
function flightDraw(p) { const L = art.forms()[K.rocket].len; return p < .34 ? .01 + (L[1] - .01) * smooth(ramp(p, -.05, .33)) : p < .64 ? L[1] : L[1] + (1 - L[1]) * smooth(ramp(p, .64, .92)); }
function frame(stamp) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (stamp - last) / 1000), goal = scrollY; last = stamp; time += dt;
  y += (goal - y) * (still ? 1 : 1 - Math.exp(-dt * 11)); if (Math.abs(goal - y) < .3) y = goal;
  px += (tx - px) * Math.min(1, dt * 5); py += (ty - py) * Math.min(1, dt * 5); mix += ((answered ? 1 : 0) - mix) * (still ? 1 : Math.min(1, dt * 3)); if (answered && mix > .995) mix = 1;
  if (still && !dirty && y === shownY && mix === shownMix) return;   // reduced motion: draw only when something changed
  dirty = false; shownY = y; shownMix = mix; remember(); fly(dt);
  for (const { el, t: [a, b, c, d], host } of timed) { const p = prog(host), i = smooth(ramp(p, a, b)), o = smooth(ramp(p, c, d)), show = i * (1 - o); if (show === 0 && el.style.visibility === 'hidden') continue; el.style.opacity = show; el.style.visibility = show < .01 ? 'hidden' : ''; el.style.transform = still ? '' : `translateY(${(1 - i) * 70 - o * 60}px)`; }
  for (const { el, v, pre, host } of counts) { const g = still ? 1 : 1 - (1 - ramp(prog(host), -.4, .12)) ** 3, s = pre + n(v * g); if (el.textContent !== s) el.textContent = s; }
  const rp = clamp((prog(EV) - .04) / .9); if (rp !== shownRail) { shownRail = rp; track.style.transform = `translateX(${-rp * railMax}px)`;
  if (!still) tickets.forEach((c, i) => { const r = (i + .5) * railMax / tickets.length - rp * railMax; c.style.transform = `rotate(${clamp(r / 900, -.5, 1) * 5}deg) translateY(${Math.abs(clamp(r / 900, -1, 1)) * 18}px)`; }); }
  const cb = box.get(CL); header.classList.toggle('away', y > cb.top + vh * .05);
  if (!art) return;
  const m = morph(), ps = coinEls.map(prog), R = K.rocket, gone = Math.max(0, (y - cb.top) / vh * 10);
  ps[ps.length - 1] = 0;
  gl.style.transform = gone ? `translateY(${-Math.min(gone / 10, 1.2) * vh}px)` : '';
  art.render({ ...m, ps, mix: smooth(mix), time, px, py, draw: Math.max(.01, flown), fly: m.to === R ? (m.from === R ? 1 : ramp(m.t, .7, 1)) : m.from === R ? 1 - ramp(m.t, 0, .3) : 0 });
  coinEls.forEach((el, k) => {
    if (!tagEls[k].length) return; const near = k === m.from && k === m.to ? 1 : k === m.to ? ramp(m.t, .86, 1) : k === m.from ? 1 - ramp(m.t, 0, .12) : 0; if (!near) { if (tagOn[k]) tagEls[k].forEach(t => { t.style.opacity = 0; }); tagOn[k] = false; return; } tagOn[k] = true; const f = art.forms()[k], b = box.get(el), off = Math.max(0, y - (b.top + b.h - vh)) - Math.max(0, b.top - y);
    tagEls[k].forEach((tag, i) => { let show = near, [X, Y] = art.project(f.track ? f.track(i, ps[k]) : f.tags[i]), up = 1;
      if (f.track) { const w = tagW.get(tag) / 2 + 8; X = clamp(X, w, innerWidth - w); tag.lastElementChild.style.opacity = ramp(ps[k], .6, .72); }
      if (k === R) { show *= ramp(Math.max(.01, flown), f.len[i] - .04, f.len[i] - .005); const w = tagW.get(tag) / 2 + 10; X = clamp(X, w, innerWidth - w); up = i === 1; Y += up ? -vh * .012 : vh * (i === 3 ? .072 : .032); if (up) { X = Math.max(w, X - w - vh * .045); Y -= vh * .012; } if (i === 3) X = Math.min(X + w * .7, innerWidth - w); }
      tag.style.opacity = show; tag.style.transform = `translate(${X}px, ${Y + off}px) translate(-50%, ${up ? -100 : 0}%)`; });
  });
}

// ---- quiz ----
$('.options').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const right = b.dataset.s === fav.symbol; b.classList.add('picked');
  $$('.options button').forEach(x => { x.disabled = true; const k = symbols.find(s => s.symbol === x.dataset.s).trades.length; $('small', x).textContent = k; x.setAttribute('aria-label', `${ticker(x.dataset.s)}: ${k} trades`); });
  $('#verdict').textContent = right ? `${ticker(fav.symbol)}, ${fav.trades.length} trades. Suspiciously good. Who told you?` : `It was ${ticker(fav.symbol)}, with ${fav.trades.length} trades. Past guesses are no guarantee of future results.`; answered = true;
});

$('#again').onclick = () => scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
if (matchMedia('(hover: hover)').matches && !still) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; });
addEventListener('resize', () => { if (innerWidth !== wasW || stage.clientHeight !== vh) measure(); });
gl.addEventListener('webglcontextrestored', () => { dirty = true; });

// A missing or slow font must not stop the page, and without 3D the story still has to scroll.
const fonts = Promise.allSettled(['500 100px "Zin Display"', '500 20px Montserrat', '700 20px Montserrat'].map(f => document.fonts.load(f)));
Promise.allSettled([Promise.race([fonts, new Promise(r => setTimeout(r, 5000))]), window.Ebsic.load()]).then(() => {
  try { art = window.Art(gl, guests, still); if (art) measure(); } catch (err) { console.warn('3D is unavailable:', err); art = null; gl.hidden = true; }
  if (art) document.documentElement.style.setProperty('--grain', `url(${art.grain()})`);
  if (!art) measure(); fonts.then(() => measure()); requestAnimationFrame(t => { last = t; frame(t); });
  window.IC = { ready: true, settled: () => y === scrollY && (!answered || mix === 1), flown: () => flown, landed: () => flown === aim };
});
})();
