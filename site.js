(() => {
  const input = document.getElementById('question-input');
  const button = document.getElementById('find-path');
  const feedback = document.getElementById('question-feedback');
  if (!input || !button || !feedback) return;
  function findPath() {
    const question = input.value.trim();
    feedback.hidden = false;
    if (!question) {
      feedback.textContent = 'Type a question about a stock or a health plan.';
      input.focus();
      return;
    }
    const cards = Array.from(document.querySelectorAll?.('[data-group] a') || []);
    const topic = /\b(mu|micron|dram|hbm)\b/i.test(question) ? 'Micron'
      : /\b(nvidia|nvda)\b/i.test(question) ? 'Nvidia'
      : /\b(hmo)\b/i.test(question) ? 'HMO'
      : /\b(fsa|hsa)\b/i.test(question) && !/hdhp|ppo/i.test(question) ? 'FSA' : '';
    const article = topic && cards.find(a => a.textContent.includes(topic));
    if (article) {
      const destination = article.getAttribute('href');
      window.location.href = destination;
      return;
    }
    if (/\b(stocks?|investing|valuation|earnings|eps|p\/e)\b/i.test(question)) {
      window.location.href = '/tools/stock-valuation/';
      return;
    }
    if (/\bcalculators?\b/i.test(question) && !/health|hsa|ppo|insurance|hdhp/i.test(question)) {
      window.location.href = '/tools/';
      return;
    }
    if (/health|hsa|ppo|deductible|benefit|insurance|hdhp/i.test(question)) {
      // Use the query only in memory to choose a path; do not add it to the URL or store it.
      window.location.href = '/tools/health-plan-comparison/';
      return;
    }
    feedback.textContent = 'No published answer matches this question yet. Try Micron, Nvidia or a health plan.';
  }
  const topics = document.querySelector?.('.topics');
  if (topics) {
    topics.hidden = false;
    const filters = topics.querySelectorAll('button');
    for (const filter of filters) filter.addEventListener('click', () => {
      const selected = filter.dataset.filter;
      for (const item of filters) item.setAttribute('aria-pressed', String(item === filter));
      for (const card of document.querySelectorAll('[data-group]')) {
        card.hidden = selected === 'all' ? card.hasAttribute('data-featured') : card.dataset.group !== selected;
      }
    });
    const focusSearch = () => {
      if (window.location.hash === '#questions') input.focus({preventScroll:true});
    };
    window.addEventListener('pageshow', () => requestAnimationFrame(focusSearch));
    window.addEventListener('hashchange', focusSearch);
    document.querySelector('.find').addEventListener('click', () => requestAnimationFrame(focusSearch));
  }
  button.addEventListener('click', findPath);
  input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); findPath(); } });
})();


// Blog Articles: search and topic filters. Typed text stays in the page; it is never stored or sent.
(() => {
  const form = document.getElementById('article-finder');
  if (!form) return;
  const input = document.getElementById('article-search');
  const count = document.getElementById('article-count');
  const reset = document.getElementById('article-reset');
  const filters = [...form.querySelectorAll('[data-topic-filter]')];
  const cards = [...document.querySelectorAll('.article-card')];
  const wordsIn = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const cardWords = new Map(cards.map(card => [card, wordsIn(card.dataset.search)]));
  const filler = new Set('a am an and are at be can do does for how i if in is it me my of on or should the to versus vs what when which who why will with you your'.split(' '));
  let topic = 'all';

  // One- and two-letter terms such as MU must match a whole word; longer terms match the start of one.
  const matches = (words, term) => {
    const stem = term.length > 3 && !term.endsWith('ss') ? term.replace(/(ie|e)?s$/, '') : term;
    return words.some(word => term.length < 3 ? word === term : word.startsWith(stem));
  };
  function apply() {
    // Drop "don't" and "can't", and read "Oracle's" as "Oracle".
    const typed = input.value.replace(/\w+n[’']t\b/gi, ' ').replace(/[’']\w+/g, '');
    const terms = wordsIn(typed).filter(word => !filler.has(word));
    // Show the articles that match the most words, so one unusual word does not empty the list.
    const scores = cards.map(card => topic !== 'all' && card.dataset.topic !== topic ? -1
      : terms.filter(term => matches(cardWords.get(card), term)).length);
    const best = Math.max(...scores);
    const found = best > 0 || terms.length === 0;
    cards.forEach((card, index) => { card.hidden = !found || scores[index] !== best; });
    const shown = cards.filter(card => !card.hidden).length;
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.topicFilter === topic));
    const all = shown === cards.length;
    count.textContent = all ? `${shown} articles, newest first`
      : shown && best < terms.length ? `Closest matches: ${shown} of ${cards.length} articles, newest first`
      : shown ? `Showing ${shown} of ${cards.length} articles, newest first`
      : 'No articles match. Try a different word or topic.';
    reset.hidden = all && !input.value && topic === 'all';
  }
  for (const filter of filters) filter.addEventListener('click', () => { topic = filter.dataset.topicFilter; apply(); });
  input.addEventListener('input', apply);
  form.addEventListener('submit', event => {
    event.preventDefault();
    apply();
    // On a touch screen, close the keyboard so the results are visible.
    if (window.matchMedia?.('(pointer: coarse)').matches) input.blur();
  });
  reset.addEventListener('click', () => { input.value = ''; topic = 'all'; apply(); input.focus(); });
  // The browser can put the last search back in the box when a reader returns from an article.
  window.addEventListener('pageshow', apply);
  form.hidden = false;
  apply();
})();
