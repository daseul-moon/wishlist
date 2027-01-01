'use strict';
const API = 'https://bfwqsigyqruvtrosrtjz.supabase.co/functions/v1/app';
const PHOTO = API.replace(/app$/, 'photo'), NOTE = API.replace(/app$/, 'insight'), PUSH = API.replace(/app$/, 'push');
const SUBS = {
  '기초': ['클렌징', '토너·패드', '앰플', '크림', '로션', '선케어', '마스크팩'],
  '색조': ['베이스', '컨실러', '파우더', '블러셔', '컨투어', '아이메이크업', '브로우', '립'],
  '바디': ['샴푸', '트리트먼트', '바디로션', '바디오일', '바디워시', '핸드크림'],
  '향수': []
};
// 사진을 넣기 전까지 보여줄 분류별 그림
const ART = {
  drop: ['M34 40h32v40a7 7 0 0 1-7 7H41a7 7 0 0 1-7-7z', 'M42 26h16v13H42zM45 10h10v16H45z', 'M40 56h20v18H40z'],
  jar: ['M20 46h60v28a9 9 0 0 1-9 9H29a9 9 0 0 1-9-9z', 'M17 27h66v18H17z', 'M36 57h28v13H36z'],
  tube: ['M30 12h40l-5 60H35z', 'M37 73h26v15H37z', 'M40 28h20v24H40z'],
  mask: ['M24 12h52v76H24z', 'M50 28c12 0 17 8 17 20s-7 24-17 24-17-12-17-24 5-20 17-20z', 'M39 45h8v4h-8zM53 45h8v4h-8zM45 60h10v4H45z'],
  compact: ['M22 20h56a7 7 0 0 1 7 7v46a7 7 0 0 1-7 7H22a7 7 0 0 1-7-7V27a7 7 0 0 1 7-7z', 'M50 28a22 22 0 1 0 .01 0z', 'M43 74h14v6H43z'],
  cushion: ['M50 14a36 36 0 1 0 .01 0z', 'M50 21a29 29 0 1 0 .01 0z', 'M50 29a21 21 0 1 0 .01 0z'],
  gloss: ['M41 42h18v43a4 4 0 0 1-4 4H45a4 4 0 0 1-4-4z', 'M42 10h16v29H42z', 'M45 47h3v34h-3z'],
  pencil: ['M44 24h12v52H44z', 'M44 76h12l-6 14zM44 10h12v14H44z', 'M44 40h12v5H44z'],
  pump: ['M31 38h38v44a6 6 0 0 1-6 6H37a6 6 0 0 1-6-6z', 'M44 25h12v13H44zM30 14h28v10H30z', 'M38 52h24v22H38z'],
  perfume: ['M26 40h48v42a5 5 0 0 1-5 5H31a5 5 0 0 1-5-5z', 'M40 14h20v18H40z', 'M44 32h12v8H44zM36 54h28v18H36z']
};
const ART_OF = { '클렌징': 'tube', '토너·패드': 'jar', '앰플': 'drop', '크림': 'jar', '로션': 'pump', '선케어': 'tube', '마스크팩': 'mask', '베이스': 'cushion', '컨실러': 'gloss', '파우더': 'compact', '블러셔': 'compact', '컨투어': 'compact', '아이메이크업': 'compact', '브로우': 'pencil', '립': 'gloss', '샴푸': 'pump', '트리트먼트': 'pump', '바디로션': 'pump', '바디오일': 'drop', '바디워시': 'pump', '핸드크림': 'tube', '향수': 'perfume' };
const TONE = [['#D5DAE0', '#1D1F24', '#F6F2EC', '#E3BFA4'], ['#EBCFC4', '#22201F', '#E9C7AE', '#8C6B58'], ['#E7D2A6', '#7A3B2E', '#EBCDB2', '#D9A94F'], ['#F4C6BD', '#DE8A78', '#FFFFFF', '#F3B9AD'], ['#DCD3E8', '#D99A86', '#23232A', '#F0C2B4'], ['#C9DDC9', '#A83B4A', '#E8E4DD', '#D27883'], ['#E3BFC4', '#8F3141', '#23232A', '#C16A78'], ['#BCC9E0', '#FBF8F2', '#EFEAE0', '#8EA7D3']];

// ---- 작은 도구 ----
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const mem = { get k() { try { return localStorage.getItem('key') || ''; } catch { return this.v || ''; } }, set k(v) { this.v = v; try { v ? localStorage.setItem('key', v) : localStorage.removeItem('key'); } catch { /* 이 기기에 남기지 못해도 계속합니다 */ } } };
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const toneOf = p => TONE[hash(p.id) % TONE.length];
const kind = p => p.subcategory || p.category || '';
const full = p => [p.name, p.shade && !p.name.includes(p.shade) ? p.shade : ''].filter(Boolean).join(' ');
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()]; };
const svg = (d, n = 24, w = 2) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" aria-hidden="true">${d}</svg>`;
const GO = svg('<path d="M9 4l8 8-8 8"/>', 18, 2.2), BACK = svg('<path d="M15 4l-8 8 8 8"/>'), SHUT = svg('<path d="M5 5l14 14M19 5L5 19"/>');
const LENS = '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>';
const dead = new Set(); // 더는 열리지 않는 사진은 그림으로 바꿉니다
document.addEventListener('error', e => { const u = e.target.tagName === 'IMG' && e.target.getAttribute('src'); if (u && !dead.has(u)) { dead.add(u); redraw(); } }, true);
function art(p) {
  const t = toneOf(p);
  const mine = (p.photo_url || '').includes('/public/photos/'); // 직접 넣은 사진은 꽉 채우고, 판매 페이지 사진은 통째로 보입니다
  const a = ART[ART_OF[kind(p)]] || ART.pump;
  const draw = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${a[0]}" fill="${t[1]}"/><path d="${a[1]}" fill="${t[2]}"/><path d="${a[2]}" fill="${t[3]}"/></svg>`;
  if (/^https:\/\//.test(p.photo_url || '') && !dead.has(p.photo_url)) return `<span class="art${mine ? '' : ' shop'}"><img src="${esc(p.photo_url)}" alt="" referrerpolicy="no-referrer" loading="lazy"></span>`;
  return `<span class="art" style="background:${t[0]}">${draw}</span>`;
}
// 유튜브 주소만 받고, 이어보기 시간(t=)은 떼어 영상 전체를 읽게 합니다
function youtube(v) {
  let u; try { u = new URL(/https?:\/\/\S+/.exec(v)?.[0]); } catch { return null; }
  const h = u.hostname.replace(/^(www|m|music)\./, '');
  const id = h === 'youtu.be' ? u.pathname.slice(1).split('/')[0] : h === 'youtube.com' ? u.searchParams.get('v') || /^\/(?:shorts|live|embed)\/([^/]+)/.exec(u.pathname)?.[1] : '';
  return /^[\w-]{11}$/.test(id || '') ? 'https://youtu.be/' + id : null;
}
const weblink = v => { const m = /https?:\/\/\S+/.exec(v)?.[0]; try { return m && new URL(m).hostname.includes('.') ? m : null; } catch { return null; } };
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }

// ---- 자료 ----
let D = null;
const ui = { menu: 'Home', tab: 0, chip: '전체', sub: '전체', q: '', undo: null, link: '', only: '', tags: [], tagq: '', panel: '', held: false };
const item = id => D.items.find(p => p.id === id), save = id => D.saves.find(s => s.id === id);
const picked = () => D.items.filter(p => p.picked);
const shelf = () => picked().filter(p => p.state !== '패스');
const unsure = () => shelf().filter(p => p.needs_review);
const found = s => D.items.filter(p => p.save_id === s.id).sort((a, b) => a.at_sec - b.at_sec);
// 적은 말만 담는 영상: 후보가 여럿인 것(ask)과 못 찾은 것(miss)
const asking = s => (!s?.chosen_at && s?.asked?.ask) || [], missing = s => (!s?.chosen_at && s?.asked?.miss) || [];
const quote = L => L.map(w => `‘${w}’`).join(', ');
const shown = l => { const s = save(l.id), ids = l.all ? [] : asking(s).flatMap(a => a.ids), L = s ? found(s) : [], some = L.filter(p => ids.includes(p.id)); return some.length ? some : L; };
const onlyMiss = s => missing(s).length > 0 && !asking(s).length;
const tube = s => !s.source || s.source === 'youtube';
const notes = () => D.insights || [], note = id => notes().find(n => n.id === id), live = () => notes().filter(n => !n.passed);
const whence = n => { const s = save(n.save_id); return [s?.author, /instagram/.test(s?.source) ? (/\/reel\//.test(s.url) ? '인스타 릴스' : '인스타') : s?.source === s?.author ? '' : s?.source].filter(Boolean).join(', '); };
// 인스타와 X가 내주는 공식 임베드 주소
function embedOf(s) {
  const ig = /^https:\/\/www\.instagram\.com\/(p|reel)\/([\w-]+)\/$/.exec(s?.url || ''), x = /^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/\w+\/status\/(\d+)/.exec(s?.url || '');
  return ig ? `https://www.instagram.com/${ig[1]}/${ig[2]}/embed/` : x ? `https://platform.twitter.com/embed/Tweet.html?id=${x[1]}&lang=ko&dnt=true` : '';
}
const thumb = n => n.slides?.[0]?.photo || n.image || '';
function slide(x, i, n) { // 캡처에서 게시물 사진 부분만 보이게 잘라 보여줍니다
  let [t, l, b, r] = x.box; const tall = x.h / x.w;
  if (tall < 1.5) [t, l, b, r] = [0, 0, 1000, 1000]; // 이미 게시물만 있는 사진은 그대로 둡니다
  else { // 휴대폰 화면 캡처: 가로는 다 쓰고, 세로는 게시물 비율(정사각형~4:5)보다 짧게 자르지 않습니다
    l = 0; r = 1000; if (b - t < 1000 / tall) { t = Math.max(0, t - 15); b = Math.min(1000, t + 1250 / tall); }
  }
  const w = (r - l) / 1000, h = (b - t) / 1000;
  return `<figure><div class="shot" style="aspect-ratio:${(w * x.w).toFixed(1)}/${(h * x.h).toFixed(1)}"><img src="${esc(x.photo)}" alt="" style="width:${100 / w}%;height:${100 / h}%;left:${-l / 10 / w}%;top:${-t / 10 / h}%"></div><figcaption><small>${i + 1}번째 사진 <i>/ ${n}</i></small>${x.title ? `<b>${esc(x.title)}</b>` : ''}${x.text ? `<p>${linked(x.text)}</p>` : ''}</figcaption></figure>`;
}
const linked = s => esc(s).replace(/(?<![\w.@-])((?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[\w\-./]*)?)(?![\w@])/gi, '<a href="https://$1" target="_blank" rel="noopener">$1</a>');
// 한눈에 정리: '찾는 말: 답' 한 줄. **키워드**는 파란색으로, '이름(주소)'는 누르면 열리는 이름으로
// 마지막 한 글자만 아랫줄에 남지 않게 앞말과 묶습니다
const tie = t => t.replace(/ (?=\S$)/, '\u00a0');
const bare = t => String(t ?? '').replace(/\*\*/g, '');
function answer(t) {
  return t.split(/(\*\*[^*]+\*\*(?:\((?:[a-z0-9-]+\.)+[a-z]{2,}[^\s()]*\))?)/i).map(x => {
    const m = /^\*\*([^*]+)\*\*(?:\((.+)\))?$/.exec(x);
    return !m ? linked(bare(x)) : m[2] ? `<a class="key" href="https://${esc(m[2])}" target="_blank" rel="noopener">${esc(m[1])}</a>` : `<b class="key">${esc(m[1])}</b>`;
  }).join('');
}
function point(t) {
  const i = t.indexOf(': ');
  return i > 0 && i < 60 ? `<dt>${linked(tie(bare(t.slice(0, i))))}</dt><dd>${answer(tie(t.slice(i + 2)))}</dd>` : `<dd class="all">${answer(t)}</dd>`;
}
const tagsOf = n => n.tags || [], CUT = svg('<path d="M6 6l12 12M18 6L6 18"/>', 14, 2.4);
function tagHits() { const q = ui.tagq.replace(/[#\s]/g, '').toLowerCase(); return q ? [...new Set(notes().flatMap(tagsOf))].filter(t => t.toLowerCase().includes(q) && !ui.tags.includes(t)).sort((a, b) => a.length - b.length).slice(0, 8) : []; }
const suggest = () => tagHits().map(t => `<button type="button" data-do="tagq" data-v="${esc(t)}">#${esc(t)}</button>`).join('');
const toPick = () => D.saves.filter(s => s.status === 'done' && !s.chosen_at && found(s).length && !onlyMiss(s));
async function call(body, to = API) {
  let r;
  try { r = await fetch(to, { method: 'POST', headers: { 'content-type': 'application/json', 'x-save-key': /^[\x20-\x7e]*$/.test(mem.k) ? mem.k : '' }, body: JSON.stringify(body), keepalive: body.do !== 'photo' && body.do !== 'list' }); }
  catch { throw new Error('인터넷 연결을 확인해 주세요.'); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) { const e = new Error(j.error || '암호가 맞지 않아요.'); e.key = true; throw e; }
  if (!r.ok) throw new Error(j.error || '잠시 뒤 다시 해주세요.');
  return j;
}
let busy = 0, seq = 0, stale = false;
const keepCopy = () => { try { localStorage.setItem('copy', JSON.stringify(D)); } catch { /* 다음에 열 때 조금 늦을 뿐입니다 */ } };
async function load() {
  if (busy) { stale = true; return; }
  const n = ++seq, fresh = await call({ do: 'list' });
  if (busy || n !== seq) { stale = true; if (!busy) settle(); return; } // 읽는 사이에 고친 것이 있으면 옛 자료로 덮지 않습니다
  const changed = JSON.stringify(fresh) !== JSON.stringify(D);
  D = fresh; stale = false; keepCopy();
  if (changed) redraw();
}
function settle() { if (stale && !busy && D) { stale = false; load().catch(() => {}); } }
// 저장은 뒤에서 합니다. 같은 영상의 제품은 누른 순서대로 보냅니다.
const lanes = {};
async function write(lane, body) {
  busy++; seq++; keepCopy();
  const job = (lanes[lane] || Promise.resolve()).catch(() => {}).then(() => call(body));
  lanes[lane] = job;
  try { return await job; } finally { busy--; if (lanes[lane] === job) delete lanes[lane]; if (D) keepCopy(); settle(); }
}
async function changeNote(id, set) {
  const n = note(id), old = {};
  for (const k in set) old[k] = n[k];
  Object.assign(n, set); redraw(); if (top().k === 'Insight') draw(top());
  try { await write(n.save_id, { do: 'insight', id, set }); }
  catch (e) { if (D && note(id)) Object.assign(note(id), old); redraw(); keepCopy(); fail(e); }
}
async function change(id, set) { // 화면을 먼저 바꾸고, 저장에 실패하면 되돌립니다
  const p = item(id), old = {};
  for (const k in set) old[k] = p[k];
  Object.assign(p, set); redraw();
  try { await write(p.save_id, { do: 'edit', id, set }); return true; }
  catch (e) { if (D && item(id)) Object.assign(item(id), old); redraw(); keepCopy(); fail(e); return false; }
}
function fail(e) { if (e.key) { mem.k = ''; login(e.message); } else toast(e.message); }

async function findPhotos(id) { // 담은 제품의 사진을 찾습니다. 클로드가 찾는 동안에는 몇 번 더 새로 읽습니다
  try {
    const j = await call({ save: id }, PHOTO);
    if (j.found) await load();
    if (j.searching) for (const s of [45, 45, 60, 90]) { await new Promise(r => setTimeout(r, s * 1000)); if (!D) return; await load().catch(() => {}); }
  } catch { /* 사진은 나중에 직접 넣을 수 있습니다 */ }
}

// ---- 화면 ----
// 위시리스트와 인사이트는 아래 메뉴가 서로 다릅니다
const WISH = [['Home', '전체', '<path d="M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z"/>'], ['Search', '찾기', LENS], ['Taste', '내 취향', '<circle cx="9" cy="9" r="5.5"/><circle cx="15" cy="15" r="5.5"/>']];
const IDEA = [['NHome', '홈', '<path d="M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z"/>'], ['Find', '모아보기', '<path d="M4 4h7.5l8.5 8.5-7.5 7.5L4 11.5zM8.2 8.2v.1"/>'], ['Todo', '해볼 것', '<path d="M4 7l2 2 3.5-4M4 16l2 2 3.5-4M13 7.5h7M13 16.5h7"/>']];
const idea = k => IDEA.some(m => m[0] === k);
const nav = k => `<nav class="nav" aria-label="메뉴">${(idea(k) ? IDEA : WISH).map(([m, l, d]) => `<button data-do="menu" data-v="${m}"${m === k ? ' aria-current="page"' : ''}>${svg(d, 24, 1.8)}${l}</button>`).join('')}</nav>`;
const bar = k => `<div class="bar"><button data-do="panel" data-v="switch" aria-haspopup="dialog">${idea(k) ? '인사이트' : '위시리스트'}${svg('<path d="M5 9l7 7 7-7"/>', 18, 2.6)}</button>${idea(k) ? `<button class="bell" data-do="alarm" aria-label="알림 시간">${svg('<path d="M6 10a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 16 6 10M10 21h4"/>', 23)}</button>` : ''}</div>`;
const adder = only => `<form class="add${ui.link ? ' on' : ''}"><input class="field" data-link aria-label="유튜브나 인스타 링크" placeholder="유튜브·인스타 링크 붙여 넣기" autocomplete="off" value="${esc(ui.link)}"><button class="main">넣기</button>${only ? `<input class="field only" data-only aria-label="이것만 담기" placeholder="영상에서 이것만 담기: 선크림, 히야 토너" maxlength="200" autocomplete="off" value="${esc(ui.only)}">` : ''}</form>`;
// ---- 오늘 다시 볼 글 ----
const WHY = { old: '가장 오래 안 본 글', todo: '해볼 것이 남은 글', new: '최근에 담은 글', more: '다시 볼 글' };
const picks = () => (D.today?.picks || live().slice(0, 3).map(n => ({ id: n.id, why: 'more' }))).map(p => ({ ...p, n: note(p.id) })).filter(p => p.n && !p.n.passed);
const seenToday = id => (D.today?.seen || []).includes(id);
function see(id) {
  const n = note(id); if (!n) return;
  n.seen_at = new Date().toISOString();
  if (D.today?.picks.some(p => p.id === id) && !seenToday(id)) D.today.seen.push(id);
  write(n.save_id, { do: 'seen', id }).then(j => { if (D && j?.today) { D.today = j.today; keepCopy(); } }).catch(() => {}); // 다음에 열 때 다시 적힙니다
}
function face(n) { // 카드 사진: 캡처에서 글자 없이 사진만 있는 부분을 먼저 고릅니다
  const x = (n.slides || []).find((x, i) => i && x.h / x.w < 1.5 && (x.box[2] - x.box[0]) < 700), C = 358 / 214;
  if (!x || dead.has(x.photo)) return thumb(n) && !dead.has(thumb(n)) ? `<img class="whole" src="${esc(thumb(n))}" alt="" referrerpolicy="no-referrer">` : '';
  const [t, l, b, r] = x.box; let w = (r - l) / 1000 * x.w, h = (b - t) / 1000 * x.h, X = l / 1000 * x.w, Y = t / 1000 * x.h;
  if (w / h < C) { const v = Math.min(w / C, h * .72); X += (w - v * C) / 2; w = v * C; h = v; } // 가운데 재생 표시가 잘려 보이지 않게 위쪽을 씁니다
  else { const v = h * C; X += (w - v) / 2; w = v; }
  return `<img src="${esc(x.photo)}" alt="" style="width:${x.w / w * 100}%;height:${x.h / h * 100}%;left:${-X / w * 100}%;top:${-Y / h * 100}%">`;
}
function gist(n) { // 카드에 보여줄 정리 한 줄은 날마다 바뀝니다
  const P = n.points || [], t = P.length ? P[hash(today().join('-') + n.id) % P.length] : '', i = t.indexOf(': ');
  return (i > 0 && i < 60 ? t.slice(0, i) + ' ' + t.slice(i + 2) : t).split(/(\*\*[^*]+\*\*(?:\([^\s()]+\))?)/).map(x => { const m = /^\*\*([^*]+)\*\*/.exec(x); return m ? `<em>${esc(m[1])}</em>` : esc(bare(x)); }).join('');
}
const tip = n => `<button class="tip" data-do="open" data-k="Insight" data-id="${n.id}"><div><b>${esc(n.line)}</b><span>${esc([whence(n), n.passed ? '패스' : ''].filter(Boolean).join(', '))}</span>${tagsOf(n).length ? `<small>${tagsOf(n).map(t => ui.tags.includes(t) ? `<i>#${esc(t)}</i>` : '#' + esc(t)).join(' ')}</small>` : ''}</div>${thumb(n) && !dead.has(thumb(n)) ? `<img src="${esc(thumb(n))}" alt="" referrerpolicy="no-referrer" loading="lazy">` : ''}</button>`;
function gather() { // 태그와 글 내용을 함께 찾습니다
  const q = ui.tagq.replace(/#/g, '').trim().toLowerCase(), on = !!(q || ui.tags.length);
  const L = (on ? notes() : live()).filter(n => ui.tags.every(t => tagsOf(n).includes(t)) && (!q || q.split(/\s+/).every(w => [n.line, n.short, ...tagsOf(n), ...(n.points || []).map(bare), ...(n.plans || []).map(p => p.text), n.source_text, n.shot_text, whence(n), save(n.save_id)?.title].filter(Boolean).join(' ').toLowerCase().includes(w))));
  return `<p class="count">${on ? '찾은 글' : '전체'} ${L.length}개</p>${L.map(tip).join('') || `<p class="none-msg" style="margin-top:40px">${notes().length ? '맞는 글이 없어요.<br>다른 말로 찾아보세요.' : '아직 담은 글이 없어요.<br>게시물을 보다가 공유 버튼으로 넣어보세요.'}</p>`}`;
}
const chip = (act, l, on, none) => `<button class="chip${none ? ' none' : ''}" data-do="${act}" data-v="${esc(l)}" aria-pressed="${on}">${esc(l)}</button>`;
const backBtn = `<button class="icon" data-do="back" aria-label="뒤로">${BACK}</button>`;

const PC = matchMedia('(hover:hover) and (pointer:fine)').matches;
const View = {
  Home() {
    const L = shelf(), [y, m, d] = today(), seed = [y, m, d].join('-');
    const three = picked().filter(p => p.state !== '패스').map(p => [hash(seed + p.id), p]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]);
    const reading = D.saves.filter(s => s.status === 'working' && tube(s)), working = reading.length, un = unsure().length;
    const asks = toPick().map(s => `<button class="ask" data-do="open" data-k="Pick" data-id="${s.id}"><span>${asking(s).length ? `${esc(quote(asking(s).map(a => a.word)))} 후보 ${shown({ id: s.id }).length}개, 고르기` : `새로 찾은 제품 ${found(s).length}개, 고르기`}</span>${GO}</button>`).join('')
      + (un ? `<button class="ask" data-do="open" data-k="Review"><span>확인할 것 ${un}개</span>${GO}</button>` : '')
      + (working ? `<div class="ask wait">영상 ${working}개를 ${working > 1 ? '차례로 읽고 있어요. 한 개에 1~3분쯤 걸려요' : reading[0].wants ? `읽고 ${esc(quote([reading[0].wants]))}만 찾고 있어요. 3~5분쯤 걸려요` : '읽고 있어요. 3~5분쯤 걸려요'}</div>` : '')
      + D.saves.filter(s => s.status === 'done' && found(s).length && onlyMiss(s)).map(s => `<div class="oops"><b>${esc(s.title || s.url)}</b><p>이 영상에서 못 찾은 것: ${esc(quote(missing(s)))}</p><button data-do="open" data-k="Pick" data-id="${s.id}">전체 ${found(s).length}개에서 고르기</button><button data-do="hide" data-id="${s.id}">지우기</button></div>`).join('')
      + D.saves.filter(s => (s.status === 'failed' && tube(s) && !s.chosen_at) || (s.status === 'done' && tube(s) && !s.chosen_at && !found(s).length)).map(s => `<div class="oops"><b>${esc(s.title || s.url)}</b><p>${s.status === 'failed' ? esc(s.message || '영상을 읽지 못했어요.') : '이 영상에서는 화장품을 찾지 못했어요.'}</p>${s.status === 'failed' ? `<button data-do="again" data-id="${s.id}">다시 읽기</button>` : ''}<button data-do="hide" data-id="${s.id}">지우기</button></div>`).join('');
    let body;
    const wait = k => { const W = D.saves.filter(s => s.status === 'waiting' && !s.chosen_at && s.kind === k); return W.length ? `<div style="margin-top:28px">${W.map(s => `<div class="oops"><b>${esc(s.title || s.url)}</b><p>${k === 'gift' ? '선물 같은 게시물이에요. 선물 칸이 열리면 정리할게요.' : '화장품 게시물이에요. 인스타 화장품은 아직 정리하지 못해요.'}</p><button data-do="again" data-id="${s.id}">인사이트로 정리</button><button data-do="hide" data-id="${s.id}">지우기</button></div>`).join('')}</div>` : ''; };
    if (ui.tab === 1) body = `<p class="none-msg">선물 칸은 다음에 열려요.<br>지금은 화장품을 담을 수 있어요.</p>` + wait('gift');
    else {
      const subs = SUBS[ui.chip] || [], inCat = L.filter(p => ui.chip === '전체' || p.category === ui.chip);
      const n = s => inCat.filter(p => p.subcategory === s).length;
      const list = ui.sub === '전체' ? inCat : inCat.filter(p => p.subcategory === ui.sub);
      const has = c => L.some(p => p.category === c);
      body = `<div class="row chips" data-keep="chips">${chip('chip', '전체', ui.chip === '전체')}${Object.keys(SUBS).sort((a, b) => has(b) - has(a)).map(c => chip('chip', c, ui.chip === c, !has(c))).join('')}</div>`
        + (subs.length ? `<div class="row subs" data-keep="subs">${[['전체', inCat.length], ...subs.map(s => [s, n(s)]).sort((a, b) => !a[1] - !b[1])].map(([s, c]) => `<button data-do="sub" data-v="${s}" class="${c ? '' : 'none'}" aria-pressed="${ui.sub === s}">${s}${c ? ` <span>${c}</span>` : ''}</button>`).join('')}</div>` : '')
        + (list.length ? `<div class="g3">${list.map(p => `<button class="cell" data-do="open" data-k="Product" data-id="${p.id}">${art(p)}<i>${esc(p.brand)}</i><b>${esc(full(p))}</b></button>`).join('')}</div>`
          : `<p class="none-msg">아직 담은 제품이 없어요.<br>${toPick().length ? '맨 위에서 찾은 제품을 골라보세요.' : '영상을 보다가 공유 버튼으로 넣어보세요.'}</p>`)
        + (D.saves.some(s => s.chosen_at) ? `<button class="more" style="margin-top:28px;border-top:1px solid var(--line)" data-do="open" data-k="Videos">공유한 영상에서 다시 고르기${GO}</button>` : '') + wait('cosmetic');
    }
    return `<div class="scroll">${bar('Home')}${adder(true)}<div class="asks">${asks}</div>`
      + (three.length ? `<div class="head"><h1>오늘 다시 볼 ${three.length}개</h1><span>${m}월 ${d}일</span></div><div class="g3 today">${three.map(p => `<button style="background:${toneOf(p)[0]}" data-do="open" data-k="Product" data-id="${p.id}">${art(p)}<b>${esc([p.brand, p.name].filter(Boolean).join(' '))}</b></button>`).join('')}</div>` : '')
      + `<div class="tabs">${['화장품', '선물'].map((t, i) => `<button data-do="tab" data-v="${i}" aria-pressed="${ui.tab === i}">${t} <span>${[L.length, 0][i] || ''}</span></button>`).join('')}</div>${body}</div>${nav('Home')}`;
  },
  NHome() {
    const P = picks(), n = P.filter(p => seenToday(p.id)).length, posts = D.saves.filter(s => s.status === 'working' && !tube(s)).length, N = live().slice(0, 5);
    const asks = (posts ? `<div class="ask wait">게시물 ${posts}개를 정리하고 있어요. 1분쯤 걸려요</div>` : '')
      + D.saves.filter(s => s.status === 'failed' && !tube(s) && !s.chosen_at).map(s => `<div class="oops"><b>${esc(s.title || s.url)}</b><p>${esc(s.message || '글을 정리하지 못했어요.')}</p><button data-do="again" data-id="${s.id}">다시 읽기</button><button data-do="hide" data-id="${s.id}">지우기</button></div>`).join('');
    return `<div class="scroll">${bar('NHome')}${adder()}<div class="asks">${asks}</div>`
      + (P.length ? `<div class="head day"><h1>오늘 다시 볼 글</h1><span>${n === P.length ? `오늘 ${n}개 다 봤어요` : `${P.length}개 중 ${n}개 봤어요`}</span></div><div class="wind"><div class="roll" data-keep="roll">${P.map(p => `<button class="face" data-do="open" data-k="Insight" data-id="${p.id}"><span class="pic">${face(p.n)}</span><span class="flag">${WHY[p.why] || WHY.more}</span>${seenToday(p.id) ? '<span class="flag seen">봤어요</span>' : ''}<span class="sum"><strong>${esc(tie(p.n.short || p.n.line))}</strong><span>${gist(p.n)}</span></span></button>`).join('')}</div>${P.length > 1 ? `<button class="arrow prev" data-do="roll" data-v="-1" aria-label="이전 글"><span>${svg('<path d="M15 5l-7 7 7 7"/>', 20, 2.4)}</span></button><button class="arrow next" data-do="roll" data-v="1" aria-label="다음 글"><span>${svg('<path d="M9 5l7 7-7 7"/>', 20, 2.4)}</span></button>` : ''}</div>${P.length > 1 ? `<div class="dots" aria-hidden="true">${P.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}<h2 class="late">최근 담은 글</h2>${N.map(n => `<button class="brief" data-do="open" data-k="Insight" data-id="${n.id}"><b>${esc(tie(n.line))}</b><span>${esc(whence(n))}</span></button>`).join('')}`
        : `<p class="none-msg">아직 담은 글이 없어요.<br>게시물을 보다가 공유 버튼으로 넣어보세요.</p>`) + `</div>${nav('NHome')}`;
  },
  Find() {
    ui.tags = ui.tags.filter(t => notes().some(n => tagsOf(n).includes(t)));
    return `<div class="scroll">${bar('Find')}<form class="tagq"><input class="field" data-tagq aria-label="태그나 기억나는 말로 찾기" placeholder="태그나 기억나는 말로 찾기" autocomplete="off" enterkeyhint="search" value="${esc(ui.tagq)}"><div class="picked">${ui.tags.map(t => `<button type="button" data-do="untagq" data-v="${esc(t)}" aria-label="${esc(t)} 빼기">#${esc(t)}${CUT}</button>`).join('')}</div><div class="sug">${suggest()}</div></form><div class="got">${gather()}</div></div>${nav('Find')}`;
  },
  Todo() {
    const row = (n, p, i) => `<button class="do" data-do="did" data-id="${n.id}" data-v="${i}" aria-pressed="${!!p.done}"><span class="tick"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2.2" aria-hidden="true"><path d="M3 8.5l3.5 3.5L13 4.5"/></svg></span><span>${esc(p.text)}</span></button>`;
    const all = live().map(n => [n, (n.plans || []).map((p, i) => [p, i])]), left = all.map(([n, L]) => [n, L.filter(x => !x[0].done)]).filter(x => x[1].length), done = all.flatMap(([n, L]) => L.filter(x => x[0].done).map(x => row(n, ...x)));
    const c = left.reduce((a, x) => a + x[1].length, 0);
    return `<div class="scroll">${bar('Todo')}${c + done.length ? `<h1 class="sec">${c ? `해볼 것 ${c}개` : '다 해봤어요'}</h1>${left.map(([n, L]) => `<div class="group"><button data-do="open" data-k="Insight" data-id="${n.id}">${esc(n.line)}</button>${L.map(x => row(n, ...x)).join('')}</div>`).join('')}${done.length ? `<h2 class="late">해본 것 ${done.length}개</h2>${done.join('')}` : ''}` : '<p class="none-msg">아직 적어둔 것이 없어요.<br>글을 열고 ‘내가 해볼 것’에 적어보세요.</p>'}</div>${nav('Todo')}`;
  },
  Pick(l) {
    const s = save(l.id), L = shown(l), all = s ? found(s) : [], few = L.length < all.length;
    l.on ||= new Set(all.filter(p => p.picked).map(p => p.id));
    const n = L.filter(p => l.on.has(p.id)).length;
    return `<div class="scroll"><button class="icon" data-do="back" aria-label="닫기">${SHUT}</button><h1 class="big" style="margin-top:8px">${few ? `${esc(quote(asking(s).map(a => a.word)))}에 맞는<br>제품이 ${L.length}개예요. 어떤 걸 담을까요?` : `이 영상에 나온 제품이 ${L.length}개예요.<br>어떤 걸 담을까요?`}</h1><p class="src">${esc([s?.title, s?.author].filter(Boolean).join(', '))}</p>${/못 읽은|까지만/.test(s?.message || '') ? '<p class="src">영상 일부는 읽지 못했어요.</p>' : ''}${missing(s).length ? `<p class="src">이 영상에서 못 찾은 것: ${esc(quote(missing(s)))}</p>` : ''}${s?.asked?.fail && !s.chosen_at ? '<p class="src">적은 것만 골라내지 못해서 모두 보여드려요.</p>' : ''}`
      + `<div class="card">${L.map(p => `<button data-do="tick" data-id="${p.id}" aria-pressed="${l.on.has(p.id)}">${art(p)}<span class="txt"><small>${esc([mmss(p.at_sec || 0), kind(p)].filter(Boolean).join(' · '))}</small><b>${esc([p.brand, full(p)].filter(Boolean).join(' '))}</b><em>${esc(p.context)}</em></span><span class="tick"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2.2" aria-hidden="true"><path d="M3 8.5l3.5 3.5L13 4.5"/></svg></span></button>`).join('')}</div>${few ? `<button class="more" style="margin-top:16px;border-top:1px solid var(--line)" data-do="all">이 영상에 나온 ${all.length}개 모두 보기${GO}</button>` : ''}</div>`
      + `<div class="foot"><button class="main" data-do="pick">${n ? n + '개 담기' : '담지 않고 넘기기'}</button></div>`;
  },
  Videos() {
    const L = D.saves.filter(s => found(s).length);
    return `<div class="scroll">${backBtn}<h1 style="margin-top:8px">공유한 영상</h1><div style="margin-top:12px">${L.map(s => { const n = found(s).filter(p => p.picked).length, at = /[?&]t=(\d+)/.exec(s.url); return `<button class="hit" data-do="open" data-k="Pick" data-id="${s.id}"><span class="txt"><small>${esc(s.author)}${at ? ', ' + mmss(+at[1]) + '부터' : ''}</small><b>${esc(s.title)}</b><em>찾은 제품 ${found(s).length}개, 담은 것 ${n}개</em></span></button>`; }).join('')}</div></div>`;
  },
  Product(l) {
    const p = item(l.id), s = save(p.save_id), hints = { '관심': '사고 싶은 목록에 남아 있어요.', '구매함': '목록에 그대로 있어요. 후기는 안 적어도 괜찮아요.', '패스': '목록에서 빠져요. 찾기에서는 계속 나와요.' };
    return `<div class="scroll"><div class="hero">${art(p)}<button class="icon" data-do="back" aria-label="뒤로">${BACK}</button><button class="photo" data-do="open" data-k="Photo" data-id="${p.id}">${p.photo_url ? '사진 바꾸기' : '사진 넣기'}</button></div>`
      + `<div class="meta">${esc([p.brand, [...new Set([p.category, p.subcategory])].filter(Boolean).join(', ')].filter(Boolean).join(' · '))}</div><h1 style="margin-top:4px;font-size:23px">${esc(full(p))}</h1><p class="why">${esc(p.context)}</p>`
      + (/^https:\/\//.test(p.link || '') ? `<a class="main" style="margin-top:16px;min-height:52px;font-size:16px" href="${esc(p.link)}" target="_blank" rel="noopener"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5v13l11-6.5z" fill="#fff"/></svg>영상 ${mmss(p.at_sec || 0)}에서 다시 보기</a>` : '')
      + `<div class="hint" style="margin-top:8px">${esc([s?.author, s?.title].filter(Boolean).join(', '))}</div>`
      + `<h2 style="margin-top:28px">지금 상태</h2><div class="states">${Object.keys(hints).map(t => `<button data-do="state" data-v="${t}" aria-pressed="${p.state === t}">${t}</button>`).join('')}</div><div class="hint">${hints[p.state] || ''}</div>`
      + (p.state === '구매함' ? `<input class="field" style="margin-top:10px" data-note aria-label="한 줄 후기" placeholder="한 줄 후기" maxlength="300" value="${esc(p.note)}">` : '')
      + `<div style="margin-top:28px;border-top:1px solid var(--line)"><button class="more" data-do="open" data-k="Fix" data-id="${p.id}">이름이나 분류 고치기${GO}</button>${s && found(s).length > 1 ? `<button class="more" data-do="open" data-k="Pick" data-id="${s.id}">이 영상에서 다시 고르기${GO}</button>` : ''}</div></div>`;
  },
  Photo(l) {
    const p = item(l.id), q = encodeURIComponent([p.brand, p.name].filter(Boolean).join(' '));
    return `<div class="scroll">${backBtn}<h1 style="margin-top:8px">사진 넣기</h1><p class="src">${esc([p.brand, full(p)].filter(Boolean).join(' '))}</p>`
      + `<h2 style="margin-top:28px">1. 사진 찾기</h2><p class="hint">구글에서 마음에 드는 사진을 ${PC ? '오른쪽 클릭하고 <b>이미지 복사</b>를' : '길게 누르고 <b>복사</b>를'} 누르세요.</p><a class="main gray" style="margin-top:12px" href="https://www.google.com/search?udm=2&q=${q}" target="_blank" rel="noopener">구글에서 사진 찾기</a>`
      + `<h2 style="margin-top:28px">2. 붙여 넣기</h2><p class="hint">${PC ? '여기로 돌아와서 <b>Ctrl+V</b>를 누르거나 아래 버튼을 누르세요.' : '여기로 돌아와서 아래 버튼을 누르고 <b>붙여넣기</b>를 누르세요.'}</p><button class="main" style="margin-top:12px" data-do="paste">복사한 사진 넣기</button>`
      + `<div style="margin-top:28px;border-top:1px solid var(--line)"><button class="more" data-do="album">${PC ? '컴퓨터에 있는' : '앨범에 있는'} 사진 고르기${GO}</button></div></div>`;
  },
  Insight(l) {
    const n = note(l.id), s = save(n.save_id), P = n.plans || [], done = P.filter(p => p.done).length;
    const S = n.slides || [], em = embedOf(s), off = !em && !S.length && n.image && !dead.has(n.image);
    return `<div class="scroll note"><div class="band"><button class="icon" data-do="back" aria-label="뒤로">${BACK}</button><h1>${esc(n.line)}</h1><div class="from"><span>${esc([s?.title, whence(n)].filter(Boolean).join(' · '))}</span><a href="${esc(/^https?:/.test(s?.url || '') ? s.url : '#')}" target="_blank" rel="noopener">원본 보기</a></div></div>`
      + (n.points?.length ? `<h2>한눈에 정리</h2><dl>${n.points.map(t => `<div>${point(t)}</div>`).join('')}</dl>` : '')
      + (n.numbers?.length ? `<h2>숫자로 보면</h2><div class="nums">${n.numbers.map(x => `<div><b>${esc(x.value)}</b><span>${esc(x.label)}</span></div>`).join('')}</div>` : '')
      + (em ? `<div class="embed" data-src="${esc(em)}"><iframe src="${esc(em)}" title="원본 게시물" scrolling="no" allow="encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe></div>` : '')
      + (S.length && !em ? `<div class="slides" data-keep="slides" tabindex="0" aria-label="게시물 사진과 설명">${S.map((x, i) => slide(x, i, S.length)).join('')}</div>${S.length > 1 ? `<div class="turn"><button data-do="turn" data-v="-1" aria-label="이전 사진">${svg('<path d="M15 4l-8 8 8 8"/>', 22)}</button><span>옆으로 넘겨 보세요</span><button data-do="turn" data-v="1" aria-label="다음 사진">${svg('<path d="M9 4l8 8-8 8"/>', 22)}</button></div>` : ''}` : '')
      + (off ? `<img class="cover" src="${esc(n.image)}" alt="" referrerpolicy="no-referrer">` : '')
      + (S.length || (em && n.enough && n.points?.length) ? '' : `<div class="oops" style="margin-top:24px;padding-bottom:14px"><p style="margin:0 0 12px;color:var(--ink)">${n.points?.length ? '중요한 내용이 사진이나 영상에 있으면 정리에서 빠질 수 있어요. 캡처를 넣어주면 채워 넣을게요.' : '링크만으로는 내용을 읽지 못했어요. 캡처를 넣어주면 정리할게요.'}</p><button class="main gray" data-do="shots">${l.busy ? '캡처를 읽고 있어요' : '캡처 고르기'}</button></div>`)
      + `<h2>내가 해볼 것 ${P.length ? `<small>${P.length}개 중 ${done}개 해봤어요</small>` : ''}</h2>${P.map((p, i) => `<div class="plan"><button data-do="plan" data-v="${i}" aria-pressed="${!!p.done}"><span class="tick"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2.2" aria-hidden="true"><path d="M3 8.5l3.5 3.5L13 4.5"/></svg></span><span>${esc(p.text)}</span></button><button class="x" data-do="unplan" data-v="${i}" aria-label="${esc(p.text)} 지우기">${svg('<path d="M5 5l14 14M19 5L5 19"/>', 18)}</button></div>`).join('')}`
      + `<form class="todo"><input class="field" data-plan aria-label="해볼 것 추가" placeholder="해볼 것 추가" maxlength="200" autocomplete="off" enterkeyhint="done" value="${esc(l.draft)}"><button class="main">추가</button></form>`
      + `<h2>태그</h2><div class="tags">${tagsOf(n).map(t => `<span><button data-do="tagged" data-v="${esc(t)}">#${esc(t)}</button><button data-do="untag" data-v="${esc(t)}" aria-label="태그 ${esc(t)} 지우기">${CUT}</button></span>`).join('')}${(n.tag_ideas || []).filter(t => !tagsOf(n).includes(t)).map(t => `<button class="idea" data-do="tag" data-v="${esc(t)}" aria-label="추천 태그 ${esc(t)} 붙이기">+ ${esc(t)}</button>`).join('')}</div><form class="todo"><input class="field" data-tag aria-label="태그 추가" placeholder="#태그 추가" maxlength="80" autocomplete="off" enterkeyhint="done" value="${esc(l.tag)}"><button class="main">추가</button></form>`
      + `<button class="main gray" style="margin-top:32px" data-do="passnote" aria-pressed="${n.passed}">패스</button><p class="hint">${n.passed ? '목록에서 빠졌어요. 모아보기에서 찾으면 계속 나와요. 다시 누르면 돌아와요.' : '패스하면 목록과 ‘오늘 다시 볼 글’에서 빠져요.'}</p>`
      + (S.length || (em && n.enough && n.points?.length) ? `<button class="more" style="margin-top:20px;border-top:1px solid var(--line)" data-do="shots">${l.busy ? '캡처를 읽고 있어요' : (em ? '캡처로 다시 정리하기' : '캡처 다시 고르기')}${GO}</button>` : '') + '</div>';
  },
  Review() {
    const L = unsure(), p = L[0];
    if (!p) return `<div class="scroll">${backBtn}<h1 style="margin-top:8px">확인할 것이 없어요</h1><p class="big" style="margin-top:150px;font-size:28px;line-height:1.4;font-weight:700;letter-spacing:-.02em">모두 제자리에 들어갔어요.</p>${ui.undo ? '<button class="main gray" style="width:auto;margin-top:22px;padding:0 20px;min-height:52px;font-size:16px" data-do="undo">방금 고른 것 되돌리기</button>' : ''}</div>`;
    const ok = p.category && (p.subcategory || !SUBS[p.category].length);
    return `<div class="scroll rev">${backBtn}<h1 style="margin-top:8px">확인할 것 ${L.length}개</h1>${art(p)}<div class="meta">${esc([p.brand, full(p)].filter(Boolean).join(' '))}</div><h1 style="margin-top:6px;font-size:24px">${ok ? `${esc(kind(p))}에 두면 될까요?` : '어디에 둘까요?'}</h1><p class="why" style="margin-top:8px;font-size:15px;color:var(--mid)">${esc(p.review_reason)}</p></div>`
      + `<div class="foot ${ok ? 'two' : ''}">${ok ? `<button class="main" data-do="ok" data-id="${p.id}">맞아요</button>` : ''}<button class="main ${ok ? 'gray' : ''}" data-do="open" data-k="Fix" data-id="${p.id}">직접 고르기</button></div>`;
  },
  Fix(l) {
    const p = item(l.id);
    l.f ||= { brand: p.brand || '', name: p.name || '', cat: p.category || '', sub: p.subcategory || (p.category === '향수' ? '향수' : '') };
    const f = l.f, ok = f.sub && f.name.trim();
    return `<div class="scroll">${backBtn}<h1 style="margin-top:8px">직접 고르기</h1><label class="lab" for="f-b">브랜드</label><input class="field" id="f-b" data-f="brand" maxlength="80" value="${esc(f.brand)}"><label class="lab" for="f-n">제품 이름</label><input class="field" id="f-n" data-f="name" maxlength="160" value="${esc(f.name)}">`
      + Object.entries(SUBS).map(([c, L]) => `<div class="lab" style="color:var(--sub)">${c}</div><div class="wrap">${(L.length ? L : [c]).map(s => `<button class="chip" data-do="cat" data-c="${c}" data-v="${s}" aria-pressed="${f.cat === c && f.sub === s}">${s}</button>`).join('')}</div>`).join('')
      + `</div><div class="foot"><button class="main" data-do="fix" aria-disabled="${!ok}">${!f.name.trim() ? '이름을 적어주세요' : f.sub ? esc(f.sub) + '에 저장' : '분류를 골라주세요'}</button></div>`;
  },
  Search() {
    return `<div class="scroll"><h1><label for="q">기억나는 말로 찾기</label></h1><div class="q">${svg(LENS, 22)}<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="모공, 광채, 립" value="${esc(ui.q)}"></div><div id="hits">${hits()}</div></div>${nav('Search')}`;
  },
  Taste() {
    const L = shelf(), [y, m] = today(), mon = L.filter(p => { const d = new Date(p.created_at); return d.getFullYear() === y && d.getMonth() + 1 === m; });
    const top = (f, X = L) => Object.entries(X.reduce((a, p) => { const k = f(p); if (k) a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]);
    const k = top(kind), b = top(p => p.brand), km = top(kind, mon);
    const row = (n, t) => `<div class="stat"><b>${n}개</b><span>${t}</span></div>`;
    if (!L.length) return `<div class="scroll"><h1>내 취향</h1><p class="none-msg">담은 제품이 생기면<br>여기에 모아 보여드려요.</p></div>${nav('Taste')}`;
    return `<div class="scroll"><div class="mosaic" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => { const t = toneOf(L[i % L.length]); return `<div style="background:${t[Math.floor(i / L.length) % 4]}"></div>`; }).join('')}</div><h1 class="big">${!mon.length ? `${m}월에는 아직<br>담은 제품이 없어요` : km[0]?.[1] > (km[1]?.[1] || 1) ? `${m}월에는 ${esc(km[0][0])} 제품을<br>가장 많이 담았어요` : `${m}월에는 제품을<br>${mon.length}개 담았어요`}</h1><div style="margin-top:16px;border-top:1px solid var(--line)">${k.slice(0, 3).map(([n, c]) => row(c, esc(n))).join('')}${b[0]?.[1] > 1 ? row(b[0][1], `${esc(b[0][0])}. 가장 자주 담은 브랜드예요.`) : ''}</div></div>${nav('Taste')}`;
  }
};
// 저장한 것에 자주 나오는 말
const COMMON = new Set('제품 제품입니다 추천함 추천 사용 도움 효과 효과적인 관리 간편하게 자연스러운 함께 때 있는 좋은 좋아요 피부 있어요 주는 많이 바로 매우 정말 아주 특히 합니다 입니다 좋습니다'.split(' '));
function words() {
  const c = {};
  for (const p of picked()) for (const w of new Set([kind(p), p.brand, ...String(p.context || '').split(/[^가-힣A-Za-z]+/).map(w => w.replace(/(에서|으로|까지|처럼|이나|하고|에게|은|는|이|가|을|를|에|의|와|과|로|도)$/, ''))])) if (w && w.length > 1 && w.length < 9 && !COMMON.has(w)) c[w] = (c[w] || 0) + 1;
  return Object.entries(c).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
}
function hits() {
  const q = ui.q.trim().toLowerCase(), hay = p => [p.context, p.brand, p.name, p.shade, p.category, p.subcategory, p.note, save(p.save_id)?.title, save(p.save_id)?.author].filter(Boolean).join(' ').toLowerCase();
  const L = picked().filter(p => q.split(/\s+/).every(w => hay(p).includes(w)));
  const lit = t => { t = String(t ?? ''); const i = q ? t.toLowerCase().indexOf(q) : -1; return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); };
  const W = words();
  return (W.length ? `<div class="row" style="margin-top:12px" data-keep="words">${W.map(w => chip('word', w, q === w.toLowerCase())).join('')}</div>` : '')
    + `<div class="count">${q ? L.length + '개 찾았어요' : '담은 것 ' + L.length + '개'}</div>`
    + (L.length ? L.map(p => `<button class="hit" data-do="open" data-k="Product" data-id="${p.id}">${art(p)}<span class="txt"><small>${esc([kind(p), p.brand, p.state === '관심' ? '' : p.state].filter(Boolean).join(', '))}</small><b>${lit(full(p))}</b><em>${lit(p.context)}</em></span></button>`).join('')
      : `<p class="none-msg" style="margin-top:40px">${picked().length ? '담은 것 중에는 없어요.<br>다른 말로 찾아보세요.' : '아직 담은 제품이 없어요.'}</p>`);
}

// ---- 화면 쌓기: 뒤로 가면 직전 자리 그대로 ----
const root = $('#app'), menus = {}, stack = [];
const top = () => stack[stack.length - 1] || menus[ui.menu];
function layer(k, id) { const el = document.createElement('div'); el.className = 'layer'; root.append(el); return { k, id, el }; }
function draw(l) {
  const at = $('.scroll', l.el)?.scrollTop || 0, keep = {};
  const typing = l.el.contains(document.activeElement) && ['[data-plan]', '[data-tag]', '[data-tagq]'].find(x => document.activeElement.matches(x));
  l.el.querySelectorAll('[data-keep]').forEach(e => { keep[e.dataset.keep] = e.scrollLeft; });
  const html = View[l.k](l), was = $('.embed', l.el), t = document.createElement('template');
  if (was) t.innerHTML = html;
  const now = was && $('.embed', t.content);
  if (now && now.dataset.src === was.dataset.src) { // 띄워 둔 게시물은 다시 불러오지 않고, 그 위아래만 새로 그립니다
    const box = was.parentNode, kids = [...now.parentNode.childNodes], k = kids.indexOf(now);
    while (box.firstChild !== was) box.firstChild.remove();
    while (was.nextSibling) was.nextSibling.remove();
    box.prepend(...kids.slice(0, k)); box.append(...kids.slice(k + 1));
  } else l.el.innerHTML = html;
  $('.scroll', l.el).scrollTop = at; if (typing) $(typing, l.el)?.focus({ preventScroll: true });
  l.el.querySelectorAll('[data-keep]').forEach(e => { e.scrollLeft = keep[e.dataset.keep] || 0; });
  dots(l.el);
}
function dots(el) { const r = $('.roll', el); if (!r) return; const at = Math.round(r.scrollLeft / (r.clientWidth || 1)); el.querySelectorAll('.dots i').forEach((d, i) => { d.className = i === at ? 'on' : ''; }); }
function show() { const t = top(); for (const l of [...Object.values(menus), ...stack]) l.el.hidden = l !== t; }
function redraw() {
  if (!menus.Home) return;
  const a = document.activeElement;
  for (const l of [...Object.values(menus), ...stack]) {
    if (l === top() && a?.matches?.('input') && l.el.contains(a)) { if (l.k === 'Search') $('#hits').innerHTML = hits(); if (l.k === 'Find') $('.got', l.el).innerHTML = gather(); continue; } // 적는 중인 칸은 건드리지 않습니다
    const hid = l.el.hidden; l.el.hidden = false; draw(l); l.el.hidden = hid;
  }
  show();
}
function open(k, id) { if (k === 'Insight') see(id); stack.push(layer(k, id)); history.pushState({ n: stack.length }, ''); draw(top()); show(); }
let after = null;
let leaving = false;
const back = then => { if (leaving) return; leaving = true; after = then || null; history.back(); };
addEventListener('popstate', e => {
  leaving = false;
  const n = e.state?.n || 0;
  while (stack.length > n) stack.pop().el.remove();
  if (stack.length < n) history.go(stack.length - n); // 앞으로 가기는 쓰지 않습니다
  if (menus.Home) { redraw(); }
  const f = after; after = null; f?.();
});

// ---- 누르기 ----
function addTags(text) { // '#편집 #릴스'처럼 한 번에 여러 개도 됩니다
  const n = note(top().id), L = [...tagsOf(n)];
  for (const t of text.split(/[#\s,]+/).map(t => t.slice(0, 20)).filter(Boolean)) if (!L.some(x => x.toLowerCase() === t.toLowerCase())) L.push(t);
  if (L.length > 30) return toast('태그는 한 글에 30개까지 붙일 수 있어요.');
  if (L.length !== tagsOf(n).length) changeNote(n.id, { tags: L }); else draw(top());
}
const act = {
  menu(v) { ui.menu = v; ui.held = false; try { localStorage.setItem('side', idea(v) ? 'NHome' : 'Home'); } catch { /* 다음에는 위시리스트로 열립니다 */ } if (!menus[v]) { menus[v] = layer(v); draw(menus[v]); } show(); },
  tab(v) { ui.tab = +v; draw(top()); },
  tagq(v) { if (!ui.tags.includes(v)) ui.tags.push(v); ui.tagq = ''; draw(top()); },
  untagq(v) { ui.tags = ui.tags.filter(t => t !== v); draw(top()); },
  tag(v) { addTags(v); },
  untag(v) { const n = note(top().id); changeNote(n.id, { tags: tagsOf(n).filter(t => t !== v) }); },
  tagged(v) { ui.tags = [v]; ui.tagq = ''; leaving = true; after = () => { act.menu('Find'); draw(menus.Find); $('.scroll', menus.Find.el).scrollTop = 0; }; history.go(-stack.length); },
  plan(v) { const n = note(top().id); changeNote(n.id, { plans: n.plans.map((p, i) => i === +v ? { ...p, done: !p.done } : p) }); },
  unplan(v) { const n = note(top().id); changeNote(n.id, { plans: n.plans.filter((_, i) => i !== +v) }); },
  did(v, e) { const n = note(e.dataset.id); changeNote(n.id, { plans: n.plans.map((p, i) => i === +v ? { ...p, done: !p.done } : p) }); },
  roll(v) { const r = $('.roll', top().el); ui.held = true; rollTo(r, (spot(r) + +v + r.children.length) % r.children.length); },
  panel(v) { panel(v); },
  shut() { panel(''); },
  side(v) { panel(''); if (idea(ui.menu) !== idea(v)) act.menu(v); },
  alarm() { alarm(); },
  async alarmon(_, b) { await alarmOn(b); },
  async when(v) { const was = D.alarm || { am: true, pm: true }; D.alarm = { ...was, [v]: !was[v] }; panel('alarm'); $(`#panel [data-v=${v}]`)?.focus(); try { await call({ do: 'set', ...D.alarm }, PUSH); keepCopy(); } catch (e) { if (D) { D.alarm = was; if (ui.panel) panel('alarm'); } fail(e); } },
  async tryone(_, b) { b.disabled = true; try { await call({ do: 'test' }, PUSH); toast('알림을 보냈어요. 잠깐 기다려 보세요.'); } catch (e) { fail(e); } finally { b.disabled = false; } },
  passnote() { const n = note(top().id); changeNote(n.id, { passed: !n.passed }); },
  turn(v) { const e = $('.slides', top().el); e.scrollBy({ left: +v * e.clientWidth, behavior: 'smooth' }); },
  shots() { if (!top().busy) $('#shots').click(); },
  chip(v) { ui.chip = v; ui.sub = '전체'; draw(top()); },
  sub(v) { ui.sub = v; draw(top()); },
  word(v) { ui.q = ui.q === v ? '' : v; $('#q').value = ui.q; draw(top()); },
  open(_, e) { open(e.dataset.k, e.dataset.id); },
  back() { back(); },
  async again(_, e) {
    const s = save(e.dataset.id), was = s.status; if (was === 'working') return;
    s.status = 'working'; redraw();
    try { await write(s.id, { do: 'add', url: s.url, again: true }); toast('다시 읽고 있어요.'); }
    catch (err) { if (D && save(s.id)) save(s.id).status = was; redraw(); fail(err); }
  },
  async hide(_, e) {
    const s = save(e.dataset.id), was = [s.status, s.chosen_at];
    s.status = 'done'; s.chosen_at = new Date().toISOString(); redraw();
    try { await write(s.id, { do: 'pick', save: s.id, on: [], off: [] }); }
    catch (err) { if (D && save(s.id)) [save(s.id).status, save(s.id).chosen_at] = was; redraw(); fail(err); }
  },
  tick(_, e) { const s = top().on, id = e.dataset.id; s.has(id) ? s.delete(id) : s.add(id); draw(top()); },
  all() { top().all = true; draw(top()); },
  async pick() {
    const l = top(); if (l.k !== 'Pick') return;
    const v = save(l.id), L = shown(l), mine = L.map(p => p.id), was = { at: v.chosen_at, on: L.filter(p => p.picked).map(p => p.id) };
    const on = L.filter(p => l.on.has(p.id)).map(p => p.id), off = L.filter(p => !l.on.has(p.id)).map(p => p.id);
    const put = (ids, at) => { for (const p of found(save(l.id))) if (mine.includes(p.id)) p.picked = ids.includes(p.id); save(l.id).chosen_at = at; };
    put(on, new Date().toISOString());
    back(() => toast(on.length ? on.length + '개를 담았어요.' : '담지 않고 넘겼어요.'));
    for (const p of L) if (on.includes(p.id) && !was.on.includes(p.id) && p.state === '패스') change(p.id, { state: '관심' }); // 다시 담으면 홈에 보이게 합니다
    try { await write(l.id, { do: 'pick', save: l.id, on, off }); if (on.length) findPhotos(l.id); }
    catch (e) { if (D && save(l.id)) put(was.on, was.at); redraw(); keepCopy(); fail(e); }
  },
  state(v) { const p = item(top().id); if (p.state !== v) change(p.id, { state: v }); },
  ok(_, e) { const id = e.dataset.id; ui.undo = { id, set: { needs_review: true } }; change(id, { needs_review: false }); },
  undo() { const u = ui.undo; ui.undo = null; if (u && item(u.id)) change(u.id, u.set); },
  cat(v, e) { const f = top().f; f.cat = e.dataset.c; f.sub = v; draw(top()); },
  fix() {
    const l = top(), f = l.f, p = item(l.id);
    if (!f.sub || !f.name.trim()) return;
    const set = { brand: f.brand.trim(), name: f.name.trim(), category: f.cat, subcategory: f.sub === f.cat ? null : f.sub, needs_review: false };
    const undo = { id: p.id, set: { brand: p.brand || '', name: p.name, ...(p.category ? { category: p.category } : {}), subcategory: p.subcategory, needs_review: p.needs_review } };
    ui.undo = undo; change(l.id, set); back();
  },
  album() { $('#file').click(); },
  async paste() {
    let blob = null;
    try { for (const c of await navigator.clipboard.read()) { const t = c.types.find(t => t.startsWith('image/')); if (t) { blob = await c.getType(t); break; } } }
    catch { return toast(PC ? 'Ctrl+V를 눌러 붙여 넣어 주세요.' : '붙여넣기를 허용해 주세요.'); }
    blob ? upload(blob) : toast('복사한 사진이 없어요. 사진을 먼저 복사해 주세요.');
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && D && !leaving) act[b.dataset.do]?.(b.dataset.v, b); });
document.addEventListener('input', e => {
  if (e.target.matches('[data-link]')) ui.link = e.target.value;
  if (e.target.matches('[data-plan]')) top().draft = e.target.value;
  if (e.target.matches('[data-tag]')) top().tag = e.target.value;
  if (e.target.matches('[data-tagq]')) { ui.tagq = e.target.value; $('.sug', e.target.form).innerHTML = suggest(); $('.got', top().el).innerHTML = gather(); }
  if (e.target.matches('[data-only]')) ui.only = e.target.value;
  if (e.target.id === 'q') { ui.q = e.target.value; $('#hits').innerHTML = hits(); }
  const k = e.target.dataset?.f;
  if (k) { const l = top(); l.f[k] = e.target.value; const t = document.createElement('div'); t.innerHTML = View.Fix(l); $('.foot', l.el).replaceWith($('.foot', t)); }
});
document.addEventListener('change', e => { if (e.target.matches('[data-note]')) { const p = item(top().id); if ((p.note || '') !== e.target.value) change(p.id, { note: e.target.value }); } });
document.addEventListener('submit', e => {
  if (e.target.matches('.tagq')) { e.preventDefault(); const t = tagHits()[0]; if (t && /^\s*#/.test(ui.tagq)) act.tagq(t); else document.activeElement?.blur(); return; }
  if (!e.target.matches('.todo')) return;
  e.preventDefault();
  if ($('[data-tag]', e.target)) { const l = top(), t = l.tag || ''; l.tag = ''; if (t.trim()) addTags(t); return; }
  const l = top(), n = note(l.id), text = (l.draft || '').trim(); if (!text) return;
  l.draft = ''; 
  changeNote(n.id, { plans: [...(n.plans || []), { text, done: false }] });
});
document.addEventListener('submit', async e => {
  if (!e.target.matches('.add')) return;
  e.preventDefault();
  const b = $('button', e.target), tubed = youtube(ui.link.trim()), url = tubed || weblink(ui.link.trim());
  if (b.disabled) return;
  if (!url) return toast(ui.link.trim() ? '링크 주소를 넣어주세요.' : '링크를 먼저 붙여 넣어주세요.');
  b.disabled = true; b.textContent = '넣는 중';
  try { const j = await call({ do: 'add', url, ...(tubed && ui.only.trim() ? { only: ui.only.trim() } : {}) }); ui.link = ui.only = ''; document.activeElement?.blur(); redraw(); toast(j.message); await load(); }
  catch (err) { fail(err); }
  finally { if (D) { b.disabled = false; b.textContent = '넣기'; } }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('#q,[data-note],[data-f]')) e.target.blur(); });
$('#file').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; upload(f); });
document.addEventListener('paste', e => {
  if (D && top()?.k === 'Insight') { const F = [...(e.clipboardData?.files || [])].filter(f => f.type.startsWith('image/')); if (F.length) { e.preventDefault(); shots(F); } return; }
  if (!D || !['Photo', 'Product'].includes(top()?.k)) return;
  const f = [...(e.clipboardData?.files || [])].find(f => f.type.startsWith('image/'));
  if (f) { e.preventDefault(); upload(f); }
});
async function small(f, max, q, size) { // 사진을 줄여 JPEG로 바꿉니다
  const url = URL.createObjectURL(f), img = new Image(); img.src = url;
  try { await img.decode(); } catch { throw new Error('이 사진은 읽을 수 없어요.'); }
  const r = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * r); c.height = Math.round(img.naturalHeight * r);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
  size?.push([c.width, c.height]);
  return c.toDataURL('image/jpeg', q).split(',')[1];
}
$('#shots').addEventListener('change', e => { const F = [...e.target.files]; e.target.value = ''; shots(F); });
async function shots(F) { // 캡처를 읽어 인사이트를 다시 정리합니다
  const l = top(); if (!F.length || l?.k !== 'Insight' || l.busy) return;
  if (F.length > 12) return toast('캡처는 한 번에 12장까지 넣을 수 있어요.');
  l.busy = true; draw(l); toast('캡처 ' + F.length + '장을 읽고 있어요. 30초쯤 걸려요.'); busy++; seq++;
  try {
    const images = [], sizes = []; for (const f of F) images.push(await small(f, 1400, .8, sizes));
    const { insight } = await call({ do: 'photo', id: l.id, images, sizes }, NOTE);
    if (D && note(l.id)) Object.assign(note(l.id), insight, { plans: note(l.id).plans, passed: note(l.id).passed, tags: note(l.id).tags || [] });
    toast('캡처까지 읽고 다시 정리했어요.');
  } catch (err) { fail(err); } finally { busy--; l.busy = false; if (D) { redraw(); if (top() === l) draw(l); keepCopy(); } settle(); }
}
async function upload(f) {
  const l = top(), p = item(l?.id);
  if (!f || !p) return;
  toast('사진을 올리는 중이에요.'); busy++; seq++;
  try {
    const { photo_url } = await call({ do: 'photo', id: p.id, jpeg: await small(f, 1000, .84) });
    if (item(p.id)) item(p.id).photo_url = photo_url;
    redraw(); toast('사진을 넣었어요.'); if (top() === l && l.k === 'Photo') back();
  } catch (err) { fail(err); } finally { busy--; if (D) keepCopy(); settle(); }
}

addEventListener('message', e => { // 임베드가 알려주는 높이에 맞춥니다
  if (!/^https:\/\/(www\.instagram|platform\.twitter)\.com$/.test(e.origin)) return;
  const f = [...document.querySelectorAll('.embed iframe')].find(f => f.contentWindow === e.source); if (!f) return;
  let d = e.data; try { if (typeof d === 'string') d = JSON.parse(d); } catch { return; }
  const h = d?.type === 'MEASURE' ? d.details?.height : d?.['twttr.embed']?.method === 'twttr.private.resize' ? d['twttr.embed'].params?.[0]?.height : 0;
  if (h > 100 && h < 3000) f.style.height = Math.ceil(h) + 'px';
});

// ---- 카드 넘기기: 4.5초마다 다음 장, 손을 대면 멈춥니다 ----
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const glide = () => calm.matches ? 'instant' : 'smooth'; // 움직임 줄이기를 켠 기기에서는 미끄러지지 않고 바로 바뀝니다
const spot = r => Math.round(r.scrollLeft / (r.clientWidth || 1));
const rollTo = (r, i) => r.scrollTo({ left: r.children[i].offsetLeft - r.children[0].offsetLeft, behavior: glide() });
setInterval(() => {
  const l = D && top(), r = l?.k === 'NHome' && $('.roll', l.el); if (!r || ui.held || ui.panel || document.hidden || r.children.length < 2) return;
  rollTo(r, (spot(r) + 1) % r.children.length);
}, 4500);
// PC에서는 마우스로 잡아 끌어도 넘어갑니다
let drag = null, dragged = false;
document.addEventListener('pointerdown', e => { dragged = false; const r = e.target.closest?.('.roll'); if (r && e.pointerType === 'mouse' && e.button === 0) drag = { r, x: e.clientX, left: r.scrollLeft, at: spot(r) }; });
document.addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x; if (Math.abs(d) > 6) { dragged = true; drag.r.classList.add('drag'); } if (dragged) drag.r.scrollLeft = drag.left - d; });
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, e => {
  if (!drag) return; const { r, x, at } = drag, d = e.clientX - x; drag = null; if (!dragged) return;
  rollTo(r, Math.max(0, Math.min(r.children.length - 1, at + (d < -50 ? 1 : d > 50 ? -1 : 0)))); setTimeout(() => r.classList.remove('drag'), 450);
});
document.addEventListener('dragstart', e => { if (e.target.closest?.('.roll')) e.preventDefault(); });
document.addEventListener('click', e => { if (dragged && e.target.closest?.('.roll')) { e.stopPropagation(); e.preventDefault(); } dragged = false; }, true); // 끌다가 글이 열리지 않게 합니다
for (const t of ['pointerdown', 'wheel', 'focusin']) document.addEventListener(t, e => { if (e.target.closest?.('.roll')) ui.held = true; }, { passive: true });
document.addEventListener('scroll', e => { if (e.target.matches?.('.roll')) dots(e.target.closest('.layer')); }, true);

// ---- 맨 위에서 내려오는 창 ----
let bell = { state: 'wait', key: '' }, opener = null;
function panel(v) {
  const el = $('#panel'), was = ui.panel; ui.panel = v; if (v && !was) opener = document.activeElement;
  el.hidden = !v; if (!v) { el.innerHTML = ''; if (was) opener?.focus?.({ preventScroll: true }); return; }
  const shut = '<button class="shut" data-do="shut">닫기</button>';
  if (v === 'switch') {
    const on = idea(ui.menu), card = (m, t, d, n, now) => `<button class="${m === 'NHome' ? 'b' : 'a'}" data-do="side" data-v="${m}" aria-pressed="${now}"><b>${t}</b><span>${d}</span><small>${n}</small></button>`;
    el.innerHTML = `<div class="pn" role="dialog" aria-modal="true" aria-label="화면 바꾸기"><div class="sides">${card('Home', '위시리스트', '사고 싶은<br>화장품과 선물', `화장품 ${shelf().length}개`, !on)}${card('NHome', '인사이트', '다시 보고<br>해볼 것', `글 ${live().length}개`, on)}</div>${shut}</div>`;
  } else {
    const a = D.alarm || { am: true, pm: true }, row = (k, t, d) => `<button class="alarm" role="switch" aria-checked="${a[k]}" data-do="when" data-v="${k}"><span><b>${t}</b><small>${d}</small></span><i></i></button>`;
    const say = { wait: '확인하고 있어요.', none: '홈 화면에 추가한 위시리스트 아이콘으로 열어야 알림을 받을 수 있어요.', denied: '알림이 꺼져 있어요. 아이폰 설정 > 알림 > 위시리스트에서 켜주세요.', off: '월요일부터 금요일까지 다시 볼 글을 보내드려요.', on: '월요일부터 금요일까지 다시 볼 글을 보내드려요.' }[bell.state];
    el.innerHTML = `<div class="pn" role="dialog" aria-modal="true" aria-label="평일 알림"><h2>평일 알림</h2><p>${say}</p>${bell.state === 'off' ? '<button class="main" data-do="alarmon">알림 받기</button>' : ''}${bell.state === 'on' ? row('am', '오전 8시 30분', '출근길, 오늘의 첫 번째 글') + row('pm', '오후 8시', '퇴근길, 아직 안 본 글. 다 본 날은 쉬어요') + '<button class="try" data-do="tryone">지금 한 번 받아보기</button>' : ''}${shut}</div>`;
  }
  if (!was) $('button', el)?.focus({ preventScroll: true });
}
$('#panel').addEventListener('click', e => { if (e.target === e.currentTarget) panel(''); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.panel) panel(''); });

// ---- 알림 ----
async function alarm() {
  bell.state = 'wait'; panel('alarm');
  try {
    if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) bell.state = 'none';
    else if (Notification.permission === 'denied') bell.state = 'denied';
    else {
      const reg = await navigator.serviceWorker.getRegistration(), sub = Notification.permission === 'granted' && await reg?.pushManager.getSubscription();
      if (sub) call({ do: 'on', sub: sub.toJSON() }, PUSH).catch(() => {}); // 저장소에서 빠졌으면 다시 넣습니다
      if (!sub && !bell.key) bell.key = (await call({ do: 'key' }, PUSH)).key;
      bell.state = sub ? 'on' : 'off';
    }
  } catch (e) { panel(''); return fail(e); }
  if (ui.panel === 'alarm') panel('alarm');
}
async function alarmOn(b) {
  const asked = Notification.requestPermission(); // 누른 바로 그때 물어야 합니다
  b.disabled = true; b.textContent = '켜는 중이에요';
  try {
    if (await asked !== 'granted') { bell.state = Notification.permission === 'denied' ? 'denied' : 'off'; return; }
    await navigator.serviceWorker.register('sw.js'); const reg = await navigator.serviceWorker.ready;
    const key = Uint8Array.from(atob(bell.key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    await call({ do: 'on', sub: sub.toJSON() }, PUSH); bell.state = 'on'; toast('알림을 켰어요.');
  } catch (e) { bell.state = 'off'; e.key ? fail(e) : toast('알림을 켜지 못했어요. 잠시 뒤 다시 해주세요.'); }
  finally { if (ui.panel === 'alarm') panel('alarm'); }
}
let want = ''; // 알림을 눌러 들어온 글
function goNote(id) {
  if (id) want = id;
  if (!want || !D || !menus.Home || !note(want) || leaving) return;
  const go = want; want = ''; panel('');
  if (top().k === 'Insight' && top().id === go) return;
  const f = () => { act.menu('NHome'); open('Insight', go); };
  if (stack.length) { leaving = true; after = f; history.go(-stack.length); } else f();
}
navigator.serviceWorker?.addEventListener('message', e => { if (typeof e.data?.note === 'string') { goNote(e.data.note); if (want) refresh(); } });

// ---- 시작 ----
function login(msg) {
  try { localStorage.removeItem('copy'); } catch { /* 지울 것이 없습니다 */ }
  D = null; stack.splice(0).forEach(l => l.el.remove()); for (const k in menus) { menus[k].el.remove(); delete menus[k]; }
  root.innerHTML = `<form class="layer"><div class="scroll" style="padding-top:calc(96px + var(--top))"><h1 class="big">내 위시리스트를 열게요</h1><p class="src">단축어에 넣은 암호를 적어주세요. 이 기기에서는 한 번만 적으면 돼요.</p><input type="text" name="username" autocomplete="username" value="wishlist" hidden><label class="lab" for="pw">암호</label><input class="field" id="pw" type="password" autocomplete="current-password" required><p class="hint" role="alert" style="color:#B3261E;font-size:14px">${esc(msg)}</p></div><div class="foot"><button class="main">열기</button></div></form>`;
  $('form').onsubmit = e => { e.preventDefault(); mem.k = $('#pw').value.trim(); start(); };
}
const enter = d => { root.innerHTML = ''; D = d; menus.Home = layer('Home'); ui.menu = 'Home'; draw(menus.Home); let side = ''; try { side = localStorage.getItem('side'); } catch { /* 위시리스트로 엽니다 */ } if (side === 'NHome') act.menu('NHome'); else show(); goNote(); };
async function start() {
  if (!mem.k) return login('');
  let copy = null; try { copy = JSON.parse(localStorage.getItem('copy')); } catch { /* 없으면 새로 읽습니다 */ }
  if (copy?.items && copy?.saves && !$('form')) { enter(copy); return refresh(); } // 지난번 모습으로 바로 열고, 새 자료는 뒤에서 읽습니다
  if (!$('form')) root.innerHTML = '<div class="layer"><div class="scroll"><p class="src">불러오는 중이에요.</p></div></div>'; else $('form .main').textContent = '여는 중이에요';
  try { enter(await call({ do: 'list' })); keepCopy(); }
  catch (e) {
    if (e.key) { mem.k = ''; return login(e.message); }
    root.innerHTML = `<div class="layer"><div class="scroll"><h1>${esc(e.message)}</h1><button class="main" style="margin-top:22px" id="again">다시 열기</button></div></div>`; $('#again').onclick = start;
  }
}
const refresh = () => { if (D && !document.hidden) load().then(() => goNote()).catch(e => { if (e.key) fail(e); }); };
document.addEventListener('visibilitychange', refresh);
let nudged = Date.now();
setInterval(() => {
  const slow = D?.saves.filter(s => s.status === 'working') || [];
  const soon = D?.items.some(p => p.picked && !p.photo_url && save(p.save_id)?.wants && Date.now() - Date.parse(p.created_at) < 600000); // 바로 담은 제품의 사진이 들어오는 중입니다
  if (!(slow.length || soon) || document.hidden) return;
  if (slow.length && Date.now() - nudged > 150000) { nudged = Date.now(); call({ do: 'add', url: slow[slow.length - 1].url, again: true }).catch(() => {}); } // 읽다가 멈춘 영상이 있으면 이어서 읽게 합니다
  refresh();
}, 15000);
ui.link = /^#add=(.+)/.test(location.hash) ? (() => { try { return youtube(decodeURIComponent(location.hash.slice(5))) || ''; } catch { return ''; } })() : ''; // 즐겨찾기 버튼으로 온 링크
want = new URLSearchParams(location.search).get('note') || '';
history.replaceState({ n: 0 }, '', location.pathname);
start();
