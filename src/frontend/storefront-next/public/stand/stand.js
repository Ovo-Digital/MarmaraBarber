/* Barber Marmara × Rossmann · 3D stand
   Olculer (cm) "6 RAFLI STAND.pdf" kesim dosyasindan: sirt 50 × 180 (ustteki 30 cm alinlik), yan panel 33,7 derin × 150,
   6 raf 31 cm derin, onde 5 cm dudak, raf tabanlari yerden 10 / 33,1 / 56,3 / 79,5 / 102,6 / 125,8 cm. */
(async () => {
const {THREE, RoomEnvironment, RoundedBoxGeometry} = window.__THREEKIT;
const Q = new URLSearchParams(location.search);
const TEKNIK = Q.has('teknik');
const stage = document.getElementById('stage'), cv = document.getElementById('cv');

// ---------------- olculer ----------------
const W = 50, D = 33.7, T = .5, HS = 150, HT = 180, SD = 31, LIP = 5;
const SB = [125.8, 102.6, 79.5, 56.3, 33.1, 10.0];           // raf tabanlari, ustten alta
const Z0 = -D / 2 + T, Z1 = Z0 + SD;                          // raf arka / on
const RH = {2: 6.5, 3: 7};                                    // kolonya tester tablalari: arka kademe yuksekligi

// ---------------- urunler ----------------
const P = {
 cosmic:  {n:'Cosmic', s:'Wax · Kremsi', full:'Barber Wax Cosmic · Kremsi', m:'tin', tx:'wax-cosmic', k:'tin', size:'100 mL', price:179, c:'#ff2d8a', st:'Raf 1 · Wax', stock:8,
           d:'Kozmik seri teneke wax ailesinin pembe kapaklısı. Kremsi formül, gün boyu kontrol.'},
 space:   {n:'Space', s:'Wax · Mat', full:'Barber Wax Space · Mat', m:'tin', tx:'wax-space', k:'tin', size:'100 mL', price:179, c:'#ffc21a', st:'Raf 1 · Wax', stock:8,
           d:'Kozmik seri teneke wax ailesinin sarı kapaklısı. Mat formül, gün boyu kontrol.'},
 rocket:  {n:'Rocket', s:'Wax · Parlak', full:'Barber Wax Rocket · Parlak', m:'tin', tx:'wax-rocket', k:'tin', size:'100 mL', price:179, c:'#ff3b2f', st:'Raf 1 · Wax', stock:8,
           d:'Kozmik seri teneke wax ailesinin kırmızı kapaklısı. Parlak formül, gün boyu kontrol.'},
 punisher:{n:'Punisher', s:'Pudra wax', full:'Powder Wax Punisher', m:'box', tx:'powder-punisher', dim:[4.35,4.35,11.85], k:'box', h:11.85, size:'20 g', price:120, c:'#ff2a3d', st:'Raf 2 · Pudra Wax', stock:10,
           d:'Kökten hacim veren pudra wax. Hafif, iz bırakmayan doku.'},
 revenge: {n:'Revenge', s:'Pudra wax', full:'Powder Wax Revenge', m:'box', tx:'powder-revenge', dim:[4.35,4.35,11.85], k:'box', h:11.85, size:'20 g', price:120, c:'#7be33a', st:'Raf 2 · Pudra Wax', stock:10,
           d:'Kökten hacim veren pudra wax; farklı koku ve formül.'},
 curly:   {n:'Curly', s:'Krem', full:'Barber Curly Cream', m:'fl', fp:'cream-curly', k:'bot', h:17.5, size:'100 mL', price:160, c:'#22d3e6', st:'Raf 3 · Kremler', stock:12,
           d:'Bukle belirginleştirici krem. Dalgalı ve kıvırcık saçlar için.'},
 styler:  {n:'Styler', s:'Krem', full:'Barber Styler Cream', m:'fl', fp:'cream-styler', k:'bot', h:17.5, size:'100 mL', price:160, c:'#b8f23c', st:'Raf 3 · Kremler', stock:12,
           d:'Şekillendirici krem. Doğal görünümlü, günlük şekillendirme.'},
 seasalt: {n:'Sea Salt', s:'Deniz suyu', full:'Sea Salt Poseidon Spray', m:'fl', fp:'sea-salt', k:'bot', h:16.5, size:'200 mL', price:140, c:'#2f7cff', st:'Raf 4 · Deniz Suyu Spreyi', stock:20,
           d:'Deniz tuzlu sprey: doku ve doğal dağınık görünüm.'},
 keratin: {n:'Keratin', s:'Fön suyu', full:'Two Phase Conditioner Keratin No.1', m:'fl', fp:'keratin', k:'bot', h:19.2, size:'250 mL', price:160, c:'#8b5cff', st:'Raf 5 · Saç Bakım ve Şekillendirme', stock:10,
           d:'Çift fazlı fön suyu. Kolay tarama, parlaklık ve yumuşaklık.'},
 collagen:{n:'Collagen', s:'Fön suyu', full:'Two Phase Conditioner Collagen', m:'fl', fp:'collagen', k:'bot', h:19.2, size:'250 mL', price:160, c:'#3c7dff', st:'Raf 5 · Saç Bakım ve Şekillendirme', stock:10,
           d:'Çift fazlı fön suyu, kolajenli. Dolgun ve canlı görünüm.'},
 no16:    {n:'No.16', s:'Saç spreyi', full:'No.16 Hair Spray', m:'fl', fp:'no16', k:'bot', h:21.5, size:'400 mL', price:140, c:'#ff4fb0', st:'Raf 6 · Saç Spreyi', stock:16,
           d:'Şekillendirmeyi tamamlayan sabitleyici aerosol sprey.'},
};
// isimler Volkan/continus baski dosyalarindan (renk -> seri adi)
const CONT = [['turkuaz','Urban Code','#22d3e6'],['mor','Midnight Rebel','#8b5cff'],['mavi','Nitro Rush','#2f7cff'],['kirmizi','Off-Grid','#ff3b2f'],['turuncu','Iron Grip','#ff8a1f'],['lime','Hype Drop','#b8f23c']];
CONT.forEach(([k,n,c],i)=>{
  P['c-'+k] = {n:'Continuous', s:n, full:'Continuous After Shave Cologne · '+n, m:'fl', fp:'cont-foto-'+k, k:'bot', h:24, size:'500 mL', price:155, c, st:'Raf 1-2 · Continuous', stock:10,
               d:'Continuous After Shave Cologne; her renk ayrı koku. Tetikli sprey şişe.'};
  P['t-'+k] = {...P['c-'+k], h:15, size:'Tester', price:0, tst:1, s:n+' · tester', st:'Raf 3 · Tester tablası', stock:1, d:'Kokunu keşfet: iki kademede üçer mini tester, yanında koku deneme kâğıtları.'};
});
const EDP = [['black-out','Black Out'],['i-wanna-thank-me','I Wanna Thank Me'],['hangover','Hangover'],['game-changer','Game Changer'],['impossible','Impossible'],
             ['never-quit','Never Quit'],['off-the-record','Off The Record'],['offline','Offline'],['overdose','Overdose'],['obsessed','Obsessed']];
EDP.forEach(([k,n],i)=>{
  P['e-'+k] = {n, s:'Eau de Parfum', full:n+' · Eau de Parfum', m:'box', tx:'edp-'+k, dim:[6.6,5.75,12.5], k:'box', h:12.5, size:'100 mL', price:245, c:'#ff8a1f', st:'Raf '+(i<5?5:6)+' · Parfüm', stock:4,
               d:'Barber Marmara Eau de Parfum. Satış rafında kutulu teşhir.'+' 12 adede 1 adet 50 mL tester.'};
  P['p-'+k] = {...P['e-'+k], m:'fl', fp:'edp-'+k+'-sise', k:'bot', h:8.8, size:'50 mL', price:0, tst:1, s:'Parfüm tester', st:'Raf 4 · Parfüm tester tablası', stock:1, d:'50 mL deneme şişesi; satış kutusu alt raflarda.'};   // 100 mL sisenin 50 mL boyu: 11,1 × 0,79
});

// standlar: raf basina etiket + seritler [urun, x, derinlik adedi]
const STANDS = {
 sac: {k:'Saç bakım standı', h:'Rafta sokak <span>ruhu</span>', p:'Rossmann mağazaları için 6 raflı karton stand. Gerçek ölçülerde; çevirmek için sürükle, ürüne dokun.',
       sub:'SAÇ BAKIM & ŞEKİLLENDİRME', c:'#ff2d8a', n:124, pal:['#ff2d8a','#ffd21a','#22d3e6','#b8f23c','#ff8a1f','#8b5cff'],
       raf:[['WAX',[['cosmic',-15.5,3],['space',0,3],['rocket',15.5,3]]],          // sira: Esra'nin stand gorseli
            ['PUDRA WAX',[['punisher',-17,5],['punisher',-6,5],['revenge',6,5],['revenge',17,5]]],
            ['KREMLER',[['curly',-17,6],['curly',-6,6],['styler',6,6],['styler',17,6]]],
            ['DENİZ SUYU SPREYİ',[['seasalt',-17.5,5],['seasalt',-6,5],['seasalt',6,5],['seasalt',17.5,5]]],
            ['SAÇ BAKIM VE ŞEKİLLENDİRME',[['keratin',-17.5,5],['keratin',-6,5],['collagen',6,5],['collagen',17.5,5]]],
            ['SAÇ SPREYİ',[['no16',-18,4],['no16',-6,4],['no16',6,4],['no16',18,4]]]]},
 kol: {k:'Kolonya & parfüm standı', h:'16 koku <span>tek stand</span>', p:'6 Continuous kolonya, 10 Eau de Parfum ve 16 tester. Ürüne dokun, kokunun hikâyesini gör.',
       sub:'KOLONYA & PARFÜM', c:'#22d3e6', n:100, pal:['#22d3e6','#ff2d8a','#8b5cff','#2f7cff','#b8f23c','#ff8a1f'],
       raf:[['CONTINUOUS KOLONYA',CONT.map(([k],i)=>['c-'+k,-19.6+i*8,5])],     // Esra: 1. kat 6 on yuz x 5
            ['CONTINUOUS KOLONYA',CONT.map(([k],i)=>['c-'+k,-19.6+i*8,5])],     // 2. kat 6 on yuz x 5
            ['6 CONTINUOUS TESTER',CONT.map(([k],i)=>['t-'+k,i<3?-13+i*13:-16+(i-3)*13,1,i<3?1:0])],   // kokunu kesfet: arka kademe 3, on kademe 3
            ['10 PARFÜM TESTER',EDP.map(([k],i)=>['p-'+k,-19+(i%5)*9.5,1,i<5?1:0])],
            ['PARFÜM',EDP.slice(0,5).map(([k],i)=>['e-'+k,-19.2+i*9.6,4])],
            ['PARFÜM',EDP.slice(5).map(([k],i)=>['e-'+k,-19.2+i*9.6,4])]]},
};

// ---------------- yardimcilar ----------------
const AS = p => (window.__A && window.__A[p]) || p;   // tek dosya surumunde gomulu varliklar
const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = AS(src); });
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
await Promise.all([new FontFace('Sedg','url(/stand/assets/font/SedgwickAveDisplay-Regular.ttf)'), new FontFace('Bebas','url(/stand/assets/font/BebasNeue-Regular.ttf)'),
  new FontFace('Barlow','url(/stand/assets/font/BarlowCondensed-SemiBold.ttf)',{weight:'600'})].map(f => f.load().then(x => document.fonts.add(x)).catch(()=>{})));
const LOGO = await img('/stand/assets/u/barber-logo.webp');
// urun dokulari: Volkan/ klasorundeki baski PDF'lerinden cikarildi (/stand/assets/t)
const TIM = {};
const dokular = p => p.m === 'foto' || p.m === 'fl' ? [] : p.m === 'tin' ? [p.tx + '-yan', p.tx + '-alt'] : p.m === 'box' ? ['on','arka','sol','sag','ust','alt'].map(f => p.tx + '-' + f) : [p.tx];
await Promise.all([...new Set(Object.values(P).flatMap(dokular))].map(async k => TIM[k] = await img('/stand/assets/t/' + k + '.webp')));
const PROF = window.__PROF || await (await fetch('/stand/assets/u/prof.json')).json();   // dekupe silueti (prof.py)
const FIM = {}; await Promise.all([...new Set(Object.values(P).flatMap(p => [p.foto, p.fp, p.m === 'tin' && p.tx, p.fp && PROF[p.fp] && PROF[p.fp].arka]).filter(Boolean))].map(async k => FIM[k] = await img('/stand/assets/u/' + k + '.webp')));
const GIM = {}; await Promise.all(['yan-sac','yan-kol','alinlik'].map(async k => GIM[k] = await img('/stand/assets/g/' + k + '.webp')));

function grafiti(w, h, seed, pal, kuvvet = 1, dikey = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const r = rnd(seed);
  x.fillStyle = '#0a0a0c'; x.fillRect(0, 0, w, h);
  const S = Math.min(w, h);
  // sprey bulutlari
  for (let i = 0; i < 16 * kuvvet; i++) {
    const cx = r() * w, cy = r() * h, rad = S * (.25 + r() * .55), col = pal[i % pal.length];
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, col + 'aa'); g.addColorStop(.5, col + '44'); g.addColorStop(1, col + '00');
    x.globalAlpha = .55 * kuvvet; x.fillStyle = g; x.fillRect(0, 0, w, h);
  }
  x.globalAlpha = 1;
  const kel = ['BARBER','MARMARA','1970','FRESH','STREET','FADE','BM','STYLE','CUT','BARBER'];
  const n = Math.round((dikey ? h / S * 3.2 : 6) * kuvvet);
  for (let i = 0; i < n; i++) {
    const t = kel[Math.floor(r() * kel.length)], col = pal[Math.floor(r() * pal.length)];
    const fs = S * (.22 + r() * .32); x.save();
    x.translate(r() * w, (i + .5) / n * h + (r() - .5) * h / n);
    x.rotate((dikey && r() < .5 ? -Math.PI / 2 : 0) + (r() - .5) * .5);
    x.font = `${fs}px Sedg`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.lineWidth = fs * .16; x.strokeStyle = '#050506'; x.strokeText(t, 0, 0);
    x.fillStyle = col; x.fillText(t, 0, 0);
    x.lineWidth = fs * .02; x.strokeStyle = 'rgba(255,255,255,.85)'; x.strokeText(t, 0, 0);
    // akintilar
    const tw = x.measureText(t).width;
    for (let d = 0; d < 4; d++) {
      const dx = (r() - .5) * tw * .9, len = fs * (.3 + r() * 1.3), lw = fs * (.025 + r() * .03);
      x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(dx, fs * .25); x.lineTo(dx, fs * .25 + len); x.stroke();
      x.fillStyle = col; x.beginPath(); x.arc(dx, fs * .25 + len, lw * .9, 0, 7); x.fill();
    }
    x.restore();
  }
  // serpinti
  for (let i = 0; i < 900 * kuvvet; i++) { x.fillStyle = pal[i % pal.length]; x.globalAlpha = .25 + r() * .6; x.beginPath(); x.arc(r() * w, r() * h, r() * S * .006 + .5, 0, 7); x.fill(); }
  x.globalAlpha = 1;
  return c;
}
const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const PX = 12;   // canvas piksel / cm

function alinlikCanvas(st) {
  const c = document.createElement('canvas'); c.width = W * PX * 2; c.height = 30 * PX * 2; const x = c.getContext('2d');
  x.drawImage(GIM.alinlik, 0, 0, c.width, c.height);          // alinlik zemini (AI, 50x30)
  const lh = c.height * .64, lw = lh * LOGO.width / LOGO.height; x.drawImage(LOGO, (c.width - lw) / 2, c.height * .06, lw, lh);
  x.font = `600 ${c.height * .1}px Barlow`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.letterSpacing = '6px';
  x.fillText(st.sub, c.width / 2, c.height * .87);
  x.fillStyle = st.c; x.fillRect(c.width * .3, c.height * .92, c.width * .4, c.height * .018);
  return c;
}
const yanGorsel = st => GIM[st === STANDS.kol ? 'yan-kol' : 'yan-sac'];
function yanCanvas(st) {                       // yan panel dis yuz: orijinal stand tarzinda grafiti (33,7 x 150)
  const c = document.createElement('canvas'); c.width = Math.round(D * PX * 2); c.height = HS * PX * 2;
  c.getContext('2d').drawImage(yanGorsel(st), 0, 0, c.width, c.height); return c;
}
function sirtCanvas(st) {
  const c = grafiti(W * PX, HS * PX, 11, st.pal, .5, true), x = c.getContext('2d');
  x.fillStyle = 'rgba(8,8,10,.82)'; x.fillRect(0, 0, c.width, c.height);
  return c;
}
function icCanvas(st) {                        // yan panel ic yuz: ayni desen, koyu
  const c = document.createElement('canvas'); c.width = Math.round(D * PX); c.height = HS * PX; const x = c.getContext('2d');
  x.drawImage(yanGorsel(st), 0, 0, c.width, c.height); x.fillStyle = 'rgba(8,8,10,.84)'; x.fillRect(0, 0, c.width, c.height); return c;
}
function dudakCanvas(label, col, xs = []) {     // ust: raf etiketi; alt: seffaf fiyat etiketi kanali + her urun seridine beyaz etiket
  const c = document.createElement('canvas'); c.width = (W - 2 * T) * PX * 2; c.height = LIP * PX * 2; const x = c.getContext('2d'), K = PX * 2;
  const bh = xs.length ? c.height * .6 : c.height;
  x.fillStyle = '#0b0b0d'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = col; x.fillRect(0, 0, c.width, c.height * .06);
  let fs = bh * (xs.length ? .78 : .6); x.font = `${fs}px Bebas`;
  const lw = x.measureText(label).width, yan = c.width - lw > c.height * 5.2;      // yan yazilar sigarsa
  if (lw > c.width * .9) { fs *= c.width * .9 / lw; x.font = `${fs}px Bebas`; }
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, c.width / 2, c.height * .06 + (bh - c.height * .06) * .54);
  if (yan) { x.globalAlpha = .55; x.font = `600 ${c.height * .16}px Barlow`; x.textAlign = 'left'; x.fillText('BARBER MARMARA', c.height * .25, c.height * .06 + (bh - c.height * .06) * .56);
    x.textAlign = 'right'; x.fillText('SINCE 1970', c.width - c.height * .25, c.height * .06 + (bh - c.height * .06) * .56); x.globalAlpha = 1; }
  if (xs.length) {
    const y0 = bh, h = c.height - bh;
    x.fillStyle = '#26262b'; x.fillRect(0, y0, c.width, h);                          // kanal
    x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, y0, c.width, h * .07); x.fillRect(0, c.height - h * .07, c.width, h * .07);
    const ara = xs.length > 1 ? Math.min(...xs.slice(1).map((v, i) => v - xs[i])) : 12, ew = Math.min(7.2, ara * .72) * K;
    xs.forEach(v => { const cx = (v + (W - 2 * T) / 2) * K;
      x.fillStyle = '#f4f4f2'; x.fillRect(cx - ew / 2, y0 + h * .17, ew, h * .66);
      x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(cx - ew / 2, y0 + h * .17 + h * .66 - h * .08, ew, h * .08); });
  }
  return c;
}
function yaziCanvas(t, col, w, h, fsK = .62) {  // kucuk siyah tabela (wax formul / tester basamagi)
  const c = document.createElement('canvas'); c.width = w * PX * 2; c.height = h * PX * 2; const x = c.getContext('2d');
  x.fillStyle = '#0b0b0d'; x.fillRect(0, 0, c.width, c.height);
  if (col) { x.fillStyle = col; x.fillRect(0, 0, c.width, c.height * .08); }
  x.font = `${c.height * fsK}px Bebas`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '2px'; x.fillText(t, c.width / 2, c.height * .56);
  return c;
}

// ---------------- sahne ----------------
let R;
try { R = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: TEKNIK, powerPreference: 'high-performance'}); }
catch (e) { stage.querySelector('.load').textContent = '3D bu cihazda açılamadı'; return; }
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputColorSpace = THREE.SRGBColorSpace;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.autoClear = false;
const sc = new THREE.Scene(), hs = new THREE.Scene();
const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
sc.environment = env; hs.environment = env; sc.environmentIntensity = .55; hs.environmentIntensity = .8;
const cam = new THREE.PerspectiveCamera(30, 1, 5, 3000);
const key = new THREE.DirectionalLight(0xffffff, 2.3); key.position.set(-90, 260, 220); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -120, right: 120, top: 220, bottom: -40, near: 50, far: 700}); key.shadow.bias = -3e-4; key.shadow.normalBias = .02;
sc.add(key);
const rim = new THREE.DirectionalLight(0xbfd4ff, 1.2); rim.position.set(160, 120, -160); sc.add(rim);
const fill = new THREE.DirectionalLight(0xffffff, .55); fill.position.set(80, 60, 260); sc.add(fill);
sc.add(new THREE.HemisphereLight(0xffffff, 0x222226, .35));
const hk = new THREE.DirectionalLight(0xffffff, 2.2); hk.position.set(-60, 80, 120); hs.add(hk);
const hr = new THREE.DirectionalLight(0xffffff, 1.6); hr.position.set(80, 20, -60); hs.add(hr); hs.add(new THREE.HemisphereLight(0xffffff, 0x111114, .4));

const yer = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShadowMaterial({opacity: .5}));
yer.rotation.x = -Math.PI / 2; yer.receiveShadow = true; sc.add(yer);
{ // yumusak zemin golgesi
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128,128,8,128,128,128);
  g.addColorStop(0,'rgba(0,0,0,.8)'); g.addColorStop(.6,'rgba(0,0,0,.3)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0,0,256,256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W * 2.1, D * 2.6), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false}));
  m.rotation.x = -Math.PI / 2; m.position.y = .05; sc.add(m);
}

const stand = new THREE.Group(); sc.add(stand);
let kasa = null, urunG = null;                 // aktif standin gruplari (iki stand acilista kurulur, gecis = gorunurluk)
const siyah = new THREE.MeshStandardMaterial({color: 0x0d0d10, roughness: .75, metalness: .05});
const kenar = new THREE.MeshStandardMaterial({color: 0x1a1a1e, roughness: .9});
const kart = (m, opt = {}) => new THREE.MeshStandardMaterial({map: m, roughness: .62, metalness: .04, ...opt});
const golge = o => { o.castShadow = o.receiveShadow = true; return o; };

let MAT = {};
function kasaKur(st) {
  MAT = {alin: kart(tex(alinlikCanvas(st))), sirt: kart(tex(sirtCanvas(st))), yanR: kart(tex(yanCanvas(st))), yanL: kart(tex(yanCanvas(st))), ic: kart(tex(icCanvas(st)), {roughness: .85})};
  // sirt (govde)
  const sirt = golge(new THREE.Mesh(new THREE.BoxGeometry(W, HS, T), [kenar, kenar, kenar, kenar, MAT.sirt, siyah]));
  sirt.position.set(0, HS / 2, -D / 2 + T / 2); kasa.add(sirt);
  // alinlik
  const al = golge(new THREE.Mesh(new RoundedBoxGeometry(W, HT - HS, T * 1.6, 3, .6), [kenar, kenar, kenar, kenar, MAT.alin, siyah]));
  al.position.set(0, HS + (HT - HS) / 2, -D / 2 + T * .8); kasa.add(al);
  // yan paneller: dis yuz grafiti
  [[1, MAT.yanR], [-1, MAT.yanL]].forEach(([s, m]) => {
    const mats = s > 0 ? [m, MAT.ic, kenar, kenar, kenar, kenar] : [MAT.ic, m, kenar, kenar, kenar, kenar];
    const y = golge(new THREE.Mesh(new THREE.BoxGeometry(T, HS, D), mats)); y.position.set(s * (W / 2 - T / 2), HS / 2, 0); kasa.add(y);
  });
  // raflar
  st.raf.forEach(([lab, lanes], i) => {
    const yb = SB[i];
    const tab = golge(new THREE.Mesh(new THREE.BoxGeometry(W - 2 * T, T, SD), siyah)); tab.position.set(0, yb + T / 2, (Z0 + Z1) / 2); kasa.add(tab);
    const tester = lanes.some(l => l[3] !== undefined);                               // tester tablalarinda fiyat etiketi yok
    const xs = tester ? [] : [...new Set(lanes.map(l => l[1]))].sort((a, b) => a - b);
    const dm = kart(tex(dudakCanvas(lab, st.pal[i % st.pal.length], xs)));
    const du = golge(new THREE.Mesh(new THREE.BoxGeometry(W - 2 * T, LIP, T), [kenar, kenar, kenar, kenar, dm, siyah]));
    du.position.set(0, yb + LIP / 2, Z1 - T / 2); kasa.add(du);
  });
  // tester basamagi (kolonya standi 4. raf)
  if (st === STANDS.kol) [[2, 'KOKUNU KEŞFET', '#22d3e6'], [3, '', '#ff8a1f']].forEach(([i, yazi, col]) => {   // cekilebilir tester tablasi: arka kademe + on tabla
    const yt = SB[i] + T;
    const on = kart(tex(yaziCanvas(yazi, col, W - 2 * T, RH[i], .34)));
    const b = golge(new THREE.Mesh(new THREE.BoxGeometry(W - 2 * T, RH[i], 12), [siyah, siyah, siyah, siyah, on, siyah])); b.position.set(0, yt + RH[i] / 2, Z0 + 7); kasa.add(b);
    const tb = golge(new THREE.Mesh(new THREE.BoxGeometry(W - 2 * T - .4, 1.2, SD - 13.5), siyah)); tb.position.set(0, yt + .6, Z0 + 13 + (SD - 13.5) / 2); kasa.add(tb);
    if (i === 2) {                                   // koku deneme kagitlari kutusu (sag arka)
      const kx = W / 2 - T - 3.4, kz = Z1 - 4.5, ky = yt + 1.2;     // on tablanin sag kosesi
      const ku = golge(new THREE.Mesh(new THREE.BoxGeometry(4.6, 5.5, 4.2), [siyah, siyah, kenar, siyah, kart(tex(yaziCanvas('KOKU', col, 4.6, 5.5, .32))), siyah])); ku.position.set(kx, ky + 2.75, kz); kasa.add(ku);
      const km = new THREE.MeshStandardMaterial({color: 0xf6f6f2, roughness: .9, side: THREE.DoubleSide});
      for (let k = 0; k < 6; k++) { const p = golge(new THREE.Mesh(new THREE.PlaneGeometry(.9, 13), km)); p.position.set(kx - 1.4 + k * .56, ky + 6.8, kz - .6 + (k % 2) * .5); p.rotation.z = (k - 2.5) * .07; kasa.add(p); }
    }
  });
  if (st === STANDS.sac) [['KREMSİ', -15.5, '#ff2d8a'], ['MAT', 0, '#ffc21a'], ['PARLAK', 15.5, '#ff3b2f']].forEach(([t, xx, col]) => {   // wax formul tabelalari
    const m = kart(tex(yaziCanvas(t, col, 9, 2.4)));
    const p = golge(new THREE.Mesh(new THREE.BoxGeometry(9, 2.4, .35), [kenar, kenar, kenar, kenar, m, siyah])); p.position.set(xx, SB[0] + LIP + 1.25, Z1 - .2); p.rotation.x = -.12; kasa.add(p);
  });
}

// --------- urun modelleri: gercek olcu (cm), dokular baski dosyalarindan ---------
const TT = {};
const BB = [];
function tx2(n, im) { if (TT[n]) return TT[n]; const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return TT[n] = t; }
function metalHarita(n, im) {                  // baskili teneke: parlak renkler metal, siyah murekkep lakli
  const k = 'mh-' + n; if (TT[k]) return TT[k];
  const W_ = Math.min(im.width, 1024), H_ = Math.round(im.height * W_ / im.width), c = document.createElement('canvas'); c.width = W_; c.height = H_;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0, W_, H_); const d = x.getImageData(0, 0, W_, H_), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const v = Math.max(a[i], a[i + 1], a[i + 2]) / 255, m = Math.round(255 * Math.min(1, Math.max(0, (v - .18) / .5)) * .6); a[i] = a[i + 1] = a[i + 2] = m; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return TT[k] = t;
}
function tx(n) { if (TT[n]) return TT[n]; const t = new THREE.Texture(TIM[n]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return TT[n] = t; }
function txBolge(n, u0, u1) {                  // ayni gorselin yatay bir dilimi (sise filmi on + yanlar)
  const k = n + '@' + u0; if (TT[k]) return TT[k];
  const t = tx(n).clone(); t.offset.x = u0; t.repeat.x = u1 - u0; t.needsUpdate = true; return TT[k] = t;
}
const GEO = {}, geo = (k, f) => GEO[k] || (GEO[k] = f());
const lathe = pts => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 56);
const etGeo = (r, h, cov) => new THREE.CylinderGeometry(r, r, h, 72, 1, true, -cov * Math.PI, cov * 2 * Math.PI);
const silGeo = (r0, r1, h, n = 32) => new THREE.CylinderGeometry(r0, r1, h, n);
const kutuGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const pMat = {};      // pid -> malzemeler (hover parlamasi)
function malzeme(pid) {
  if (pMat[pid]) return pMat[pid];
  const o = {liste: []};
  o.M = (k, opt = {}) => {
    if (o[k]) return o[k];
    const m = new THREE[opt.clearcoat ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial']({roughness: .45, metalness: .05, emissive: 0xffffff, emissiveIntensity: 0, ...opt});
    if (m.map) m.emissiveMap = m.map; m.userData.g = m.map ? .28 : .06; o.liste.push(m); return o[k] = m;
  };
  return pMat[pid] = o;
}
const ms = (g, geo_, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo_, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
function etiket(g, p, M, r, y0, h, cov) {     // sarma etiket; on yuz ortasi (p.fc) kameraya bakar
  const e = ms(g, geo('et' + r + h + cov, () => etGeo(r, h, cov)), M('et', {map: tx(p.tx), roughness: .38}), 0, y0 + h / 2);
  e.rotation.y = -(p.fc - .5) * cov * 2 * Math.PI; return e;
}
function tetik(g, M, y, r, bw, bh, bl) {       // tetikli sprey basligi
  const k = M('tetik', {color: 0x0b0b0d, roughness: .5});
  ms(g, geo('ty' + r, () => silGeo(r, r * 1.05, .9)), k, 0, y + .45);
  ms(g, geo('tb' + bw + bl, () => kutuGeo(bw, bh, bl)), k, 0, y + .9 + bh / 2, bl * .18);
  const u = ms(g, geo('tu', () => silGeo(.42, .48, .7, 16)), k, 0, y + .9 + bh * .55, bl * .68 + .3); u.rotation.x = Math.PI / 2;
  const t = ms(g, geo('tt' + bh, () => kutuGeo(.75, bh * 1.25, .6)), k, 0, y + .4, bl * .45); t.rotation.x = .28;
  return y + .9 + bh;
}
// profili izleyen etiket (govde + omuz + boyun); v=0 alt kenar
function profilEtiket(g, p, M, prof, y0, y1, cov, key, dr = .018) {
  const rAt = y => { for (let i = 1; i < prof.length; i++) { const [r0, a] = prof[i - 1], [r1, b] = prof[i]; if (b > a && y <= b) return r0 + (r1 - r0) * Math.max(0, y - a) / (b - a); } return prof[prof.length - 1][0]; };
  const e = ms(g, geo('pe' + key, () => { const pts = []; for (let i = 0; i <= 60; i++) { const y = y0 + (y1 - y0) * i / 60; pts.push(new THREE.Vector2(rAt(y) + dr, y)); } return new THREE.LatheGeometry(pts, 80, -cov * Math.PI, cov * 2 * Math.PI); }),
    M('et', {map: tx(p.tx), roughness: .32}));
  e.rotation.y = -(p.fc - .5) * cov * 2 * Math.PI; return e;
}
const tirtikTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 4; const x = c.getContext('2d');
  for (let i = 0; i < 512; i += 4) { x.fillStyle = (i / 4) % 2 ? '#26262b' : '#09090b'; x.fillRect(i, 0, 4, 4); }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 3; t.colorSpace = THREE.SRGBColorSpace; return t; })();
const nervur = (r0, y0, y1, n, d) => { const pts = [[0, y0]]; for (let i = 0; i <= n * 2; i++) pts.push([r0 + (i % 2 ? d : 0), y0 + (y1 - y0) * i / (n * 2)]); pts.push([0, y1]); return pts; };
const MODEL = {
  tin(p, M) {                                  // 100 mL teneke wax (urun fotografi): tirtikli kapak, gumus ara halka, yan bant etiketi
    const g = new THREE.Group();
    const ust = tx2(p.tx, FIM[p.tx]); ust.center.set(.5, .5); ust.rotation = Math.PI / 2;   // kapak: gercek ust fotograf
    const alt = tx(p.tx + '-alt'); alt.center.set(.5, .5); alt.rotation = Math.PI / 2;
    const kenar_ = M('tirtik', {map: tirtikTex, color: 0xffffff, metalness: .8, roughness: .28, envMapIntensity: 1.1});
    ms(g, geo('tinK', () => silGeo(4.4, 4.4, 1.6, 96)), [kenar_, M('ust', {map: ust, metalnessMap: (() => { const t = metalHarita(p.tx, FIM[p.tx]); t.center.set(.5, .5); t.rotation = Math.PI / 2; return t; })(), metalness: .55, roughness: .42, envMapIntensity: .55}), kenar_], 0, 1.62);
    ms(g, geo('tinH', () => silGeo(4.3, 4.3, .22, 72)), M('gumus', {color: 0xd6d8dc, metalness: .95, roughness: .18}), 0, .71);
    const yan = ms(g, geo('tinG', () => silGeo(4.25, 4.25, 3.0, 96)), [M('yan', {map: tx(p.tx + '-yan'), metalnessMap: metalHarita(p.tx + '-yan', TIM[p.tx + '-yan']), metalness: 1, roughness: .3, envMapIntensity: 1.5, clearcoat: 1, clearcoatRoughness: .06}), M('gov', {color: 0x8a8c90, metalness: .95, roughness: .22}), M('alt', {map: alt, roughness: .5})], 0, -.9);
    yan.rotation.y = Math.PI;                  // "MATTE ... WAX" paneli one
    return {g, h: 4.85, w: 8.8, d: 8.8};
  },
  box(p, M) {                                  // katlanir kutu: 6 yuz aciniminden
    const [w, d, h] = p.dim, f = n => M(n, {map: tx(p.tx + '-' + n), roughness: .5});
    const g = new THREE.Group();
    ms(g, geo('box' + p.dim, () => kutuGeo(w, h, d)), [f('sag'), f('sol'), f('ust'), f('alt'), f('on'), f('arka')], 0, h / 2);
    return {g, h, w, d};
  },
  foto(p, M) {                                 // gercek urun gorseli (Kanar sunumu): kodla sise cizilmez, kameraya donuk duzlem
    const im = FIM[p.foto], h = p.h, w = h * im.width / im.height, g = new THREE.Group();
    const t = tx2(p.foto, im), mat = M('foto', {map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .6});
    const m = ms(g, geo('foto' + p.foto, () => new THREE.PlaneGeometry(w, h)), mat, 0, h / 2, 0);
    m.customDepthMaterial = new THREE.MeshDepthMaterial({map: t, alphaTest: .4, depthPacking: THREE.RGBADepthPacking});
    m.userData.bb = true; BB.push(m);
    return {g, h, w, d: w * .9};
  },
  fl(p, M) {                                   // Kanar yontemi: gercek dekupe -> siluet profili -> lathe; foto onden (arka yarida arka foto varsa o) yansitilir
    const s = PROF[p.fp], H = p.h / (p.sc || 1), E = H / (s.bot - s.top), g = new THREE.Group(), o = {alphaTest: .5, roughness: .5, metalness: 0, envMapIntensity: .32};
    const t = tx2(p.fp, FIM[p.fp]), mOn = M('foto', {map: t, ...o}), mArka = s.arka ? M('fotoA', {map: tx2(s.arka, FIM[s.arka]), ...o}) : mOn;
    const pr = s.prof.slice().sort((a, b) => b[1] - a[1]);
    const pts = [new THREE.Vector2(0, 0), ...pr.map(([r, y]) => new THREE.Vector2(r * E, (s.bot - y) * E)), new THREE.Vector2(0, (s.bot - pr[pr.length - 1][1]) * E)];
    for (const arka of [false, true]) ms(g, geo('fl' + p.fp + H + arka, () => {
      const e = new THREE.LatheGeometry(pts, 48, arka ? Math.PI / 2 : -Math.PI / 2, Math.PI), P_ = e.attributes.position, U = e.attributes.uv;
      for (let i = 0; i < P_.count; i++) { const h = P_.getX(i) / E, y = P_.getY(i) / E; U.setXY(i, (s.cx + (arka ? -h : h) * .955) / s.w, 1 - (s.bot - y) / s.h); }
      e.computeVertexNormals(); return e; }), arka ? mArka : mOn);
    const rmax = Math.max(...s.prof.map(a => a[0])) * E;
    if (s.kontur) {                            // tetik/nozul: fotograf siluetinden kalinligi olan tek parca govde (on/arka yuz foto, yanlar koyu)
      const K = s.kontur, R = rmax * .62, P2 = ([x, y]) => new THREE.Vector2((x - s.cx) * E, (s.bot - y) * E);
      const ge = geo('flk' + p.fp + H, () => {
        const sh = new THREE.Shape(K.dis.map(P2)); K.delik.forEach(d => sh.holes.push(new THREE.Path(d.map(P2))));
        const e = new THREE.ExtrudeGeometry(sh, {depth: R * .6, bevelEnabled: true, bevelThickness: R * .2, bevelSize: E * 5, bevelOffset: -E * 5, bevelSegments: 5, curveSegments: 2});
        e.translate(0, 0, -R * .3); const P_ = e.attributes.position, U = e.attributes.uv;
        for (let i = 0; i < P_.count; i++) U.setXY(i, (P_.getX(i) / E + s.cx) / s.w, 1 - (s.bot - P_.getY(i) / E) / s.h);
        e.computeVertexNormals(); return e; });
      ms(g, ge, [M('fotoD', {map: t, ...o, alphaTest: 0}), M('tetikY', {color: 0x060607, roughness: .42, metalness: 0, envMapIntensity: .35})]);
    }
    return {g, h: H, w: Math.max(2 * rmax, s.w * E * .8), d: 2 * rmax};
  },
  cont(p, M) {                                 // Continuous 500 mL: renkli sise, konik omuz, siyah tetik
    const g = new THREE.Group(), pr = [[0,0],[3.55,0],[3.72,.2],[3.75,.6],[3.75,14.9],[3.55,15.5],[2.6,16.4],[1.6,17.1],[1.45,17.3],[1.45,17.8],[0,17.8]];
    ms(g, geo('contG', () => lathe(pr)), M('gov', {color: p.c, roughness: .18, metalness: .05}));
    profilEtiket(g, p, M, pr, .7, 15.2, 1, 'cont');
    const top = tetik(g, M, 17.7, 1.62, 2.6, 2.3, 6.0);
    return {g, h: top, w: 7.5, d: 7.5};
  },
  fon(p, M) {                                  // Two Phase 250 mL (urun fotografi): parlak siyah, tirtikli konik boyun, renkli bilezik, ince sprey
    const pr = [[0,0],[2.3,0],[2.52,.12],[2.58,.45],[2.58,10.5],[2.5,10.95],[2.25,11.4],[1.9,11.8],[1.68,12.0]];
    for (let i = 1; i <= 16; i++) { const t = i / 16; pr.push([1.68 + (1.17 - 1.68) * t + (i % 2 ? .13 : 0), 12.0 + t * 2.75]); }   // tirtikli konik boyun
    pr.push([0, 14.75]);
    const g = new THREE.Group(), parlak = M('gov', {color: 0x0a0a0c, roughness: .12, metalness: .1});
    ms(g, geo('fonG', () => lathe(pr)), parlak);
    profilEtiket(g, p, M, pr, 1.6, 14.75, 1, 'fon');
    ms(g, geo('fonB', () => silGeo(1.22, 1.22, .8, 48)), M('bilezik', {color: p.c, roughness: .25}), 0, 15.1);
    ms(g, geo('fonP', () => lathe(nervur(1.1, 15.5, 16.8, 14, .05))), M('pompa', {color: 0x0b0b0d, roughness: .45}));
    ms(g, geo('fonA', () => silGeo(.72, .76, 2.0, 32)), M('basl', {color: 0x111114, roughness: .2, transparent: true, opacity: .92}), 0, 17.8);
    return {g, h: 18.8, w: 5.2, d: 5.2};
  },
  salt(p, M) {                                 // Sea Salt 200 mL (urun fotografi): siyah sise, tirtikli bilezik, seffaf kapak
    const g = new THREE.Group(), pr = [[0,0],[2.35,0],[2.48,.12],[2.5,.4],[2.5,9.9],[2.42,10.2],[2.15,10.35],[1.3,10.4],[0,10.4]];
    ms(g, geo('saltG', () => lathe(pr)), M('gov', {color: 0x0b0b0d, roughness: .18}));
    profilEtiket(g, p, M, pr, .35, 9.85, 1, 'salt');
    ms(g, geo('saltB', () => lathe(nervur(1.38, 10.3, 12.2, 18, .05))), M('pompa', {color: 0x0b0b0d, roughness: .4}));
    ms(g, geo('saltI', () => silGeo(.55, .62, 1.6, 24)), M('pompa'), 0, 13.0);
    const k = ms(g, geo('saltK', () => silGeo(1.0, 1.02, 2.55, 40)), M('kapak', {color: 0xe9edf0, transparent: true, opacity: .28, roughness: .05, metalness: .1, depthWrite: false}), 0, 13.48); k.castShadow = false;
    return {g, h: 14.75, w: 5, d: 5};
  },
  no16(p, M) {                                 // No.16 400 mL aerosol (urun fotografi): gumus kubbe, dar oluklu siyah kapak
    const g = new THREE.Group(), pr = [[0,0],[3.05,0],[3.2,.15],[3.25,.4],[3.25,14.8],[3.15,15.0],[2.6,15.6],[1.9,15.95],[1.75,16.05],[0,16.05]];
    ms(g, geo('canG', () => lathe(pr)), M('gov', {color: 0xd0d2d6, metalness: .95, roughness: .2}));
    profilEtiket(g, p, M, pr, .45, 14.75, 1, 'no16');
    ms(g, geo('canK', () => lathe(nervur(1.7, 15.9, 18.85, 1, 0).map(([r, y], i, a) => [r ? (y > 18.6 ? 1.62 : 1.78) : 0, y]))), M('kapak', {color: 0x0d0d10, roughness: .5}));
    ms(g, geo('canT', () => silGeo(1.62, 1.62, .15, 48)), M('kapak'), 0, 18.95);
    return {g, h: 19.0, w: 6.5, d: 6.5};
  },
  krem(p, M) {                                 // Curly / Styler 100 mL sivri kapakli
    const g = new THREE.Group();
    ms(g, geo('kremG', () => lathe([[0,0],[2.5,0],[2.6,.3],[2.6,12.3],[2.45,12.6],[0,12.6]])), M('gov', {color: 0x111113, roughness: .6}));
    etiket(g, p, M, 2.62, 1.4, 9.7, .82);
    ms(g, geo('kremK', () => lathe([[0,12.5],[2.45,12.5],[2.45,13.7],[2.0,14.3],[.8,16.6],[.35,17.4],[0,17.5]])), M('kapak', {color: 0x0b0b0d, roughness: .25}));
    return {g, h: 17.5, w: 5.2, d: 5.2};
  },
  edps(p, M) {                                 // EDP 100 mL (urun fotografi): yuvarlak omuzlu cam silindir, film tum cevreyi sarar, siyah silindir kapak
    const g = new THREE.Group(), pr = [[0,0],[2.2,0],[2.48,.22],[2.56,.6],[2.56,6.3],[2.5,6.9],[2.25,7.5],[1.8,8.0],[1.2,8.3],[.9,8.4],[0,8.4]];
    const cam_ = ms(g, geo('ecam', () => lathe(pr)), M('cam', {color: 0xffffff, transparent: true, opacity: .2, roughness: .03, metalness: .15, depthWrite: false, envMapIntensity: 1.6}));
    cam_.castShadow = false; cam_.renderOrder = 3;
    ms(g, geo('etab', () => silGeo(2.3, 2.3, .55, 48)), M('taban', {color: 0xf2f5f6, transparent: true, opacity: .55, roughness: .05}), 0, .3).castShadow = false;
    const sv = ms(g, geo('esiv', () => lathe([[0,.6],[2.22,.6],[2.22,6.3],[2.0,7.0],[1.5,7.5],[0,7.5]])), M('sivi', {color: 0xf7f2e8, transparent: true, opacity: .25, roughness: .1, depthWrite: false})); sv.castShadow = false; sv.renderOrder = 2;
    profilEtiket(g, p, M, pr, 1.0, 6.4, 1, 'edp', .025);
    ms(g, geo('eyaka', () => silGeo(.95, .95, .3, 32)), M('yaka', {color: 0xc3c6cb, metalness: .95, roughness: .18}), 0, 8.5);
    ms(g, geo('ekap', () => silGeo(1.06, 1.06, 2.45, 48)), M('kapak', {color: 0x0b0b0d, roughness: .35}), 0, 8.62 + 1.22);
    return {g, h: 11.1, w: 5.12, d: 5.12};
  },
};
const KOYU = {};
function koyulas(kap, pid, r) {                // raf icinde arka siralar golgede (gercek rafta oldugu gibi); yan gerilme gorunmez
  const f = Math.pow(.58, r), L = pMat[pid].liste;
  kap.traverse(o => { if (!o.isMesh) return;
    const d = m => { const k = m.uuid + '|' + r; if (!KOYU[k]) { const c = m.clone(); c.color.multiplyScalar(f); c.envMapIntensity = (m.envMapIntensity ?? 1) * f; KOYU[k] = c; L.push(c); } return KOYU[k]; };
    o.material = Array.isArray(o.material) ? o.material.map(d) : d(o.material); });
  return kap;
}
function govde(pid) {
  const p = P[pid], {g, h, w, d} = MODEL[p.m](p, malzeme(pid).M), s = p.sc || 1;
  const kap = new THREE.Group(); kap.add(g); g.scale.setScalar(s);
  kap.userData = {h: h * s, w: w * s, d: d * s};
  kap.traverse(o => o.isMesh && (o.userData.pid = pid));
  return kap;
}

let LANES = [];
function urunKur(st) {
  LANES = [];
  st.raf.forEach(([, lanes], i) => {
    const yt = SB[i] + T;
    lanes.forEach(([pid, x, adet, kat]) => {
      const p = P[pid];
      if (p.k === 'tin') {
        // on: kapagi gosteren egik teneke, arkada istif
        const on = govde(pid); on.rotation.x = Math.PI / 2 - .38; on.position.set(x, yt + 4.4 * Math.cos(.38) + 3.4, Z1 - 5.6); urunG.add(on);   // dudagin ustunde: kapak tam gorunur
        for (let r = 0; r < 2; r++) for (let k = 0; k < adet; k++) {
          const t = koyulas(govde(pid), pid, r + 1); t.position.set(x, yt + 2.45 + k * 4.92, Z1 - 13.5 - r * 9); t.rotation.y = (k - 1) * .22 + r * .35; urunG.add(t);   // yan bandin urun paneli one
        }
        LANES.push({pid, front: on});
        return;
      }
      const ilk = govde(pid), dd = ilk.userData.d, step = dd + (p.k === 'box' ? .25 : .45);
      const yy = yt + (kat ? RH[i] : kat === 0 ? 1.2 : 0), zf = kat ? Z0 + 7 : kat === 0 ? Z1 - 5 - dd / 2 : Z1 - 1.1 - dd / 2;
      const n = kat !== undefined ? 1 : Math.max(1, Math.min(adet, Math.floor((SD - 2) / step)));   // raf derinligine sigan adet
      for (let r = 0; r < n; r++) { const u = r ? koyulas(govde(pid), pid, Math.min(r, 3)) : ilk; u.position.set(x, yy, zf - r * step); urunG.add(u); }
      if (kat !== undefined) {                          // tester tablasi yuvasi
        const rr = Math.max(dd, ilk.userData.w * .8) / 2 + .5;
        const y = golge(new THREE.Mesh(geo('yuva' + rr.toFixed(1), () => new THREE.CylinderGeometry(rr, rr, 1.4, 40, 1, true)), new THREE.MeshStandardMaterial({color: 0x111114, roughness: .5, side: THREE.DoubleSide})));
        y.position.set(x, yy + .7, zf); kasa.add(y);
      }
      const front = ilk;
      LANES.push({pid, front});
    });
  });
}

// ---------------- kamera / etkilesim ----------------
let yaw = -.42, pitch = .08, dist = 420, tYaw = yaw, tPitch = pitch, tDist = dist, idle = 0, drag = null;
const tgt = new THREE.Vector3(0, 86, 0);
function boyut() {
  const w = stage.clientWidth, h = stage.clientHeight; R.setSize(w, h, false); cam.aspect = w / h;
  const dar = w / h < .75; tDist = dar ? 560 : 410; tgt.y = dar ? 70 : 86; cam.updateProjectionMatrix(); hcam.aspect = w / h; hcam.updateProjectionMatrix();
}
addEventListener('resize', boyut);
function kamGuncelle() {
  const wide = stage.clientWidth > 820;
  const sx = wide && !odak ? 26 : 0;                       // masaustunde stand hafif saga
  cam.position.set(tgt.x + Math.sin(yaw) * Math.cos(pitch) * dist - sx * 0, tgt.y + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
  cam.lookAt(tgt); stand.position.x = wide ? 20 : 0;
}

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const tip = document.getElementById('tip');
let hov = null;
function sec(e) {
  const b = cv.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
  ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(urunG.children, true)[0];
  return h ? h.object.userData.pid : null;
}
function parla(pid, on) { const M = pMat[pid]; if (!M) return; M.liste.forEach(m => m.emissiveIntensity = on ? m.userData.g : 0); }
cv.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY, yaw: tYaw, pitch: tPitch, moved: 0, ry: odak ? odak.ry : 0, rx: odak ? odak.rx : 0}; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
    if (!odak) { tYaw = Math.max(-1.25, Math.min(1.25, drag.yaw - dx * .006)); tPitch = Math.max(-.08, Math.min(.45, drag.pitch + dy * .003)); idle = 0; }
    else if (drag.moved > 6) { odak.ry = drag.ry + dx * .011; odak.rx = Math.max(-1.2, Math.min(1.2, drag.rx + dy * .008)); odak.el = performance.now(); }   // urunu cevir
    return;
  }
  if (odak) return;
  const pid = sec(e);
  if (pid !== hov) { if (hov) parla(hov, false); hov = pid; if (pid) parla(pid, true); cv.style.cursor = pid ? 'pointer' : 'grab'; }
  if (pid) { const p = P[pid]; tip.innerHTML = `<b style="color:${p.c}">${p.n}</b> · ${p.s}${p.price ? ' · ' + p.price + ' ₺' : ''}`; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; tip.classList.add('on'); }
  else tip.classList.remove('on');
});
cv.addEventListener('pointerup', e => {
  const d = drag; drag = null; if (!d || d.moved > 6) return;
  if (odak) { kapat(); return; }
  const pid = sec(e); if (pid) ac(pid);
});
cv.addEventListener('pointerleave', () => { tip.classList.remove('on'); if (hov) parla(hov, false); hov = null; });

// ---------------- odak (urun ekrana gelir) ----------------
const hcam = new THREE.PerspectiveCamera(30, 1, 1, 1000); hcam.position.set(0, 0, 120); hcam.lookAt(0, 0, 0);
const karartma = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({color: 0x060608, transparent: true, opacity: 0, depthTest: false, depthWrite: false}));
const kSc = new THREE.Scene(), kCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2); kCam.position.z = 1; kSc.add(karartma);
let odak = null, liste = [], idx = 0;
const card = document.getElementById('card');
const ez = {io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out: t => 1 - Math.pow(1 - t, 3), back: t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2)};

function ekranNokta(obj) {      // urunun ekrandaki yeri -> hero kamerasinda ayni yere denk gelen nokta
  const v = new THREE.Vector3(); obj.getWorldPosition(v); v.y += (obj.userData.h || 10) * .5; v.project(cam);
  const z = 40, hh = Math.tan(THREE.MathUtils.degToRad(15)) * (120 - z);
  return new THREE.Vector3(v.x * hh * hcam.aspect, v.y * hh, z);
}
function ac(pid, from) {
  const st = STANDS[aktif]; liste = LANES.filter((l, i, a) => a.findIndex(q => q.pid === l.pid) === i); idx = liste.findIndex(l => l.pid === pid);
  const lane = liste[idx]; if (!lane) return;
  if (hov) parla(hov, false); hov = null; tip.classList.remove('on');
  if (odak) { hs.remove(odak.g); }
  const p = P[pid], g = govde(pid), h = g.userData.h, w = g.userData.w;
  g.traverse(o => { if (o.userData.bb) { const i = BB.indexOf(o); if (i >= 0) BB.splice(i, 1); o.rotation.y = 0; } });   // odakta gorsel duz durur
  const piv = new THREE.Group(); piv.add(g);
  if (p.k === 'tin') { g.rotation.x = Math.PI / 2; g.position.y = 0; } else g.position.y = -h / 2;
  hs.add(piv);
  const wide = stage.clientWidth > 820;
  const vh = 2 * Math.tan(THREE.MathUtils.degToRad(15)) * 120;
  const hedefH = (wide ? .6 : .42) * vh * (p.k === 'tin' ? .72 : 1), s = hedefH / (p.k === 'tin' ? w : h);
  const bas = from === false ? null : ekranNokta(lane.front);
  const son = new THREE.Vector3(wide ? vh * hcam.aspect * .16 : 0, wide ? 0 : vh * .14, 0);
  odak = {g: piv, pid, ry: 0, rx: 0, oto: 0, el: 0, t0: performance.now(), bas: bas || new THREE.Vector3(son.x + (from === 1 ? 60 : -60), son.y, 0), son, s, s0: bas ? s * .12 : s * .6, tin: p.k === 'tin', foto: p.m === 'foto', kapan: 0};
  doldur(p);
  stage.classList.add('focus'); stage.style.setProperty('--c', p.c);
}
function doldur(p) {
  // Marmara B2C: hangi urunun odakta oldugunu React tarafina bildiriyoruz;
  // fiyati biz Shopify'dan ve berberin kademesinden gosterecegiz.
  try { window.__standSecildi && window.__standSecildi(odak && odak.pid, p); } catch (e) {}
  card.style.setProperty('--pc', p.c);
  document.getElementById('cf').textContent = p.s;
  document.getElementById('cn').innerHTML = p.n + (p.k === 'tin' ? '<span>wax</span>' : '');
  document.getElementById('cfull').textContent = p.full;
  document.getElementById('cs').textContent = p.size;
  document.getElementById('cp').parentElement.style.display = p.tst ? 'none' : '';
  document.getElementById('cp').innerHTML = p.price ? p.price + ' ₺<u>+KDV</u>' : '<span style="font-size:22px">Yakında</span>';
  const kd = katSay(odak ? odak.pid : null);
  document.getElementById('cst').innerHTML = kd > 1 ? P[odak.pid].stock / 2 + `<u>adet × ${kd} kat</u>` : (stokSay(odak ? odak.pid : null) || p.stock) + '<u>adet</u>';
  document.getElementById('cd').textContent = p.st + ' · ' + p.d;
  const cev = card.querySelector('.cev'); if (cev) cev.style.display = p.m === 'foto' ? 'none' : '';
}
function katSay(pid) { return pid && P[pid].k !== 'tin' ? STANDS[aktif].raf.filter(([, l]) => l.some(([q]) => q === pid)).length : 0; }
function stokSay(pid) { if (!pid) return 0; const st = STANDS[aktif]; let n = 0; st.raf.forEach(([, l]) => l.forEach(([q,,a]) => { if (q === pid) n += P[q].k === 'tin' ? 8 : a; })); return n; }
function kapat() {
  if (!odak || odak.kapan) return; odak.kapan = performance.now(); stage.classList.remove('focus'); stage.style.setProperty('--c', STANDS[aktif].c);
}
document.getElementById('cx').onclick = kapat;
addEventListener('keydown', e => { if (e.key === 'Escape') kapat(); if (odak && !odak.kapan && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) gez(e.key === 'ArrowRight' ? 1 : -1); });
const gez = d => { idx = (idx + d + liste.length) % liste.length; ac(liste[idx].pid, d > 0 ? 1 : -1); };
document.getElementById('nx').onclick = () => gez(1);
document.getElementById('pv').onclick = () => gez(-1);

// ---------------- stand degistir ----------------
let aktif = 'sac', donus = 0;
const rail = document.getElementById('rail');
function arayuz(st) {
  document.getElementById('hk').textContent = st.k; document.getElementById('hh').innerHTML = st.h; document.getElementById('hp').textContent = st.p;
  document.getElementById('sn').textContent = st.n; stage.style.setProperty('--c', st.c);
  rail.innerHTML = ''; st.raf.forEach(([lab, l], i) => {
    const b = document.createElement('button'); b.innerHTML = `${lab.toLocaleLowerCase('tr').replace(/(^|\s)\S/g, s => s.toLocaleUpperCase('tr'))}<em>${String(i + 1).padStart(2, '0')}</em>`;
    b.onclick = () => ac(l[0][0]); rail.appendChild(b);
  });
}
const SG = {};
function insa(k) {                             // bir standi bir kez kur; doku + shader GPU'ya onceden yuklenir
  const g = SG[k] = {kasa: new THREE.Group(), urun: new THREE.Group()}; stand.add(g.kasa, g.urun);
  kasa = g.kasa; urunG = g.urun; kasaKur(STANDS[k]); urunKur(STANDS[k]); g.lanes = LANES;
  const v = Object.values(SG).map(o => [o, o.kasa.visible]); Object.values(SG).forEach(o => o.kasa.visible = o.urun.visible = o === g);
  g.kasa.traverse(o => o.material && [].concat(o.material).forEach(m => m.map && R.initTexture(m.map)));
  g.urun.traverse(o => o.material && [].concat(o.material).forEach(m => m.map && R.initTexture(m.map)));
  R.compile(sc, cam); v.forEach(([o, vis]) => o.kasa.visible = o.urun.visible = vis);
}
function kur(k) {
  aktif = k; if (!SG[k]) insa(k);
  Object.entries(SG).forEach(([n, o]) => o.kasa.visible = o.urun.visible = n === k);
  kasa = SG[k].kasa; urunG = SG[k].urun; LANES = SG[k].lanes; arayuz(STANDS[k]);
}
document.querySelectorAll('.tog button').forEach(b => b.onclick = () => {
  if (b.dataset.s === aktif || donus) return; kapat();
  document.querySelectorAll('.tog button').forEach(x => x.setAttribute('aria-pressed', x === b));
  donus = {t0: performance.now(), k: b.dataset.s, done: false};
});

const ilkS = Q.get('stand') === 'kol' ? 'kol' : 'sac', ikinci = ilkS === 'kol' ? 'sac' : 'kol';
if (!TEKNIK) insa(ikinci);                    // diger stand da simdiden hazir: geciste takilma olmaz
kur(ilkS);
boyut();

// ---------------- dongu ----------------
let last = performance.now(); const _bv = new THREE.Vector3(), _bq = new THREE.Quaternion();
let gorunur = true; new IntersectionObserver(e => gorunur = e[0].isIntersecting).observe(stage);   // asagi kaydirinca 3D durur
function frame(now) {
  if (!gorunur && !donus && !TEKNIK) { last = now; requestAnimationFrame(frame); return; }
  const dt = Math.min(.05, (now - last) / 1000); last = now; idle += dt;
  if (!drag && !odak && idle > 2.5) tYaw = Math.sin((now / 1000) * .22) * .55 - .2;
  yaw += (tYaw - yaw) * Math.min(1, dt * 4); pitch += (tPitch - pitch) * Math.min(1, dt * 4); dist += (tDist - dist) * Math.min(1, dt * 4);
  if (donus) {                                  // degisim: stand bir tur doner, yarida icerik degisir
    const u = Math.min(1, (now - donus.t0) / 1100), e = ez.io(u);
    stand.rotation.y = e * Math.PI * 2;
    if (u > .5 && !donus.done) { kur(donus.k); donus.done = true; }
    if (u >= 1) { stand.rotation.y = 0; donus = 0; }
  }
  kamGuncelle();
  BB.forEach(m => { m.getWorldPosition(_bv); m.parent.getWorldQuaternion(_bq);
    const d = cam.position.clone().sub(_bv).applyQuaternion(_bq.invert()); m.rotation.y = Math.atan2(d.x, d.z); });
  R.clear(); R.render(sc, cam);
  let dim = 0;
  if (odak) {
    const u = Math.min(1, (now - odak.t0) / 900), kp = odak.kapan ? Math.min(1, (now - odak.kapan) / 600) : 0;
    const e = ez.out(u), pos = odak.bas.clone().lerp(odak.son, ez.io(u));
    const s = odak.s0 + (odak.s - odak.s0) * ez.back(u);
    odak.g.position.copy(pos); odak.g.position.y += Math.sin(now / 900) * .8 * e;
    const T_ = (now - odak.t0) / 1000;
    if (!drag && now - odak.el > 1600) { odak.oto += dt * .45; odak.rx *= 1 - Math.min(1, dt * 1.5); }   // birakinca kendi doner: 4 yuzu de gosterir
    const ry = odak.foto ? Math.sin(T_ * .6) * .16 + odak.ry * .15 : (1 - e) * Math.PI * 2 + odak.oto + odak.ry;
    odak.g.rotation.set(odak.foto ? Math.sin(T_ * .7) * .03 : Math.sin(T_ * .7) * (odak.tin ? .18 : .05) + odak.rx, ry, 0);
    odak.g.scale.setScalar(s * (1 - ez.io(kp) * .96));
    dim = .74 * e * (1 - kp);
    if (kp >= 1) { hs.remove(odak.g); odak = null; }
  }
  karartma.material.opacity = dim;
  if (dim > .001 || odak) { R.render(kSc, kCam); R.clearDepth(); hcam.aspect = cam.aspect; hcam.updateProjectionMatrix(); R.render(hs, hcam); }
  if (!TEKNIK) requestAnimationFrame(frame);
}
window.__stand = {ac, kapat, gez, cevir: (a, b = 0) => { if (odak) { odak.ry = a; odak.rx = b; odak.oto = 0; odak.el = performance.now() + 6e4; } }};
stage.classList.add("ready");
if (!TEKNIK) requestAnimationFrame(frame);

// ---------------- teknik cizim ciktilari (?teknik) ----------------
if (TEKNIK) {
  const out = {};
  const bos = Q.get('teknik') === 'bos';
  if (bos) urunG.visible = false;
  sc.environmentIntensity = .9; key.intensity = 2.0;
  const PXC = 10;                                // px / cm
  yer.visible = false; sc.children.forEach(o => { if (o.isMesh && o.material && o.material.map && o !== yer && o.parent === sc) o.visible = false; });
  function ortho(ad, yon, x0, x1, y0, y1, dims) {
    const w = Math.round((x1 - x0) * PXC), h = Math.round((y1 - y0) * PXC);
    R.setPixelRatio(1); R.setSize(w, h, false);
    const oc = new THREE.OrthographicCamera(x0, x1, y1, y0, 1, 2000);
    if (yon === 'on') { oc.position.set(0, 0, 800); oc.up.set(0, 1, 0); oc.lookAt(0, 0, 0); }
    if (yon === 'yan') { oc.position.set(800, 0, 0); oc.up.set(0, 1, 0); oc.lookAt(0, 0, 0); oc.left = -x1; oc.right = -x0; }
    if (yon === 'ust') { oc.position.set(0, 800, 0); oc.up.set(0, 0, -1); oc.lookAt(0, 0, 0); }
    oc.updateProjectionMatrix();
    R.setClearColor(0xf2f1ee, 1); R.clear(); R.render(sc, oc);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(cv, 0, 0);
    const pr = (X, Y, Z) => { const v = new THREE.Vector3(X, Y, Z).project(oc); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
    x.strokeStyle = '#d0142c'; x.fillStyle = '#d0142c'; x.lineWidth = 2.2; x.font = '600 24px Barlow'; x.textAlign = 'center'; x.textBaseline = 'middle';
    dims.forEach(([a, b, t, off, yat]) => {
      let [ax, ay] = pr(...a), [bx, by] = pr(...b);
      const hor = Math.abs(ay - by) < Math.abs(ax - bx);
      if (hor) { ay += off; by += off; } else { ax += off; bx += off; }
      x.globalAlpha = .45; x.setLineDash([3, 3]); x.beginPath();
      const [oa, ob] = [pr(...a), pr(...b)]; x.moveTo(oa[0], oa[1]); x.lineTo(ax, ay); x.moveTo(ob[0], ob[1]); x.lineTo(bx, by); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
      x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
      [[ax, ay], [bx, by]].forEach(([px, py]) => { x.beginPath(); if (hor) { x.moveTo(px, py - 9); x.lineTo(px, py + 9); } else { x.moveTo(px - 9, py); x.lineTo(px + 9, py); } x.stroke(); });
      x.save(); x.translate((ax + bx) / 2, (ay + by) / 2); if (!hor) x.rotate(-Math.PI / 2);
      const tw = x.measureText(t).width + 10; x.fillStyle = '#f2f1ee'; x.fillRect(-tw / 2, -15, tw, 30); x.fillStyle = '#d0142c'; x.fillText(t, 0, 1); x.restore();
    });
    out[ad] = c.toDataURL('image/png');
    return c;
  }
  const zf = D / 2, f = n => String(n).replace('.', ',');
  const on = ortho('01-on' + (bos ? '-bos' : ''), 'on', -62, 62, -12, 192, [
    [[-W / 2, 0, zf], [W / 2, 0, zf], '50', 56],
    [[W / 2, 0, zf], [W / 2, HT, -D / 2], '180', 104],
    [[W / 2, 0, zf], [W / 2, HS, zf], '150', 50],
    [[-W / 2, HS, -D / 2], [-W / 2, HT, -D / 2], '30 alınlık', -56],
    ...SB.slice().reverse().map((y, i, a) => [[-W / 2, i ? a[i - 1] : 0, zf], [-W / 2, y, zf], i ? f(+(y - a[i - 1]).toFixed(1)) : f(y), -100]),
  ]);
  const yan = ortho('02-yan' + (bos ? '-bos' : ''), 'yan', -40, 40, -12, 192, [
    [[0, 0, D / 2], [0, 0, -D / 2], '33,7', 56],
    [[0, SB[0], Z1], [0, SB[0], Z0], '31 raf', -44],
    [[0, SB[0], Z1], [0, SB[0] + LIP, Z1], '5', -66],
    [[0, 0, -D / 2], [0, HT, -D / 2], '180', 100],
    [[0, 0, D / 2], [0, HS, D / 2], '150', -60],
  ]);
  const ust = ortho('03-ust' + (bos ? '-bos' : ''), 'ust', -45, 45, -32, 32, [
    [[-W / 2, 0, D / 2], [W / 2, 0, D / 2], '50', 56],
    [[W / 2, 0, D / 2], [W / 2, 0, -D / 2], '33,7', 56],
  ]);
  // perspektif
  yer.visible = true; yer.material.opacity = .22;
  R.setPixelRatio(1); R.setSize(1800, 2400, false); cam.aspect = 1800 / 2400; cam.fov = 26; cam.updateProjectionMatrix();
  yaw = -.62; pitch = .12; dist = 440; stand.position.x = 0; tgt.set(0, 92, 0);
  cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, tgt.y + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(tgt);
  R.setClearColor(0xf2f1ee, 1); R.clear(); R.render(sc, cam); out['04-perspektif' + (bos ? '-bos' : '')] = cv.toDataURL('image/png');
  // baski grafikleri
  if (!bos) {
    const st = STANDS[aktif];
    out['grafik-alinlik'] = alinlikCanvas(st).toDataURL('image/png');
    out['grafik-yan-panel'] = yanCanvas(st, 21).toDataURL('image/png');
    out['grafik-sirt'] = sirtCanvas(st).toDataURL('image/png');
    const bc = document.createElement('canvas'), d0 = dudakCanvas('X', '#fff'); bc.width = d0.width; bc.height = d0.height * 6 + 50; const bx = bc.getContext('2d'); bx.fillStyle = '#fff'; bx.fillRect(0, 0, bc.width, bc.height);
    st.raf.forEach(([lab], i) => bx.drawImage(dudakCanvas(lab, st.pal[i % st.pal.length]), 0, i * (d0.height + 10)));
    out['grafik-raf-bantlari'] = bc.toDataURL('image/png');
  }
  window.__TEKNIK = out;
}
})();
