const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);

/* Azulejos: quatro desenhos simples; o painel nasce da rotação de cada peça, como nos de Athos Bulcão. */
const A = '#1d45c0', B = '#ffffff', I = '#ffc021', C = '#c9dbff', F = '#14328f';
const PARES = [[A, B], [B, A], [F, B], [I, A], [B, F], [A, C], [C, A], [B, I]];
const DESENHOS = [
  (c) => `<path d="M0 0h100A100 100 0 0 1 0 100z" fill="${c}"/>`,
  (c) => `<path d="M0 0h100v50H50v50H0z" fill="${c}"/><circle cx="75" cy="75" r="25" fill="${c}"/>`,
  (c) => `<path d="M0 0h100A100 100 0 0 1 0 100V60A60 60 0 0 0 60 0z" fill="${c}"/>`,
  (c) => `<path d="M0 100A100 100 0 0 1 100 0 100 100 0 0 1 0 100z" fill="${c}"/>`,
  (c) => `<path d="M0 50a50 50 0 0 1 100 0v50H0z" fill="${c}"/>`,
];
/* semente fixa: a primeira montagem é sempre a mesma, bem composta */
let semente = 41;
const sorte = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
const um = (lista) => lista[Math.floor(sorte() * lista.length)];
function peca() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), [fundo, forma] = um(PARES);
  svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('class', 'peca');
  svg.innerHTML = `<rect width="101.4" height="101.4" x="-.7" y="-.7" fill="${fundo}"/>${um(DESENHOS)(forma)}`;
  svg.giro = Math.floor(sorte() * 4); gira(svg, 0); return svg;
}
function gira(p, passos) { p.giro += passos; p.style.setProperty('--g', p.giro); }

const painel = $('painel'), pecas = Array.from({ length: 32 }, peca);
painel.append(...pecas);
if (!calmo) {
  pecas.forEach((p, i) => setTimeout(() => gira(p, 1), 150 + (i % 4) * 70 + Math.floor(i / 4) * 90));
  painel.addEventListener('pointerover', (e) => { const p = e.target.closest('.peca'); if (p) gira(p, 1); });
}
const botao = $('remontar'); botao.hidden = false;
botao.addEventListener('click', () => { semente = 1 + Math.floor(Math.random() * 1e9); pecas.forEach((p, i) => setTimeout(() => gira(p, 1 + Math.floor(sorte() * 3)), calmo ? 0 : i * 22)); });

/* As faixas giram conforme a página passa por elas. */
const faixas = [...document.querySelectorAll('[data-faixa]')].map((el) => { const lista = Array.from({ length: 26 }, peca); el.append(...lista); return { el, lista, base: lista.map((p) => p.giro) }; });
if (!calmo) {
  let espera = false;
  const passa = () => { espera = false; for (const { el, lista, base } of faixas) { const y = el.getBoundingClientRect().top; if (y < -200 || y > innerHeight + 200) continue; const k = (1 - y / innerHeight) * 9; lista.forEach((p, i) => { const g = base[i] + Math.max(0, Math.min(2, Math.floor(k - i * 0.32))); if (g !== p.giro) { p.giro = g; gira(p, 0); } }); } };
  addEventListener('scroll', () => { if (!espera) { espera = true; requestAnimationFrame(passa); } }, { passive: true });
}

/* Magias do Parallax */
const CENAS = {
  fogo: ['Florada de Cinzas: o chão floresce em fogo onde você mirou.', 'Personagem do Parallax cercado por chamas que brotam do chão'],
  agua: ['Fossa Abissal: um redemoinho que arrasta os inimigos para o centro.', 'Personagem do Parallax no centro de um redemoinho de água'],
  vento: ['Olho da Tormenta: uma tempestade que anda junto com quem a chamou.', 'Personagem do Parallax envolto por faixas de vento verde-claro'],
  antimagia: ['Silêncio Absoluto: por um instante, nenhuma magia funciona ali.', 'Personagem do Parallax em um círculo escuro com estilhaços vermelhos'],
};
const cena = $('cena'), magias = $('magias'); magias.hidden = false; let pedido = 0;
magias.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return; const id = b.dataset.m, n = ++pedido;
  for (const o of magias.children) o.setAttribute('aria-pressed', String(o === b));
  $('fala').textContent = CENAS[id][0];
  const nova = new Image(); nova.src = `img/parallax-${id}.webp`; cena.classList.add('troca');
  await Promise.all([nova.decode().catch(() => {}), new Promise((r) => setTimeout(r, calmo ? 0 : 220))]);
  if (n !== pedido) return; cena.src = nova.src; cena.alt = CENAS[id][1]; cena.classList.remove('troca');
});

/* Tecnologia -> projetos em que ela aparece */
const USOS = {
  Parallax: ['TypeScript', 'React', 'Three.js', 'Node.js', 'PostgreSQL', 'SQL', 'HTML e CSS', 'Vitest', 'Git'],
  Rivau: ['TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'Three.js', 'Supabase', 'PostgreSQL', 'SQL', 'HTML e CSS', 'Rust', 'Vitest', 'Git'],
  Tecnário: ['TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'Three.js', 'Supabase', 'PostgreSQL', 'SQL', 'HTML e CSS', 'Vitest', 'Playwright', 'Git'],
  'Cola Aí': ['TypeScript', 'React', 'Firebase', 'HTML e CSS', 'Vitest', 'Git'],
  'Gerenciador de tarefas': ['JavaScript', 'React', 'Node.js', 'Express', 'Prisma', 'SQLite', 'HTML e CSS', 'Git'],
  RadarPop: ['JavaScript', 'Node.js', 'Express', 'HTML e CSS', 'Git'],
  'orbit-sage': ['Python', 'Git'],
  'expense-analyst': ['Python', 'SQLite', 'SQL', 'Git'],
};
const TECS = ['TypeScript', 'JavaScript', 'Python', 'SQL', 'HTML e CSS', 'React', 'Next.js', 'Tailwind CSS', 'Three.js', 'Node.js', 'Express', 'Prisma', 'PostgreSQL', 'Supabase', 'Firebase', 'SQLite', 'Rust', 'Vitest', 'Playwright', 'Git'];
const chips = $('chips');
function mostra(tec) {
  const onde = Object.keys(USOS).filter((p) => USOS[p].includes(tec));
  for (const b of chips.children) b.setAttribute('aria-pressed', String(b.textContent === tec));
  $('frase').textContent = onde.length === 1 ? `Usei ${tec} em um projeto:` : `Usei ${tec} em ${onde.length} projetos:`;
  $('usos').replaceChildren(...onde.map((p) => Object.assign(document.createElement('li'), { textContent: p })));
}
chips.append(...TECS.map((t) => Object.assign(document.createElement('button'), { type: 'button', textContent: t })));
chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) mostra(b.textContent); });
$('lista-tec').hidden = true; $('onde-usei').hidden = false; mostra('TypeScript');
