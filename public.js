'use strict';
{

const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg'); let DATA = { site: 'โรงอาหาร', updated: '', shops: [], announcements: [] };
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const DOW = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'], DAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
const dl = d => new Date(d + 'T12:00').toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const add = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const bkk = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 16).replace('T', ' ');
function plan(s, d) { const x = s.dates[d], w = new Date(d + 'T00:00:00Z').getUTCDay(), h = x ? x.h : s.week[w], [from, to] = h ? h.split('-') : []; return { open: !!h, from, to, note: x ? x.n : '' }; }
const dayOf = d => ({ site: DATA.site, date: d, today: bkk().slice(0, 10), now: bkk(), shops: DATA.shops.map(s => ({ ...s, day: plan(s, d), prev: plan(s, add(d, -1)) })), announcements: DATA.announcements.filter(a => a.from <= d && a.to >= d) });
/* ============================ เว็บสาธารณะ ============================ */
let pub = null, pcat = '', pq = '', imgs = {}, pt0 = 0;
const BOWL = '<svg viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M8 36h56c0 14-9 24-20 26H28C17 60 8 50 8 36Z" fill="#fff"/><path d="M24 26c-4-5 4-7 0-13M36 26c-4-5 4-7 0-13M48 26c-4-5 4-7 0-13"/></svg>';
/** สถานะรายวัน: ไม่แสดงเวลาเปิด-ปิด */
function state(s) { const w = pub.date === pub.today ? 'วันนี้' : ''; return s.day.open ? { open: true, label: 'เปิด' + w, cls: 'ok' } : { open: false, label: 'ปิด' + w, cls: 'bad' }; }
const price = s => s.min && s.max && s.min !== s.max ? s.min + '-' + s.max + ' บาท' : s.min || s.max ? (s.min || s.max) + ' บาท' : '';
let pst = '';
function publicPage(date) {
  if (date && !/^\d{4}-\d\d-\d\d$/.test(date)) return; pub = dayOf(date || bkk().slice(0, 10)); pt0 = Date.now(); const t = pub.date === pub.today;
  app.innerHTML = `<div class="pub"><header><div class="row sp"><h2>${esc(pub.site)}</h2><a class="btn" href="admin.html">เข้าสู่ระบบ</a></div><h1 class="big">${t ? '' : 'ข้อมูล'}${esc(dl(pub.date))}</h1><div class="kpis" id="pk"></div></header><main>${pub.announcements.map(a => `<div class="ann ${esc(a.type)}"><b>${esc(a.title)}</b>${a.shop ? ` <span class="sm">(${esc(a.shop)})</span>` : ''}${a.body ? `<div>${esc(a.body)}</div>` : ''}</div>`).join('')}<div class="dash"><section><h2>ประเภทอาหาร</h2><div id="pc"></div></section><section><h2>ค้นหา</h2><label class="sm" for="pq">ชื่อร้านหรือเมนู</label><input id="pq" type="search" value="${esc(pq)}" placeholder="เช่น ก๋วยเตี๋ยว"><label class="sm" for="pd" style="display:block;margin-top:12px">ดูวันอื่น</label><div class="dnav"><button class="btn" data-a="pday" data-x="${add(pub.date, -1)}" aria-label="วันก่อนหน้า">‹</button><input id="pd" type="date" value="${pub.date}"><button class="btn" data-a="pday" data-x="${add(pub.date, 1)}" aria-label="วันถัดไป">›</button>${t ? '' : '<button class="btn" data-a="pday" data-x="">วันนี้</button>'}</div></section></div><div id="pl"></div><p class="mut sm" style="margin-top:28px">${DATA.updated ? 'ข้อมูลร้านอัปเดตเมื่อ ' + esc(DATA.updated) : ''}</p></main></div>`;
  pubList();
}
function pubList() {
  if (!pub || !$('#pl')) return; const A = pub.shops.map(s => ({ s, z: state(s) })), n = A.filter(a => a.z.open).length, cat = {}; A.forEach(({ s, z }) => { const c = cat[s.category] = cat[s.category] || { n: 0, o: 0 }; c.n++; if (z.open) c.o++; });
  const pr = A.filter(a => a.z.open).map(a => Number(a.s.min || a.s.max)).filter(x => x > 0), day = pub.date === pub.today ? 'วันนี้' : 'วันนั้น';
  $('#pk').innerHTML = [['', A.length, 'ร้านทั้งหมด'], ['open', n, 'เปิด' + day], ['shut', A.length - n, 'ปิด' + day]].map(([k, v, l]) => `<button data-a="pst" data-x="${k}" aria-pressed="${pst === k}"><b>${v}</b>${l}</button>`).join('') + (pr.length ? `<div><b>${Math.min(...pr)}</b>ราคาเริ่มต้น (บาท)</div>` : '');
  const mx = Math.max(1, ...Object.values(cat).map(c => c.n)); $('#pc').innerHTML = Object.keys(cat).sort((a, b) => cat[b].n - cat[a].n).map(c => `<button class="cb" data-a="pcat" data-x="${esc(c)}" aria-pressed="${pcat === c}"><span>${esc(c)}</span><i><em style="width:${cat[c].n / mx * 100}%"></em></i><span>เปิด ${cat[c].o}/${cat[c].n}</span></button>`).join('') || '<p class="mut">ยังไม่มีข้อมูลร้าน</p>';
  const q = pq.trim().toLowerCase(), F = A.filter(a => (!pcat || a.s.category === pcat) && (!pst || a.z.open === (pst === 'open')) && (!q || (a.s.name + ' ' + a.s.menu + ' ' + a.s.category).toLowerCase().includes(q)));
  const card = ({ s, z }) => `<article class="card ${z.open ? '' : 'shut'}"><div class="pic">${s.photo ? `<img src="${esc(s.photo)}" alt="">` : BOWL}<span class="b ${z.cls}">${z.label}</span>${s.logo ? `<img class="logo" src="${esc(s.logo)}" alt="">` : ''}</div><div class="in"><h3>${esc(s.name)}</h3>${price(s) ? `<div class="hrs">${esc(price(s))}</div>` : ''}${s.day.note ? `<div style="color:var(--bad)">${esc(s.day.note)}</div>` : ''}<div>${esc(s.menu)}</div><div class="mut sm">${esc([s.category, s.location, s.stall ? 'ล็อก ' + s.stall : ''].filter(String).join(' · '))}</div></div></article>`;
  const sec = (t, L) => L.length ? `<div class="sec"><h2>${t}</h2><span class="mut">${L.length} ร้าน</span></div><div class="cards">${L.map(card).join('')}</div>` : '', on = pcat || pst || q;
  $('#pl').innerHTML = (on ? `<div class="row" style="margin-top:18px"><button class="btn" data-a="pclr">แสดงทุกร้าน</button></div>` : '') + (sec('ร้านที่เปิด', F.filter(a => a.z.open)) + sec('ร้านที่ปิด', F.filter(a => !a.z.open)) || `<div class="empty">${pub.shops.length ? 'ไม่พบร้านที่ค้นหา' : 'ยังไม่มีข้อมูลร้าน'}</div>`);
}

const A = { pday: x => publicPage(x), pcat(x) { pcat = pcat === x ? '' : x; pubList(); }, pst(x) { pst = x; pubList(); }, pclr() { pcat = pst = pq = ''; $('#pq').value = ''; pubList(); }, shut() { dlg.close(); } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.x, b); });
document.addEventListener('input', e => { if (e.target.id === 'pq') { pq = e.target.value; pubList(); } });
document.addEventListener('change', e => { if (e.target.id === 'pd' && e.target.value) publicPage(e.target.value); });
setInterval(() => { if (!document.hidden && !dlg.open && pub.date === pub.today && bkk().slice(0, 10) !== pub.today) publicPage(); }, 60000);
const pics = {};
async function refresh(first) {
  try {
    const d = await call('public.data', {}); d.updated = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.'; d.shops.forEach(s => Object.assign(s, pics[s.id])); DATA = d; if (first) publicPage(); else { pub.shops = dayOf(pub.date).shops; pub.announcements = dayOf(pub.date).announcements; pubList(); }
    const need = d.shops.filter(s => s.img && !pics[s.id]).map(s => s.id);
    for (let i = 0; i < need.length; i += 6) { const r = await call('public.images', { ids: need.slice(i, i + 6) }); Object.assign(pics, r); DATA.shops.forEach(s => Object.assign(s, pics[s.id])); pub.shops = dayOf(pub.date).shops; pubList(); }
  } catch (e) { if (first) app.innerHTML = '<div class="boot"><p>' + esc(e.message) + '</p><p><a href="./">ลองอีกครั้ง</a></p></div>'; }
}
setInterval(() => { if (!document.hidden && pub) refresh(); }, 300000);
refresh(true);
}
