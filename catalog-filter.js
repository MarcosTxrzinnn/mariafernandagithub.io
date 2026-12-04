const form = document.querySelector('.procedure-filters');
const result = document.querySelector('.catalog-results');
const cards = [...document.querySelectorAll('.catalog-results + .topic-grid > article')];
const params = new URLSearchParams(location.search);
const normalize = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

if (form && result && params.size) {
  const query = form.elements.namedItem('q');
  const categories = form.elements.namedItem('categoria');
  const requested = normalize((params.get('categoria') || '').trim());
  const category = [...categories.options].find(({ value }) => normalize(value) === requested)?.value || '';
  categories.value = category;
  query.value = (params.get('q') || '').trim().slice(0, 120);
  const terms = normalize(query.value).split(/\s+/).filter(Boolean);
  const matching = cards.filter((card) => {
    const label = card.querySelector('.procedure-label')?.textContent.trim();
    const link = card.querySelector('.card-link');
    const alias = /\/toxina-botulinica\/$/.test(link.pathname) ? ' botox' : '';
    const text = normalize(card.textContent.replace(link.textContent, '') + alias);
    const match = (!category || label === category) && terms.every((term) => text.includes(term));
    card.hidden = !match;
    return match;
  });
  result.textContent = matching.length
    ? `${matching.length} ${matching.length === 1 ? 'procedimento' : 'procedimentos'}${category ? ` · ${category}` : ''}`
    : 'Nenhum procedimento encontrado para esses filtros.';
  const reset = document.createElement('a');
  reset.className = 'text-link';
  reset.href = form.action;
  reset.textContent = 'Limpar filtros';
  form.append(reset);
}
