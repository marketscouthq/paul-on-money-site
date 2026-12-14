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

