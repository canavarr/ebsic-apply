// Hand-edited facts that are not in the report workbook. Personal names appear only in the
// thank you at the end and where an event's own title contains one.
window.IC_CONTENT = {
  season: 'Autumn 2026',
  members: 9,
  // General meetings: every Sunday between these dates. Others: meetings with EBS, student organisations and partners.
  meetings: { first: '2026-08-23', last: '2026-12-13', others: 17 },
  universities: ['TalTech', 'University of Tartu', 'Bocconi University', 'GEM Alpine Business School'],
  givingBack: ['Admissions committees', 'Introweek', 'Career days', 'Education fairs', 'Portfellilahing, our investment game'],
  sponsors: { liquid: ['Red Bull', 'Nordista', 'Saku GO Botanics'], dough: ['Rõngu Pagar', 'Badass Pizza'], dates: ['Dave & Jon'] },
  next: { name: 'spring 2027', events: 13, guests: 565 },
  // Corrections to the workbook. Guests here are used only while the workbook cell is empty.
  eventUpdates: [{ match: 'Introweek', name: 'Maapoisist pangajuhiks – vestlus Arko Kurtmanniga' }, { match: 'Valuation', guests: 27 }, { match: 'Trivia', cancelled: true }],
  // Event photos, square. An empty file shows a placeholder.
  photos: [
    { match: 'Introweek', file: 'assets/events/arko.jpg' },
    { match: 'Stock Pitch', file: 'assets/events/stock-pitch.jpg' },
    { match: 'Silicon Valley', file: 'assets/events/jo-bhakdi.jpg' },
    { match: 'CineForum', file: 'assets/events/atlas-shrugged.jpg' },
    { match: 'Creative Investor', file: 'assets/events/maarja.jpg' },
    { match: 'Eesti Pank', file: 'assets/events/eesti-pank.jpg' },
    { match: 'Open forum', file: 'assets/events/bitcoin.jpg' },
    { match: 'Lightyear', file: 'assets/events/lightyear.jpg' },
    { match: 'Valuation', file: 'assets/events/broussard.jpg' },
  ],
  // The thank you at the end: who, and what for.
  team: [
    [['Sten-Eerik', 'Patrik'], 'for managing the portfolio'],
    [['Bruno', 'Jaan', 'Ly', 'Berta', 'Bohdan'], 'for creating the amazing events'],
    [['Kaisa', 'Anna'], 'for the marketing and getting the word out there'],
  ],
  dictionary: [
    ['Bull market', 'the Red Bull fridge'], ['Hedging', 'replying “maybe” to an invite'], ['Volatility', 'the group chat on event day'],
    ['Futures', 'exam results'], ['Penny stock', 'a student bank account'],
  ],
  formats: { 'Key Note Speaker': 'Keynote', 'Investeerimise töötuba': 'Workshop', 'Filmiõhtu': 'Film night', 'Ettevõtte külastus': 'Company visit' },
  // From the LHV app. Holdings: [name, value in euros, gain in euros]; same-index funds are added together on the page.
  portfolio: {
    date: '2026-12-19', prices: { SPCX: 154.00 }, total: 46148.65, gain: 1822.32, clubShare: .2,   // gain is unrealised; the club gets its share of profit actually earned
   
    holdings: [
      ['Nasdaq 100', 5323.50, 827.12], ['S&P 500', 5304.00, 1169.05], ['Emerging markets', 4096.15, 10.85],
      ['Alphabet', 3430.84, -593.69], ['STOXX 600', 3384.00, 249.70], ['Nasdaq 100', 2995.60, 158.40],
      ['SpaceX', 2445.81, 319.80], ['Gold', 1994.81, -41.52], ['Silver', 1599.22, -152.33],
      ['NVIDIA', 1319.32, -316.04], ['Intel', 1098.65, 42.83], ['US industrials', 1053.44, 58.56], ['S&P 500', 660.59, 89.59],
    ],
  },
  tickerNames: {
    SPCX: 'SpaceX', GOOGL: 'Alphabet', XSLR: 'Silver', XGDU: 'Gold', IEMA: 'Emerging markets',
    '2B7C': 'US industrials', NVDA: 'NVIDIA', CNDX: 'Nasdaq 100', DX2X: 'STOXX 600', INTC: 'Intel',
  },
};
