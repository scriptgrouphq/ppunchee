// اللغة: t(عربي، إنكليزي) للنصوص، وv() للقيم المخزّنة بالعربي مثل الألوان والمحافظات
export const X = { v: 'ar' }; try { if (localStorage.getItem('pp-lang') == 'en') X.v = 'en'; } catch {}
export const t = (a, e) => X.v == 'ar' ? a : e, rtl = () => X.v == 'ar', S1 = () => rtl() ? 1 : -1;
const V = { 'أسود': 'Black', 'رمادي': 'Grey', 'رمادي داكن': 'Dark grey', 'أبيض': 'White', 'زيتي': 'Olive', 'بيج': 'Beige', 'بني': 'Brown', 'أحمر': 'Red', 'كحلي': 'Navy', 'أسود وأحمر': 'Black & red', 'أسود وأزرق': 'Black & blue', 'أبيض وأحمر': 'White & red', 'أبيض وأسود': 'White & black', 'أبيض وأزرق': 'White & blue',
  'شوكولا': 'Chocolate', 'فانيلا': 'Vanilla', 'فراولة': 'Strawberry', 'كوكيز': 'Cookies', 'توت': 'Berry', 'ليمون': 'Lemon', 'بدون نكهة': 'Unflavoured', 'اللون': 'Colour', 'المقاس': 'Size', 'النكهة': 'Flavour', 'النوع': 'Type', 'الحجم': 'Weight',
  'حلب': 'Aleppo', 'اللاذقية': 'Latakia', 'دمشق وريفها': 'Damascus and Rif', 'دمشق': 'Damascus', 'ريف دمشق': 'Rif Dimashq', 'حمص': 'Homs', 'حماة': 'Hama', 'طرطوس': 'Tartus', 'السويداء': 'As-Suwayda', 'درعا': 'Daraa', 'إدلب': 'Idlib', 'ادلب': 'Idlib', 'دير الزور': 'Deir ez-Zor', 'الرقة': 'Raqqa', 'الحسكة': 'Al-Hasakah', 'القنيطرة': 'Quneitra', 'منطقة أخرى': 'Other area', 'توصيل': 'Delivery', 'استلام من المركز': 'Pick up' };
export const v = s => rtl() ? s : V[s] || String(s).replace(/^(\S+) \((.+)\)$/, (m, a, b) => `${V[a] || a} (${b == 'القطعة الأولى' ? 'item 1' : b == 'القطعة الثانية' ? 'item 2' : b})`);
const UN = [['مغنيزيوم', 'magnesium'], ['كيلو غرام', 'kg'], ['كيلو', 'kg'], ['كغ', 'kg'], ['غرام', 'g'], ['غ', 'g'], ['كبسولة', 'capsules'], ['قرص', 'tablets'], ['حبة', 'tablets'], ['جرعة', 'servings'], ['ظرف', 'packs'], ['سكوب', 'scoops'], ['حجم توفيري', 'value size'], ['فيتامين', 'vitamin'], ['زنك', 'zinc'], ['لتر', 'L'], ['متر', 'm']];
export const unit = s => rtl() || !s ? s : UN.reduce((a, [x, y]) => a.replaceAll(x, y), s).replaceAll('،', ',');
export const nm = p => t(p.n, p.e || p.n), ds = p => t(p.d || p.s || '', p.de || p.d || p.s || '');
export const sw = () => `<button type="button" class="lang" data-lang aria-label="${t('Switch to English', 'التبديل إلى العربية')}"><i></i><span>ع</span><span>EN</span></button>`;
export function dom(r = document) {
  const h = document.documentElement; h.lang = X.v; h.dir = rtl() ? 'rtl' : 'ltr';
  r.querySelectorAll('[data-e]').forEach(e => { e.dataset.a ??= e.textContent; e.textContent = t(e.dataset.a, e.dataset.e); }); r.querySelectorAll('[data-el]').forEach(e => { e.dataset.al ??= e.getAttribute('aria-label'); e.setAttribute('aria-label', t(e.dataset.al, e.dataset.el)); });
}
// تبديل اللغة كشريحة عرض: الصفحة تصغر وتنزلق وتدخل اللغة الثانية مكانها
export function swap(run) {
  X.v = rtl() ? 'en' : 'ar'; try { localStorage.setItem('pp-lang', X.v); } catch {} const h = document.documentElement; h.style.setProperty('--d', S1()); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (calm || !document.startViewTransition) { run(); if (!calm) document.body.animate([{ opacity: 0, transform: `translateX(${-S1() * 60}px)` }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished.then(a => a.cancel()); return; }
  h.classList.add('sliding'); const tr = document.startViewTransition(run); tr.finished.finally(() => h.classList.remove('sliding'));
}
