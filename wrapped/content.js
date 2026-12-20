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
  // Corrections to the workbook. Guests here are used only while the workbook cell is empty; tickets here always win.
  eventUpdates: [{ match: 'Introweek', name: 'Maapoisist pangajuhiks – vestlus Arko Kurtmanniga' }, { match: 'Valuation', tickets: 50, guests: 27 }, { match: 'Trivia', cancelled: true }],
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
  // Club posts on Instagram, read from the insights screenshots in "Sügis 2026/instagram". Reels are marked.
  instagram: {
    date: '2026-12-20',
    posts: [
      { date: '2026-09-05', views: 2467, likes: 35, shares: 5 },
      { date: '2026-09-08', views: 2515, likes: 37, shares: 7 },
      { date: '2026-09-13', views: 2819, likes: 36, shares: 9 },
      { date: '2026-09-20', views: 3194, likes: 38, shares: 5, reel: 1 },
      { date: '2026-09-22', views: 2908, likes: 24, shares: 1, reel: 1 },
      { date: '2026-09-30', views: 2522, likes: 33, shares: 7, reel: 1 },
      { date: '2026-10-23', views: 1570, likes: 19, shares: 2 },
      { date: '2026-10-27', views: 3805, likes: 86, shares: 10, reel: 1 },
      { date: '2026-10-30', views: 2405, likes: 30, shares: 10 },
      { date: '2026-11-02', views: 1431, likes: 11, shares: 3 },
      { date: '2026-11-02', views: 4519, likes: 50, shares: 4, reel: 1, name: 'Eesti Pank reel' },
      { date: '2026-11-09', views: 1340, likes: 23, shares: 0, reel: 1 },
      { date: '2026-11-16', views: 2511, likes: 44, shares: 7 },
      { date: '2026-12-07', views: 2592, likes: 28, shares: 8 },
      { date: '2026-12-15', views: 2516, likes: 38, shares: 6, reel: 1 },
    ],
  },
  // The thank you at the end: one page per team.
  teams: {
    portfolio: { label: 'Asset management', who: ['Sten-Eerik', 'Patrik'], text: 'Thank you for managing the portfolio. You put the fun in fund and the bull in bulldog. We would never short you.' },
    events: { label: 'Event-driven strategy', who: ['Bruno', 'Jaan', 'Ly', 'Berta', 'Bohdan'], text: 'Thank you for creating the amazing events. You raised the interest rate in every room, and we would buy anything you issue tickets for.' },
    marketing: { label: 'Mark-to-marketing', who: ['Kaisa', 'Anna'], text: 'Thank you for getting the word out there. You gave us more exposure than any index fund, and every post paid dividends.' },
  },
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
