/* ============ CONFIGURACIÓN ============ */
// Carpeta donde pondrás tus imágenes (relativa a este archivo)
const IMG_DIR = "img/";

/* ---------- PESTAÑA 1: POSICIONES ----------
   [archivo de imagen, respuestas válidas separadas por |]
   Cambia cada nombre por el de tu imagen. Sin importar mayúsculas. */
const POS = [
  ["on.png",             "on"],
  ["in.png",             "in"],
  ["under.png",          "under"],
  ["next-to.png",        "next to|beside"],
  ["behind.png",         "behind"],
  ["in-front-of.png",    "in front of"],
  ["between.png",        "between"],
  ["above.png",          "above|over"],
  ["below.png",          "below"],
  ["near.png",           "near|close to"],
  ["far-from.png",       "far from"],
  ["to-the-left-of.png", "to the left of|left of"],
  ["to-the-right-of.png","to the right of|right of"]
];
const POS_OPTIONS = ["on","in","under","next to","behind","in front of","between","above","below","near","far from","to the left of","to the right of"];

/* ---------- PESTAÑA 2: OBJETOS ----------
   [español, respuestas válidas separadas por |] */
const VOC = [
  ["Cama","bed"],["Almohadas","pillows|pillow"],["Cobijas","blankets|blanket"],["Gato","cat"],
  ["Zapatos","shoes|shoe"],["Mochila","backpack"],["Espejo","mirror"],["Armarios","wardrobes|wardrobe"],
  ["Alfombra","carpet"],["Mesa de noche","nightstand"],["Libros","books|book"],["Planta","plant"],
  ["Lámpara","lamp"],["Cuadro","picture"],["Escritorio","desk"],["Computadora","computer"],
  ["Lápiz","pencil"],["Bolígrafo","pen"],["Silla","chair"],["Reloj","clock"],["Ventana","window"],
  ["Sillón (individual)","armchair"],["Sofá (para varias personas)","sofa"],["Mesa","table"],
  ["Vaso","glass"],["Televisor","television"],["Estantería","shelf"],["Perro","dog"]
];

/* ---------- PESTAÑA 3: ORACIONES (se generan al azar) ----------
   [singular es, plural es, género, singular en, plural en, solo plural?] */
const SUB = [
  ["gato","gatos","m","cat","cats"],["zapato","zapatos","m","shoe","shoes",1],
  ["mochila","mochilas","f","backpack","backpacks"],["bolso","bolsos","m","bag","bags"],
  ["espejo","espejos","m","mirror","mirrors"],["almohada","almohadas","f","pillow","pillows"],
  ["cobija","cobijas","f","blanket","blankets"],["libro","libros","m","book","books"],
  ["planta","plantas","f","plant","plants"],["lámpara","lámparas","f","lamp","lamps"],
  ["cuadro","cuadros","m","picture","pictures"],["lápiz","lápices","m","pencil","pencils"],
  ["bolígrafo","bolígrafos","m","pen","pens"],["vaso","vasos","m","glass","glasses"],
  ["reloj","relojes","m","clock","clocks"],["computadora","computadoras","f","computer","computers"],
  ["perro","perros","m","dog","dogs"]
];
// [español, género, inglés]
const PL = [
  ["cama","f","bed"],["mesa","f","table"],["escritorio","m","desk"],["silla","f","chair"],
  ["sofá","m","sofa"],["sillón","m","armchair"],["estantería","f","shelf"],["ventana","f","window"],
  ["televisor","m","television"],["alfombra","f","carpet"],["mesa de noche","f","nightstand"],["armario","m","wardrobe"]
];
const UNDER_OK = ["bed","table","desk","chair","sofa","armchair"];
const IN_OK = ["wardrobe","nightstand"];
// [español, inglés, lugares permitidos (null = todos), cantidad de lugares]
const PR = [
  ["sobre","on",p=>p[2]!=="window"],
  ["dentro de","in",p=>IN_OK.includes(p[2])],
  ["debajo de","under",p=>UNDER_OK.includes(p[2])],
  ["al lado de","next to",null],
  ["detrás de","behind",null],
  ["delante de","in front of",null],
  ["entre","between",null,2],
  ["encima de","above",p=>p[2]!=="window"],
  ["cerca de","near",null],
  ["lejos de","far from",null],
  ["a la izquierda de","to the left of",null],
  ["a la derecha de","to the right of",null]
];

/* ============ MOTOR DEL JUEGO ============ */
const NUMES = ["","","dos","tres","cuatro","cinco"], NUMEN = ["","one","two","three","four","five"];
const SYN = {"bedside tables":"nightstands","bedside table":"nightstand","night table":"nightstand","couches":"sofas","couch":"sofa",
  "tv":"television","paintings":"pictures","painting":"picture","laptops":"computers","laptop":"computer","rugs":"carpets","rug":"carpet",
  "closets":"wardrobes","closet":"wardrobe","bookshelves":"shelves","bookcases":"shelves","bookshelf":"shelf","bookcase":"shelf",
  "watches":"clocks","watch":"clock","cup":"glass","cups":"glasses","on top of":"on","inside":"in","below":"under","over":"above",
  "beside":"next to","close to":"near"};
const SYNK = Object.keys(SYN).sort((a,b)=>b.length-a.length);

function canon(s){
  let t = s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
  t = t.replace(/\bthere s\b/g,"there is");
  SYNK.forEach(k => { t = t.replace(new RegExp("\\b"+k+"\\b","g"), SYN[k]); });
  return t.replace(/\b(a|an)\b/g,"one");
}
const pick = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const cap = s => s[0].toUpperCase()+s.slice(1);

function sentence(pr, avoid){
  let s, a, b, c;
  do {
    s = pick(SUB);
    const ok = PL.filter(p => !pr[2] || pr[2](p));
    a = pick(ok);
    b = pr[3] ? pick(ok.filter(p => p !== a)) : null;
  } while (avoid && (s === avoid.s || a === avoid.a));
  c = s[5] ? 2 + Math.floor(Math.random()*4) : 1 + Math.floor(Math.random()*5);
  const def = p => (p[1]==="m" ? "el " : "la ") + p[0];
  let place;
  if (b) place = "entre " + def(a) + " y " + def(b);
  else if (pr[0].endsWith(" de") && a[1]==="m") place = pr[0].slice(0,-2) + "del " + a[0];
  else place = pr[0] + " " + def(a);
  const sub = c===1 ? (s[2]==="m" ? "un " : "una ") + s[0] : NUMES[c] + " " + s[1];
  const enSub = (c===1 ? "There is one " + s[3] : "There are " + NUMEN[c] + " " + s[4]);
  const enPlace = b ? "between the " + a[2] + " and the " + b[2] : pr[1] + " the " + a[2];
  return {s, a, q: cap("hay " + sub + " " + place + "."), ans: enSub + " " + enPlace + "."};
}
function sentDeck(){
  const d = [];
  PR.forEach(pr => {
    const x = sentence(pr), y = sentence(pr, x);
    [x,y].forEach(z => d.push({inst:"Traduce la oración al inglés", q:z.q, ans:z.ans, ok:v=>canon(v)===canon(z.ans)}));
  });
  return d;
}
const posQ = ([f,ans]) => ({inst:"¿Qué posición muestra la imagen? Escríbela en inglés", q:"", img:f, ans:ans.split("|")[0],
  ok:v=>ans.split("|").map(canon).includes(canon(v))});
const objQ = ([es,ans]) => ({inst:"¿Cómo se dice en inglés?", q:es, ans:ans.split("|")[0],
  ok:v=>{const strip=t=>canon(t).replace(/^(the|one) /,""); return ans.split("|").map(strip).includes(strip(v));}});

let mode = "pos", S, score = 0, streak = 0;
const $ = id => document.getElementById(id);

function start(m){
  mode = m || mode;
  const d = mode==="pos" ? shuffle(POS.map(posQ)) : mode==="obj" ? shuffle(VOC.map(objQ)) : shuffle(sentDeck());
  S = {d, i:0, hits:0, answered:false};
  document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.m===mode));
  paint();
}
function stats(){ $("sc").textContent = score; $("st").textContent = streak; }

function paint(){
  stats();
  const card = $("card");
  if (S.i >= S.d.length){
    const pct = Math.round(S.hits/S.d.length*100);
    card.innerHTML = `<div class="end"><div class="big">${pct>=80?"🏆":pct>=50?"👍":"💪"}</div>
      <h2>${S.hits} de ${S.d.length} correctas (${pct}%)</h2>
      <p>${pct>=80?"¡Excelente trabajo!":pct>=50?"Vas bien, sigue practicando.":"Inténtalo otra vez, cada ronda mejora."}</p>
      <div class="row"><button class="btn" id="again">Jugar otra ronda</button></div></div>`;
    $("again").onclick = () => start();
    return;
  }
  const q = S.d[S.i];
  const img = q.img ? `<div class="imgbox"><img src="${IMG_DIR}${q.img}" alt="" onerror="this.parentNode.innerHTML='<span>Coloca aquí la imagen:<br>${IMG_DIR}${q.img}</span>'"></div>` : "";
  const opts = mode==="pos" ? `<details><summary>Ver lista de posiciones</summary><div class="opts">${POS_OPTIONS.map(o=>`<span>${o}</span>`).join("")}</div></details>` : "";
  card.innerHTML = `<div class="bar"><i style="width:${S.i/S.d.length*100}%"></i></div>
    <div class="count">Pregunta ${S.i+1} de ${S.d.length}</div>
    <p class="inst">${q.inst}</p>${img}
    ${q.q?`<div class="q">${q.q}</div>`:""}
    <input id="ans" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escribe aquí…" aria-label="Tu respuesta">
    <div class="row"><button class="btn ghost" id="skip">No sé</button><button class="btn" id="go">Comprobar</button></div>
    <div id="fb" aria-live="polite"></div>${opts}`;
  S.answered = false;
  $("go").onclick = act;
  $("skip").onclick = () => { if(!S.answered) check(true); };
  $("ans").onkeydown = e => { if(e.key==="Enter") act(); };
  $("ans").focus();
}
function act(){ S.answered ? next() : check(false); }
function check(skipped){
  const q = S.d[S.i], inp = $("ans"), v = inp.value;
  if (!skipped && !v.trim()) return;
  const good = !skipped && q.ok(v);
  S.answered = true; inp.disabled = true;
  if (good){ S.hits++; streak++; score += 10 + Math.min(streak,5)*2; }
  else streak = 0;
  stats();
  const fb = $("fb");
  fb.className = "fb " + (good ? "ok pop" : "no shake");
  fb.innerHTML = good ? `¡Correcto!<small>${q.ans}</small>` : `Respuesta correcta:<small>${q.ans}</small>`;
  $("go").textContent = S.i+1 >= S.d.length ? "Ver resultado" : "Siguiente";
  $("skip").style.display = "none";
  $("go").focus();
}
function next(){ S.i++; paint(); }

document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => start(b.dataset.m));
start("pos");
