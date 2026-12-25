/* Xavier iPhones: comportamento da página. O aparelho 3D fica em phone.js */
{
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const WA = '5584987305807', wa = m => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(m);
const guarda = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const root = document.documentElement;
let calmo = matchMedia('(prefers-reduced-motion:reduce)').matches || !!guarda.get('calmo');
root.classList.toggle('calm', calmo);

/* ---------- aparelho 3D: carrega depois do primeiro desenho da página ---------- */
let P = null, onde = 'hero', serv = 0;
const canvas = $('#phone'), stage = $('#stage'), slot = $('#slot'), topo = $('#topo'), legendas = $('#legendas'), svg = $('svg', legendas), abrir = $('#abrir');
const js = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
const abre = v => { if (!P) return; P.open(v); topo.classList.toggle('open', v); abrir.setAttribute('aria-pressed', v); abrir.textContent = v ? 'Fechar o aparelho' : 'Abrir o aparelho'; if (v) requestAnimationFrame(legenda); };
const tags = $$('a', legendas).map(a => ({ a, k: a.dataset.k, r: a.dataset.r, l: svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'line')), c: svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'circle')) }));
function legenda() {
  if (!P || !P.opened) return;
  const pts = P.points(), W = stage.clientWidth, H = stage.clientHeight;
  for (const lado of ['t', 'b']) {
    const g = tags.filter(t => t.r === lado).map(t => ({ t, x: pts[t.k][0], y: pts[t.k][1], w: t.a.offsetWidth })).sort((a, b) => a.x - b.x);
    /* afasta as legendas umas das outras sem sair da tela */
    let min = 8; g.forEach(o => { o.px = Math.max(o.x, min + o.w / 2); min = o.px + o.w / 2 + 6; });
    let max = W - 8; [...g].reverse().forEach(o => { o.px = Math.min(o.px, max - o.w / 2); max = o.px - o.w / 2 - 6; });
    const py = lado === 't' ? Math.max(20, Math.min(...g.map(o => o.y)) - 74) : Math.min(H + 8, Math.max(...g.map(o => o.y)) + 74);
    g.forEach(({ t, x, y, px }) => { t.a.style.left = px + 'px'; t.a.style.top = py + 'px'; for (const [k, v] of Object.entries({ x1: x, y1: y, x2: px, y2: py + (lado === 't' ? 20 : -20) })) t.l.setAttribute(k, v); t.c.setAttribute('cx', x); t.c.setAttribute('cy', y); t.c.setAttribute('r', 2.5); });
  }
}
const liga3D = async () => {
  /* internet lenta: mostra a foto do aparelho e, quando o 3D chega, ele já vem montado */
  let tardou = false; const espera = setTimeout(() => { tardou = true; root.classList.add('espera'); }, 1200);
  try { await js('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'); await js('phone.js?v=251225b'); P = window.XPhone(canvas, { still: calmo, montado: tardou, onFrame: a => a && legenda() }); } catch (e) { P = null; }
  clearTimeout(espera);
  if (!P) { root.classList.add('sem3d'); abrir.hidden = true; return; }
  root.classList.add('gl'); P.size(); lugar(true);
  if (location.hash === '#aberto') abre(true);
};
requestAnimationFrame(() => setTimeout(liga3D, 30));

/* girar com o dedo; toque curto abre e fecha */
{ let x0 = 0, y0 = 0, lx = 0, on = false, andou = false;
  stage.addEventListener('pointerdown', e => { if (e.target.closest('a')) return; on = true; andou = false; x0 = lx = e.clientX; y0 = e.clientY; });
  addEventListener('pointermove', e => { if (!on || !P) return; if (Math.abs(e.clientX - x0) > 6) andou = true; if (andou) P.drag(e.clientX - lx); lx = e.clientX; }, { passive: true });
  const fim = e => { if (!on) return; on = false; if (P) { P.drop(); if (e.type === 'pointerup' && !andou && Math.abs(e.clientY - y0) < 8) abre(!P.opened); } };
  addEventListener('pointerup', fim); addEventListener('pointercancel', fim); }
abrir.addEventListener('click', () => abre(!P?.opened));
tags.forEach(({ a }) => a.addEventListener('click', () => { hold = Date.now() + 9000; show(+a.dataset.s); }));

/* ---------- serviços: trocam sozinhos; o clique escolhe e segura um pouco ---------- */
const li = $$('#plist li'), DUR = 5200, orcar = $('#orcar'), pdesc = $('#pdesc');
const NOMES = ['troca de tela', 'troca de bateria', 'conector de carga', 'tampa traseira', 'vidro da câmera', 'Face ID'];
let timer = 0, hold = 0;
$('#pecas').style.setProperty('--dur', DUR + 'ms');
function show(i) {
  serv = i; li.forEach((e, k) => { e.classList.toggle('on', k === i); $('button', e).setAttribute('aria-pressed', k === i); });
  orcar.textContent = 'Orçar ' + NOMES[i]; pdesc.textContent = $('i', li[i]).textContent;
  const p = $('#plist'); if (p.scrollWidth > p.clientWidth + 4) p.scrollTo({ left: li[i].offsetLeft - 20, behavior: calmo ? 'auto' : 'smooth' });
  if (P && onde === 'pecas') P.service(i);
}
const agenda = () => { clearTimeout(timer); if (onde !== 'pecas' || calmo) return; timer = setTimeout(() => { show((serv + 1) % li.length); agenda(); }, Math.max(DUR, hold - Date.now())); };
li.forEach((e, i) => $('button', e).addEventListener('click', () => { hold = Date.now() + 10400; show(i); agenda(); }));
show(0);

/* ---------- antes e depois ---------- */
const bas = $$('.ba'), setP = (b, v) => { v = Math.max(0, Math.min(100, v)); b.style.setProperty('--p', v + '%'); $('input', b).value = v;
  /* a emenda entre as fotos tem a curva da marca, mais larga no meio e fina nas pontas */
  const e = [], d = [], m = []; for (let i = 0; i <= 24; i++) { const y = i / 24, x = v + 17 * Math.cos(Math.PI * y), w = .12 + 1.35 * Math.sin(Math.PI * y) ** 1.5, Y = (y * 100).toFixed(2); e.push((x - w).toFixed(2) + ' ' + Y); d.unshift((x + w).toFixed(2) + ' ' + Y); m.push(x.toFixed(2) + '% ' + Y + '%'); }
  b.lastFita.setAttribute('d', 'M' + e.concat(d).join('L') + 'Z'); $('.aft', b).style.clipPath = 'polygon(' + m.join(',') + ',110% 100%,110% 0%)'; };
bas.forEach(b => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'fita'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('aria-hidden', 'true'); b.lastFita = s.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')); $('.aft', b).after(s); b.classList.add('s'); setP(b, 50); });
bas.forEach(b => {
  const inp = $('input', b), kn = $('.knob', b), meu = () => { b.dataset.user = 1; };
  inp.addEventListener('input', () => { meu(); setP(b, +inp.value); });
  const mv = e => { const r = b.getBoundingClientRect(); setP(b, (e.clientX - r.left) / r.width * 100); };
  kn.addEventListener('pointerdown', e => { e.preventDefault(); meu(); b.classList.add('drag'); kn.setPointerCapture(e.pointerId); mv(e); });
  kn.addEventListener('pointermove', e => { if (b.classList.contains('drag')) mv(e); });
  ['pointerup', 'pointercancel'].forEach(t => kn.addEventListener(t, () => b.classList.remove('drag')));
});
const vistos = new Set(); let raf = 0;
const varre = t => { raf = 0; if (calmo) return; vistos.forEach(b => { if (!b.dataset.user) setP(b, 50 + 34 * Math.sin(t / 1000 * 1.05 + bas.indexOf(b) * 1.3)); }); if (vistos.size) raf = requestAnimationFrame(varre); };
const obsBa = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)); if (vistos.size && !raf) raf = requestAnimationFrame(varre); }, { threshold: .2 });
bas.forEach(b => obsBa.observe(b));
/* no celular: os três consertos passam com o dedo ou pelos botões */
{ const cs = $('#cases'), fg = $$('figure', cs), pb = $$('#pg button'), alvo = i => fg[i].offsetLeft - fg[0].offsetLeft;
  const marca = () => { const fim = cs.scrollLeft >= cs.scrollWidth - cs.clientWidth - 4; let k = 0; fg.forEach((f, i) => { if (Math.abs(alvo(i) - cs.scrollLeft) < Math.abs(alvo(k) - cs.scrollLeft)) k = i; }); if (fim) k = fg.length - 1; pb.forEach((x, i) => x.setAttribute('aria-current', i === k)); };
  cs.addEventListener('scroll', marca, { passive: true });
  pb.forEach((x, i) => x.addEventListener('click', () => cs.scrollTo({ left: alvo(i), behavior: calmo ? 'auto' : 'smooth' }))); }

/* ---------- diferenciais, como nos stories ---------- */
const dif = $('#diferenciais'), fi = [...$('#fpic').children], fa = $$('#ftxt article'), st = $$('#steps button'), FD = 5600; let fk = 0, ft = 0, fin = false;
dif.style.setProperty('--fdur', FD + 'ms');
const fshow = k => { fk = (k + 4) % 4; [fi, fa].forEach(l => l.forEach((e, i) => e.classList.toggle('on', i === fk))); st.forEach((e, i) => { e.className = i < fk ? 'f' : ''; if (i === fk) { void e.offsetWidth; e.className = calmo ? 'f' : fin ? 'now' : ''; } }); };
const fnext = () => { clearTimeout(ft); if (fin && !calmo) ft = setTimeout(() => { fshow(fk + 1); fnext(); }, FD); };
const fgo = k => { fshow(k); fnext(); };
st.forEach((b, i) => b.addEventListener('click', () => fgo(i)));
$('#fpic').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); fgo(fk + (e.clientX < r.left + r.width * .3 ? -1 : 1)); });
$('#ftxt').addEventListener('click', () => fgo(fk + 1));
fshow(0);
const obsF = new IntersectionObserver(es => es.forEach(e => { const v = e.isIntersecting; if (v === fin) return; fin = v; if (v) fgo(fk); else clearTimeout(ft); }), { threshold: .3 }); obsF.observe(dif);

/* ---------- sacola ---------- */
const sac = Object.assign({}, guarda.get('sacola')), cards = $$('.card'), brl = c => 'R$ ' + (c / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+,)/g, '.');
const sacola = $('#sacola');
const pinta = () => {
  let n = 0, tot = 0; const ls = [];
  cards.forEach(c => { const q = sac[c.dataset.id] || 0, pr = +c.dataset.p, nome = $('h3', c).textContent, bx = $('.qty', c); n += q; tot += q * pr; bx.classList.toggle('has', q > 0); $('output', bx).textContent = q; $('.more', bx).setAttribute('aria-label', q ? 'Mais um ' + nome : 'Adicionar ' + nome); if (q) ls.push(`${q}x ${nome} (${brl(pr)})`); });
  $('#s-tot').textContent = n ? `${n} ${n > 1 ? 'itens' : 'item'}, ${brl(tot)}` : ''; $('#s-ir').href = wa(`Olá! Quero pedir:\n${ls.join('\n')}\nTotal dos produtos: ${brl(tot)}\nMeu CEP é: `);
  sacola.classList.toggle('up', n > 0); guarda.set('sacola', sac); return n;
};
cards.forEach(c => { const d = document.createElement('div'); d.className = 'qty'; d.innerHTML = '<button type="button" class="less"></button><output></output><button type="button" class="more">Adicionar</button>'; $('div', c).appendChild(d); const id = c.dataset.id; $('.less', d).setAttribute('aria-label', 'Menos um ' + $('h3', c).textContent); $('.more', d).onclick = () => { sac[id] = Math.min(9, (sac[id] || 0) + 1); pinta(); frame(); }; $('.less', d).onclick = () => { sac[id] = Math.max(0, (sac[id] || 0) - 1); pinta(); frame(); }; });

/* ---------- montador de orçamento ---------- */
const MOD = [['Linha 17', ['iPhone 17 Pro Max', 'iPhone 17 Pro', 'iPhone Air', 'iPhone 17']], ['Linha 16', ['iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 16 Plus', 'iPhone 16', 'iPhone 16e']], ['Linha 15', ['iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 15 Plus', 'iPhone 15']], ['Linha 14', ['iPhone 14 Pro Max', 'iPhone 14 Pro', 'iPhone 14 Plus', 'iPhone 14']], ['Linha 13', ['iPhone 13 Pro Max', 'iPhone 13 Pro', 'iPhone 13', 'iPhone 13 mini']], ['Linha 12', ['iPhone 12 Pro Max', 'iPhone 12 Pro', 'iPhone 12', 'iPhone 12 mini']], ['Linha 11', ['iPhone 11 Pro Max', 'iPhone 11 Pro', 'iPhone 11']], ['Outros', ['iPhone XS Max', 'iPhone XS', 'iPhone XR', 'iPhone X', 'iPhone SE', 'iPhone 8 ou anterior', 'iPhone de outro modelo', 'iPhone, não sei o modelo']]];
$('#modelo').append(...MOD.map(([g, l]) => { const o = document.createElement('optgroup'); o.label = g; o.append(...l.map(m => new Option(m, m))); return o; }));
const form = $('#form'), campos = $$('input,select', form), val = e => /radio|checkbox/.test(e.type) ? e.checked : e.value;
const salvo = guarda.get('orc'); if (salvo) campos.forEach(e => { if (!(e.id in salvo)) return; if (/radio|checkbox/.test(e.type)) e.checked = salvo[e.id]; else e.value = salvo[e.id]; });
const escreve = () => {
  const ios = $('#ap-i').checked, busca = $('#en-b').checked;
  $('#so-i').hidden = !ios; $('#so-a').hidden = ios; $$('.ios').forEach(e => { e.hidden = !ios; }); $('#so-b').hidden = !busca;
  const ap = ios ? $('#modelo').value || 'iPhone' : $('#modelo-a').value.trim() || 'Android';
  const pr = $$('#probs input:checked').filter(e => !e.closest('label').hidden).map(e => e.value), det = $('#det').value.trim(), bai = $('#bairro').value.trim();
  const l = ['Olá! Quero um orçamento.', 'Aparelho: ' + ap]; if (pr.length) l.push('Conserto: ' + pr.join(', ')); if (det) l.push('O que houve: ' + det); l.push(busca ? 'Busca: quero que busquem' + (bai ? ' em ' + bai : '') : 'Entrega: combino por aqui');
  $('#msg').textContent = l.join('\n'); $('#enviar').href = wa(l.join('\n')); guarda.set('orc', Object.fromEntries(campos.map(e => [e.id, val(e)])));
};
form.addEventListener('input', escreve); form.addEventListener('submit', e => { e.preventDefault(); $('#enviar').click(); });
orcar.addEventListener('click', () => { $('#ap-i').checked = true; $('#p' + serv).checked = true; escreve(); });
escreve();

/* ---------- rolagem ---------- */
const nav = $('#nav'), pecas = $('#pecas'), orc = $('#orcamento'), bench = $('#bench'), doca = $('#doca'), links = $$('.go a', nav), alvos = links.map(a => $(a.hash));
function lugar(forca) {
  const pr = pecas.getBoundingClientRect(), tr = topo.getBoundingClientRect(), h = innerHeight;
  const q = pr.top < h * .55 && pr.bottom > h * .4 ? 'pecas' : tr.bottom > h * .25 ? 'hero' : 'fora';
  if (q === onde && !forca) return; onde = q; clearTimeout(timer);
  if (q !== 'hero' && P?.opened) abre(false);
  if (P) { if (q === 'fora') P.on(false); else { (q === 'pecas' ? slot : stage).prepend(canvas); P.on(true); P.size(); if (q === 'hero') P.hero(); } }
  if (q === 'pecas') { show(serv); agenda(); }
}
function frame() {
  lugar(); const h = innerHeight; nav.classList.toggle('solid', scrollY > 24);
  let at = -1; alvos.forEach((e, i) => { const r = e.getBoundingClientRect(); if (r.top < h * .5 && r.bottom > h * .5) at = i; }); links.forEach((a, i) => i === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  const o = orc.getBoundingClientRect(), b = bench.getBoundingClientRect(); /* a luz da bancada acende quando você chega */
  bench.style.setProperty('--dark', calmo ? 0 : Math.max(0, Math.min(.92, (b.top + b.height * .35 - h * .55) / (h * .45))));
  const n = Object.values(sac).some(Boolean); doca.classList.toggle('up', !n && onde === 'fora' && o.top > h * .7); sacola.classList.toggle('up', n && !(o.top < h * .6 && o.bottom > h * .4));
}
pinta();
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, { passive: true });
addEventListener('resize', () => { P?.size(); frame(); }); frame();
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1 }); $$('.rv').forEach(e => io.observe(e));

/* ---------- pausar tudo o que se mexe sozinho ---------- */
const pausar = $('#pausar'), rot = () => { pausar.setAttribute('aria-pressed', calmo); pausar.textContent = calmo ? 'Ligar animações' : 'Pausar animações'; }; rot();
pausar.addEventListener('click', () => { calmo = !calmo; guarda.set('calmo', calmo); root.classList.toggle('calm', calmo); P?.still(calmo); rot(); agenda(); fgo(fk); if (vistos.size && !raf) raf = requestAnimationFrame(varre); });
}
