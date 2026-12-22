// ثوابت المتجر والأيقونات. المنتجات نفسها في cat.js، والسعر بالدولار دائماً.
export { BASE, CENTERS } from './cat.js';
export const SZ = ['M', 'L', 'XL', 'XXL'];
const duo = (a, b) => `linear-gradient(120deg,${a} 50%,${b} 50%)`;
export const COL = { 'أسود': '#17171a', 'رمادي': '#a3a3a3', 'رمادي داكن': '#55555a', 'أبيض': '#ffffff', 'زيتي': '#59653a', 'بيج': '#d6c09a', 'بني': '#6a4636', 'أحمر': '#dc0a2b', 'كحلي': '#1d2b4f', 'أسود وأحمر': duo('#17171a', '#e2182f'), 'أسود وأزرق': duo('#17171a', '#2289ee'), 'أبيض وأحمر': duo('#fff', '#e2182f'), 'أبيض وأسود': duo('#fff', '#17171a'), 'أبيض وأزرق': duo('#fff', '#2289ee') };
export const FLV = { 'شوكولا': '#5b3524', 'فانيلا': '#f0dfb0', 'فراولة': '#e8506a', 'كوكيز': '#b98a5a', 'توت': '#5a3a8a', 'ليمون': '#e5d043', 'بدون نكهة': '#e9e9ec' };
export const DEP = {
  supplements: { t: 'المكملات', e: 'Supplements', ic: 'arm', c: ['بروتين', 'كرياتين', 'ماس غينر', 'طاقة', 'أمينو', 'فيتامينات', 'كولاجين', 'حوارق دهون'], ce: ['Protein', 'Creatine', 'Mass gainers', 'Pre-workout', 'Amino', 'Vitamins', 'Collagen', 'Fat burners'], ci: ['tub', 'scoop', 'kettle', 'bolt', 'mol', 'pill', 'drop', 'flame'] },
  clothes: { t: 'الملابس', e: 'Clothing', ic: 'wear', c: ['بلايز', 'شورتات', 'بناطيل', 'جاكيتات', 'أطقم وباقات'], ce: ['Tops', 'Shorts', 'Trousers', 'Jackets', 'Sets & bundles'], ci: ['tee', 'short', 'pants', 'jacket', 'hanger'] },
  gear: { t: 'الأدوات', e: 'Gear', ic: 'bagi', c: ['ملاكمة', 'MMA', 'شيكرات ومطرات', 'أحزمة ودعم'], ce: ['Boxing', 'MMA', 'Shakers & bottles', 'Straps & support'], ci: ['glove', 'fist', 'shaker', 'strap'] }
};
export const PACKS = { b_gym: { n: 'سيت النادي', e: 'Gym set', two: ['C01', 'C06'], usd: 30, on: true }, b_body: { n: 'بادي جيم شارك', e: 'Gymshark body set', two: ['C01', 'C02'], usd: 30, on: true } };
export const GOV = ['حلب', 'اللاذقية', 'دمشق وريفها', 'حمص', 'حماة', 'طرطوس', 'السويداء', 'درعا', 'منطقة أخرى'];
const I = {
  pill: '<rect x="3" y="11" width="26" height="10" rx="5" transform="rotate(-40 16 16)"/><path d="m12.800 12.200 6.400 7.600"/>',
  drop: '<path d="M16 4c5 6 8 10 8 14.500a8 8 0 0 1-16 0C8 14 11 10 16 4zM12 19a4 4 0 0 0 4 4"/>',
  flame: '<path d="M16 3c1 5 8 8 8 16a8 8 0 0 1-16 0c0-4 2-6 3-9 2 1 3 3 3 5 2-3 3-7 2-12z"/>',
  short: '<path d="M7 6h18l3 17-9 2-3-9-3 9-9-2zM7 11h18"/>',
  jacket: '<path d="M12 4 6 7 3 20l4 1 1-6v13h16V15l1 6 4-1-3-13-6-3-4 4zM16 8v20"/>',
  strap: '<circle cx="10" cy="16" r="6"/><circle cx="23" cy="16" r="5"/><path d="M15 13c2 2 3 4 4 6M15 19c2-2 3-4 4-6"/>',
  sort: '<path d="M5 9h22M9 16h14M13 23h6"/>', down: '<path d="m9 13 7 7 7-7"/>',
  all: '<rect x="4" y="4" width="10" height="10" rx="3"/><rect x="18" y="4" width="10" height="10" rx="3"/><rect x="4" y="18" width="10" height="10" rx="3"/><rect x="18" y="18" width="10" height="10" rx="3"/>',
  tub: '<path d="M8 10h16v15a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3zM7 4h18v6H7zM8 16h16M8 22h16"/>',
  scoop: '<path d="M3 14h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 16l12-6M7 9v.01M11 6v.01M14 10v.01"/>',
  kettle: '<path d="M10.500 13C8 8.500 11 4 16 4s8 4.500 5.500 9M9 13h14l3.500 8A5 5 0 0 1 22 28H10a5 5 0 0 1-4.500-7z"/>',
  bolt: '<path d="M18 3 6 18h9l-1 11 12-15h-9z"/>',
  mol: '<circle cx="8" cy="10" r="4"/><circle cx="24" cy="8" r="4"/><circle cx="17" cy="24" r="5"/><path d="m12 9.500 8-1M10 13.500l4.500 6M22.500 12 19 19"/>',
  tee: '<path d="M11 4 3 9l3 6 4-2v15h12V13l4 2 3-6-8-5a5 5 0 0 1-10 0z"/>',
  pants: '<path d="M8 4h16l2 24h-7l-3-14-3 14H6zM8 10h16"/>',
  hanger: '<path d="M13 8a3 3 0 1 1 3 3v2l12 8.500a2 2 0 0 1-1.200 3.500H5.200A2 2 0 0 1 4 21.500L16 13"/>',
  glove: '<path d="M9 21v-3c-3-1.500-4-4-4-6.500C5 7 8.500 4 13 4h5c5 0 9 3.500 9 8v4c0 2.500-1.500 4-3 5M9 21h15v7H9zM5.500 14c2-3 8-3 8 1h4"/>',
  fist: '<path d="M7 15V9.500a2.300 2.300 0 0 1 4.600 0 2.300 2.300 0 0 1 4.600 0 2.300 2.300 0 0 1 4.600 0 2.300 2.300 0 0 1 4.600.500V18a6 6 0 0 1-6 6h-6a6.500 6.500 0 0 1-6.400-6.500zM11.600 9.500V14M16.200 9.500V14M20.800 9.500V14M9 29h14"/>',
  shaker: '<path d="M9 12h14l-2 16H11zM7 7h18v5H7zM12 7V3h7M11 19h10"/>',
  bag: '<path d="M6 11h20l-1.500 17h-17zM11 14V9a5 5 0 0 1 10 0v5"/>', find: '<circle cx="14" cy="14" r="9"/><path d="m21 21 7 7"/>', x: '<path d="m7 7 18 18M25 7 7 25"/>', plus: '<path d="M16 6v20M6 16h20"/>', next: '<path d="M20 6 10 16l10 10"/>', prev: '<path d="m12 6 10 10-10 10"/>', check: '<path d="m6 17 7 7L26 9"/>', arrow: '<path d="M27 16H5m9-9-9 9 9 9"/>', strip: '<rect x="10" y="5" width="12" height="22" rx="3"/><path d="M4 9v14M28 9v14"/>', home: '<path d="M5 14 16 5l11 9v13H5zM13 27v-8h6v8"/>', pct: '<path d="M25 7 7 25"/><circle cx="9.500" cy="9.500" r="3.500"/><circle cx="22.500" cy="22.500" r="3.500"/>', star: '<path d="m16 4 3.700 7.700 8.300 1.200-6 5.900 1.400 8.400L16 23.200l-7.400 4 1.400-8.400-6-5.900 8.300-1.200z"/>', tag: '<path d="M4 5h11l13 13-10 10L4 15zM10 10.500v.01"/>'
};
export const svg = k => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k] || ''}</svg>`;
export const pic = k => `<i class="mk ${k}" aria-hidden="true"></i>`;
export const NORTH = '<svg viewBox="106 104 240 264" fill="currentColor" aria-hidden="true"><path d="M111 158 292 311v52L155 250v95l-44-37zM155 109l136 109v59h6V127l43 34v166L156 175z"/></svg>';
