const regionsEl = document.getElementById('regions');
const cardsEl = document.getElementById('cards');
const emptyEl = document.getElementById('empty');

fetch('data/places.json')
  .then(res => {
    if (!res.ok) throw new Error(res.status);
    return res.json();
  })
  .then(({ regions, places }) => {
    regions.forEach(region => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = region;
      btn.addEventListener('click', () => show(region, places));
      regionsEl.append(btn);
    });
    show(regions[0], places);
  })
  .catch(() => {
    emptyEl.textContent = '장소 목록을 불러오지 못했어요.';
    emptyEl.hidden = false;
  });

function show(region, places) {
  regionsEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.textContent === region));
  const list = places.filter(p => p.region === region);
  emptyEl.hidden = list.length > 0;
  cardsEl.replaceChildren(...list.map(card));
}

function card(p) {
  const el = document.createElement('article');
  el.className = 'card';
  const img = document.createElement('img');
  img.src = p.image;
  img.alt = `${p.name} 사진`;
  img.loading = 'lazy';
  img.addEventListener('error', () => img.remove()); // a broken photo should not leave an empty box
  const kind = document.createElement('span');
  kind.className = 'kind';
  kind.textContent = p.kind;
  const name = document.createElement('h2');
  name.textContent = p.name;
  const desc = document.createElement('p');
  desc.textContent = p.desc;
  const link = document.createElement('a');
  link.href = p.source;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = '자세히 보기';
  el.append(img, kind, name, desc, link);
  return el;
}
