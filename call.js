'use strict';
/** ส่งคำสั่งไปฐานข้อมูล ใช้ text/plain เพราะ Google ไม่รับการถามสิทธิ์ล่วงหน้าของเบราว์เซอร์ */
async function call(action, payload, token) {
  if (!/^https?:\/\//.test(window.CANTEEN_API || '')) throw Object.assign(new Error('ยังไม่ได้เชื่อมฐานข้อมูล ให้ผู้ดูแลใส่ลิงก์ในไฟล์ config.js'), { code: 'SETUP' });
  let t; try { const r = await fetch(window.CANTEEN_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, payload: payload || {}, token: token || '' }), credentials: 'omit' }); t = await r.text(); } catch (e) { throw new Error('เชื่อมต่อไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองใหม่'); }
  let r; try { r = JSON.parse(t); } catch (e) { throw new Error('ฐานข้อมูลยังไม่เปิดให้เว็บนี้เรียกใช้ ให้ผู้ดูแลตรวจการ Deploy'); } if (r.ok) return r.data; throw Object.assign(new Error(r.error), { code: r.code });
}
