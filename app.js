const regionsEl = document.getElementById('regions');
const cardsEl = document.getElementById('cards');
const emptyEl = document.getElementById('empty');
let places = [];
let current = '';
let indoorOnly = false;

fetch('data/places.json')
  .then(res => {
    if (!res.ok) throw new Error(res.status);
    return res.json();
  })
  .then(data => {
    places = data.places;
    data.regions.forEach(region => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = region;
      btn.dataset.region = region;
      btn.addEventListener('click', () => show(region));
      regionsEl.append(btn);
    });
    const indoorBtn = document.createElement('button');
    indoorBtn.type = 'button';
    indoorBtn.textContent = '실내만';
    indoorBtn.setAttribute('aria-pressed', 'false');
    indoorBtn.addEventListener('click', () => {
      indoorOnly = !indoorOnly;
      indoorBtn.setAttribute('aria-pressed', indoorOnly);
      show(current);
    });
    regionsEl.append(indoorBtn);
    show(data.regions[0]);
  })
  .catch(() => {
    emptyEl.textContent = '장소 목록을 불러오지 못했어요.';
    emptyEl.hidden = false;
  });

function show(region) {
  current = region;
  regionsEl.querySelectorAll('button[data-region]').forEach(b => b.setAttribute('aria-pressed', b.dataset.region === region));
  const list = places.filter(p => p.region === region && (!indoorOnly || p.indoor === true));
  emptyEl.textContent = indoorOnly ? '이 지역에는 실내 장소가 아직 없어요.' : '아직 등록된 장소가 없어요.';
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
