const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const rm = matchMedia("(prefers-reduced-motion:reduce)"),
  paper = $(".slip"),
  seal = $(".stamp"),
  machine = $(".device"),
  frame = $(".frame"),
  stroke = $(".breath path"),
  stack = $("#stack"),
  art = $(".n");
const clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => x * x * (3 - 2 * x);
const fruit = $(".fruit"),
  hero = $("#inicio"),
  slots = all(".shutters i"),
  thread = $(".breath"),
  foot = $("footer");
let run = 0,
  lock = false,
  playing = [],
  spinStart = -1e4;
const length = stroke.getTotalLength();
stroke.style.strokeDasharray = "1 1";
function feed(f) {
  const press = ease(clamp((f - 0.8) / 0.2));
  seal.style.opacity = press;
  seal.style.transform = "rotate(12deg) scale(" + (1 + 1.9 * (1 - press)) + ")";
  paper.style.transform = "translateY(" + -100 * (1 - ease(clamp(f * 1.28))) + "%)";
  machine.style.transform = "rotate(" + (-5 + Math.sin(press * Math.PI) * 4) + "deg)";
}
export function printDemo() {
  if (rm.matches) {
    feed(1);
    return;
  }
  cancelAnimationFrame(run);
  lock = true;
  const start = performance.now();
  function roll(now) {
    const t = clamp((now - start) / 1080);
    feed(Math.floor(t * 18) / 18);
    if (t < 1) run = requestAnimationFrame(roll);
  }
  run = requestAnimationFrame(roll);
}
$(".printer").onclick = printDemo;

// Capas vectoriales de la N del estudio.
const layers = [];
for (let i = 0; i <= 15; i++) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M-148 -155H-45L49 -8L43 -155H148V155H45L-49 7L-43 155H-148Z");
  path.setAttribute("stroke-linejoin", "round");
  stack.append(path);
  layers.push(path);
}
let tx = 0,
  ty = 0,
  dx = 0,
  dy = 0,
  busy = false;
art.addEventListener("pointermove", (e) => {
  let r = art.getBoundingClientRect();
  tx = (e.clientX - r.left) / r.width - 0.5;
  ty = (e.clientY - r.top) / r.height - 0.5;
  queue();
});
art.addEventListener("pointerleave", () => {
  tx = ty = 0;
  queue();
});
const letters = all("h1 b");
function play(el, keys, duration, delay = 0, easing = "cubic-bezier(.2,.72,.26,1)") {
  if (rm.matches || !el) return;
  const anim = el.animate(keys, { duration, delay, easing, fill: "backwards" });
  playing.push(anim);
  anim.onfinish = anim.oncancel = () => {
    playing = playing.filter((x) => x !== anim);
  };
}
function cancel() {
  quiet();
  for (const a of playing) a.cancel();
  playing = [];
  spinStart = -1e4;
}

// Un bloqueo de reproducción automática no cambia la preferencia del visitante.
const sw = $("#sound"),
  soundKey = "codigo-naranja:sonido",
  AC = window.AudioContext || window.webkitAudioContext;
let ctx,
  wantsSound = true,
  pendingIntro = null,
  voices = [];
try {
  wantsSound = localStorage.getItem(soundKey) !== "off";
} catch {
  // Sin almacenamiento, la elección se mantiene durante esta visita.
}
if (!AC) sw.hidden = true;
function quiet() {
  pendingIntro = null;
  for (const v of voices) {
    try {
      v.stop();
    } catch {}
  }
  voices = [];
}
function soundActive() {
  return wantsSound && ctx?.state === "running";
}
function syncSound() {
  const on = soundActive();
  // Si el navegador espera un gesto, el botón reproduce en lugar de cambiar la preferencia.
  if (wantsSound && !on) {
    sw.removeAttribute("aria-pressed");
    sw.title = "Sonido habilitado. Toca para escuchar la portada";
    sw.setAttribute("aria-label", sw.title);
    return;
  }
  sw.setAttribute("aria-pressed", String(wantsSound));
  sw.setAttribute("aria-label", "Sonido de portada");
  sw.title = on ? "Silenciar portada" : "Activar sonido y repetir portada";
  if (!on || pendingIntro === null) return;
  const elapsed = (performance.now() - pendingIntro) / 1000;
  pendingIntro = null;
  // Si el navegador se desbloquea después del primer golpe, esperar a la próxima portada.
  if (!document.hidden && elapsed < 0.21) impacts(elapsed);
}
function startSound(playIntro) {
  if (!AC || !wantsSound) return;
  try {
    if (!ctx || ctx.state === "closed") {
      ctx = new AC();
      ctx.onstatechange = syncSound;
    }
    if (playIntro && !document.hidden) pendingIntro = performance.now();
    if (ctx.state !== "running") ctx.resume().then(syncSound, syncSound);
    syncSound();
  } catch {
    pendingIntro = null;
    sw.title = "Audio no disponible en este navegador";
  }
}
function impacts(elapsed) {
  quiet();
  const start = ctx.currentTime - elapsed;
  function hit(at, stamp, pitch) {
    const t = start + at,
      len = stamp ? 0.235 : 0.097;
    const buffer = ctx.createBuffer(1, Math.ceil(len * ctx.sampleRate), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let mem = 0,
      seed = 27;
    for (let i = 0; i < data.length; i++) {
      const s = i / ctx.sampleRate;
      seed = (seed * 16807) % 2147483647;
      const raw = seed / 1073741824 - 1;
      mem += 0.33 * (raw - mem);
      const phase = 2 * Math.PI * pitch * (s + 0.014 * (1 - Math.exp(-s * 80)));
      const env = Math.min(1, s / 0.0017) * Math.min(1, (len - s) / 0.008);
      const tap = 0.6 * Math.sin(phase) + 0.28 * Math.sin(phase * 1.94);
      const sound = stamp
        ? 0.34 * tap * Math.exp(-s * 24) +
          0.52 * mem * Math.exp(-s * 40) +
          0.14 * (raw - mem) * Math.exp(-Math.abs(s - 0.028) * 65)
        : 0.18 * tap * Math.exp(-s * 48) + 0.29 * mem * Math.exp(-s * 84);
      data[i] = env * sound;
    }
    const voice = ctx.createBufferSource();
    voice.buffer = buffer;
    voice.connect(ctx.destination);
    voice.start(t);
    voices.push(voice);
  }
  [0.21, 0.365, 0.52].forEach((t, i) => hit(t, false, 285 - 30 * i));
  hit(0.625, true, 105);
}
sw.onclick = () => {
  wantsSound = !soundActive();
  try {
    localStorage.setItem(soundKey, wantsSound ? "on" : "off");
  } catch {}
  if (!wantsSound) {
    quiet();
    syncSound();
  } else if (!rm.matches && visibleSection() === hero) {
    cancel();
    intro();
  } else {
    startSound(rm.matches);
  }
};
// Un toque de navegación puede desbloquear el audio, sin disparar golpes fuera de tiempo.
document.addEventListener("click", (event) => {
  if (!event.isTrusted || !wantsSound || soundActive() || event.target.closest(".soundbar")) return;
  pendingIntro = null;
  startSound(false);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) quiet();
});
syncSound();

function intro(isEnd = false) {
  if (!isEnd) startSound(true);
  const scope = isEnd ? foot : hero,
    target = scope.querySelector(".player,.finalart"),
    title = scope.querySelector("h1,.loud");

  const lines = isEnd ? [title] : letters;
  lines.forEach((el, i) =>
    play(
      el,
      [
        { scale: 1.55, opacity: 0, rotate: "-8deg", offset: 0 },
        { scale: 0.95, opacity: 1, rotate: "1deg", offset: 0.57 },
        { scale: 1.04, rotate: "-1deg", offset: 0.78 },
        { scale: 1, rotate: "0deg" },
      ],
      390,
      i * 155,
      "linear",
    ),
  );
  play(
    target.querySelector(".popart"),
    [
      { rotate: "-45deg", scale: 0 },
      { rotate: "6deg", scale: 1.12 },
      { rotate: "0deg", scale: 1 },
    ],
    550,
    320,
  );
  play(
    target.querySelector("img"),
    [{ clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0)" }],
    355,
    505,
    "steps(8,end)",
  );
}
export function shutter() {
  slots.forEach((el, i) => {
    el.getAnimations().forEach((x) => x.cancel());
    play(el, [{ transform: "scaleY(1.04)" }, { transform: "scaleY(0)" }], 530, i * 38);
  });
}
function study() {
  spinStart = performance.now();
  queue();
  play(
    $(".n svg"),
    [
      { scale: 0.6, rotate: "-18deg" },
      { scale: 1.05, rotate: "4deg" },
      { scale: 1, rotate: "0deg" },
    ],
    655,
  );
}
function visibleSection() {
  const center = (innerHeight + $("header").getBoundingClientRect().bottom) * 0.5;
  return (
    [hero, $("#producto"), thread, $("#estudio"), $("#archivo"), foot].find((el) => {
      const r = el.getBoundingClientRect();
      return r.top <= center && r.bottom >= center;
    }) || hero
  );
}
function replay() {
  if (rm.matches) return;
  cancel();
  const current = visibleSection();
  if (current === hero || current === foot) intro(current === foot);
  else if (current.id === "producto") {
    printDemo();
    play($("#producto h2"), [{ clipPath: "inset(0 98% 0 0)" }, { clipPath: "inset(0)" }], 540);
  } else if (current.id === "estudio") study();
  else if (current === thread) {
    spinStart = performance.now();
    queue();
  } else shutter();
}
layers.forEach((el, i) => {
  el.setAttribute("stroke-width", i === 15 ? "4.8" : "3.5");
  el.setAttribute("stroke", "#171711");
  el.setAttribute("fill", i === 15 ? "#ff572e" : ["#171710", "#fff2ce", "#ff572e"][i % 3]);
});
// Mantener el radio de la rodaja dentro del área visible, incluso cuando el SVG es más ancho que la pantalla.
let first = 0,
  last = 1;
function safeEnds() {
  const svg = stroke.ownerSVGElement,
    box = svg.getBoundingClientRect(),
    scale = 1440 / box.width;
  function where(x) {
    let lo = 0,
      hi = 1;
    for (let j = 0; j < 18; j++) {
      const mid = (lo + hi) / 2;
      if (stroke.getPointAtLength(length * mid).x < x) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }
  first = where(-box.left * scale + 58);
  last = where((document.documentElement.clientWidth - box.left) * scale - 58);
}
safeEnds();
new ResizeObserver(() => {
  safeEnds();
  queue();
}).observe(stroke.ownerSVGElement);

// Agrupar los cambios de scroll y puntero en un solo cuadro.
function motion(now = performance.now()) {
  busy = false;
  const vp = innerHeight,
    off = rm.matches;
  const r = machine.parentElement.getBoundingClientRect(),
    m = art.getBoundingClientRect(),
    w = thread.getBoundingClientRect(),
    a = frame.getBoundingClientRect();
  if (r.top > vp || r.bottom < 0 || off) {
    lock = false;
    cancelAnimationFrame(run);
  }
  // Dejar que la impresora entre en pantalla antes de desplegar el recibo.
  const delay = Math.min(80, vp * 0.08);
  const span = Math.min(r.height * 0.99, vp * 0.61);
  if (!lock) feed(off ? 1 : clamp((vp - r.top - delay) / span));
  let pulse = off ? 1 : clamp((now - spinStart) / 1150);
  if (pulse < 1) queue();
  let along = off ? 1 : ease(clamp((vp - w.top) / (vp * 0.68 + w.height * 0.45)));
  if (pulse < 1 && w.top < vp && w.bottom > 0) along = along * ease(pulse);
  const travel = along;
  along = first + (last - first) * travel;
  stroke.style.strokeDashoffset = (1 - travel) * (1 - first);
  fruit.style.opacity = off ? 1 : clamp(12 * Math.min(travel, 1 - travel));
  const pos = stroke.getPointAtLength(length * along);

  fruit.setAttribute(
    "transform",
    "translate(" +
      pos.x +
      " " +
      (pos.y - 25 - 38 * Math.abs(Math.sin(along * Math.PI * 4))) +
      ") rotate(" +
      along * 1240 +
      ")",
  );
  if ((m.bottom >= -100 && m.top <= vp + 100) || off) {
    const phase = off ? 0.55 : clamp((vp - m.top) / (vp + m.height));
    dx += (tx - dx) * 0.12;
    dy += (ty - dy) * 0.12;
    const u = off ? 0 : dx,
      v = off ? 0 : dy;
    layers.forEach((el, i) => {
      const z = 0.5 - i / 15;
      const angle = (phase - 0.41) * 6 + u * 1.8 + (1 - ease(pulse)) * Math.PI * 2;
      const rad = z * 1.48 + angle;
      const x = 252 + Math.sin(rad) * 79 - 28 * Math.sin(angle),
        y = 245 + Math.cos(rad) * 62 - 22 * Math.cos(angle);
      const turn = z * 40 - 7 + v * 25;
      el.setAttribute(
        "transform",
        "translate(" + x + " " + y + ") rotate(" + turn + ") skewX(-7) scale(.86)",
      );
    });
    if (!off && Math.abs(tx - dx) + Math.abs(ty - dy) > 0.002) queue();
  }
  const open = off ? 1 : ease(clamp((vp - a.top) / (vp * 0.54)));
  frame.style.clipPath = "polygon(0 0,100% 0,100% " + (60 + 40 * open) + "%,0 100%)";
}
function queue() {
  if (!busy) {
    busy = true;
    requestAnimationFrame(motion);
  }
}
const observer = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting || rm.matches) continue;
      if (e.target === frame) shutter();
      if (e.target === foot) intro(true);
      if (e.target === hero && scrollY > 150 && !wantsSound) intro();
    }
  },
  { threshold: 0.24 },
);
[hero, frame, foot].forEach((el) => observer.observe(el));
$("#replay").onclick = replay;
document.addEventListener("keydown", (e) => {
  if ($("dialog").open || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.key.toLowerCase() === "r") replay();
});
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
rm.addEventListener("change", () => {
  cancel();
  queue();
});
motion();
if (rm.matches || visibleSection() !== hero) startSound(false);
replay();
document.fonts.ready.then(queue);
