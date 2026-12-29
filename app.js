const $ = id => document.getElementById(id);

/* ---- How long did this page really take? Measured by the visitor's own browser. ---- */
addEventListener('load', () => setTimeout(() => {
  const n = performance.getEntriesByType('navigation')[0];
  if (!n || !location.protocol.startsWith('http') || !n.responseEnd) return;
  const ms = (a, b) => Math.max(0, Math.round(b - a));
  const put = (id, value, zero, text) => {
    const p = $(id), b = document.createElement('b');
    b.textContent = value + ' ms';
    p.append(b, value ? text : zero);
    p.hidden = false;
  };
  put('t-dns', ms(n.domainLookupStart, n.domainLookupEnd), 'address pehle se yaad tha', 'address dhoondhne mein');
  put('t-con', ms(n.connectStart, n.connectEnd), 'connection pehle se juda tha', 'judne aur taala lagane mein');
  put('t-res', ms(n.requestStart, n.responseEnd), 'page browser ke paas pehle se tha', 'page maangne aur paane mein');
  $('t-all').textContent = `Shuru se page aane tak: ${ms(n.startTime, n.responseEnd)} ms.`;
}));

/* ---- Videos. To add one, put a new line at the top of videos.json. ---- */
const TOPICS = {cloud:'Cloud aur networking', linux:'Linux', docker:'Docker aur DevOps', git:'Git aur GitHub', ai:'AI', lab:'Home lab', terminal:'Terminal'};
const FIRST = 9;
let videos = [], topic = '', all = false;

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

function card(v) {
  const li = el('li'), a = el('a'), pic = el('span', 'pic'), img = el('img');
  a.href = 'https://www.youtube.com/watch?v=' + v.id;
  img.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
  img.alt = ''; img.loading = 'lazy'; img.width = 480; img.height = 360;
  img.onerror = () => img.remove();
  pic.append(img, el('span', '', v.length));
  a.append(pic, el('span', 'name', v.title));
  li.append(a);
  return li;
}

function show() {
  const words = $('q').value.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = videos.filter(v => (!topic || v.topic === topic) &&
    words.every(w => `${v.title} ${v.words || ''} ${TOPICS[v.topic] || ''}`.toLowerCase().includes(w)));
  const list = all ? hit : hit.slice(0, FIRST);
  $('grid').replaceChildren(...list.map(card));
  $('count').textContent = hit.length
    ? `${hit.length} video${hit.length > 1 ? 's' : ''}, naye sabse pehle`
    : 'Is par abhi video nahi hai. Doosra shabd likho, ya YouTube par comment karke yeh topic maango.';
  $('more').hidden = list.length === hit.length;
  $('more').textContent = `Baaki ${hit.length - list.length} videos dikhao`;
  for (const b of $('topics').children) b.setAttribute('aria-pressed', b.dataset.t === topic);
}

fetch('videos.json').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(data => {
  videos = data.sort((a, b) => b.date.localeCompare(a.date));
  for (const [key, name] of [['', 'Sab'], ...Object.entries(TOPICS)]) {
    const b = el('button', '', name);
    b.type = 'button'; b.dataset.t = key;
    b.onclick = () => { topic = key; all = false; show(); };
    $('topics').append(b);
  }
  $('q').oninput = () => { all = false; show(); };
  $('more').onclick = () => {
    all = true; show();
    $('grid').children[FIRST].firstChild.focus({preventScroll: true});
  };
  show();
  // The list pushes later sections down, so go to the linked section again.
  if (location.hash.length > 1) $(location.hash.slice(1))?.scrollIntoView({behavior: 'instant'});
}).catch(() => {
  const a = el('a', '', 'Saare videos YouTube par dekho');
  a.href = 'https://www.youtube.com/@techymishraji/videos';
  $('count').replaceChildren('Video list load nahi hui. ', a);
});
