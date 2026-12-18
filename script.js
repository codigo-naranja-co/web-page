import { initArchive } from "./archivo.js";
import { printDemo, shutter } from "./movimiento.js?v=estampa-3";
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)],
  dialog = $("dialog");
function pop(id, title) {
  $("#demo").hidden = id !== "demo";
  $("#project").hidden = id !== "project";
  $("#dialogTitle").textContent = title;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
$(".close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left) dialog.close();
};
const menu = (active) => {
  $("nav").classList.toggle("open", active);
  $(".menu").setAttribute("aria-expanded", active);
};
$(".menu").onclick = () => menu(!$("nav").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!e.target.closest(".menu")) menu(false);
});
const sections = all("section,footer");
const header = $("header");
const theme = $('meta[name="theme-color"]');
function mark() {
  const scrolled = scrollY > 22;
  if (scrolled !== header.classList.contains("scrolled")) {
    header.classList.toggle("scrolled", scrolled);
    // Leer el color final de la paleta sin muestrear la transición del encabezado.
    theme.content = getComputedStyle(header).getPropertyValue("--header-color").trim();
  }
  let active = sections
    .filter((el) => !el.hidden && el.getBoundingClientRect().top < innerHeight * 0.4)
    .pop();
  all("nav a").forEach((a) => {
    if (a.hash === "#" + active?.id) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
addEventListener("scroll", mark, { passive: true });
addEventListener("pageshow", mark);
mark();
const timezone = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
function tick() {
  $("time").textContent = timezone.format(new Date());
}
tick();
setInterval(tick, 15000);
$("#year").textContent = new Date().getFullYear();
// La demo solo usa precios de ejemplo. No crea pedidos en el panel.
const modes = [
  {
    title: "B2B",
    sub: "Pedido mayorista",
    text: "Cada negocio ve su catálogo y sus precios. Si pide lo mismo cada semana, puede repetir la compra desde el historial.",
    hint: "Partimos de una compra anterior. Ajustá las cantidades para reponer lo que te hace falta.",
    initial: [12, 6, 8],
    prices: [18500, 7900, 5400],
  },
  {
    title: "B2C",
    sub: "Compra personal",
    text: "Quien compra para la casa elige por unidades, arma su carrito y puede seguir el pedido hasta que llegue.",
    hint: "Elegí cuántas unidades querés de cada producto y seguí tu pedido.",
    initial: [1, 2, 1],
    prices: [21900, 9900, 6800],
  },
];
const products = ["Café molido", "Granola", "Panela"],
  money = (x) => "$" + x.toLocaleString("es-CO");
let mode, qty, step;
const value = () => qty.reduce((acc, q, i) => acc + q * mode.prices[i], 0);
function choose(i = 0, print = true) {
  mode = modes[i];
  qty = [...mode.initial];
  all(".choices button").forEach((el, n) => el.setAttribute("aria-pressed", i === n));
  $("#explain").textContent = mode.text;
  $(".stamp").textContent = mode.title;
  $("#channel").textContent = mode.sub;
  $("#items").innerHTML = products
    .map(
      (name, n) =>
        '<div class="item"><span>' +
        qty[n] +
        "×</span><span>" +
        name +
        "</span><span>" +
        money(qty[n] * mode.prices[n]) +
        "</span></div>",
    )
    .join("");
  $("#amount").textContent = money(value());
  if (print) printDemo();
}
all(".choices button").forEach((el, i) => (el.onclick = () => choose(i)));
choose(0, false);
function totals() {
  all(".control").forEach((c, i) => {
    c.children[0].disabled = qty[i] === 0;
    c.children[1].textContent = qty[i];
    c.children[2].disabled = qty[i] === 99;
  });
  $("#sum").textContent = money(value());
  $("#advance").disabled = value() === 0;
}
function reset() {
  qty = [...mode.initial];
  step = 0;
  $("#instructions").textContent = mode.hint;
  $("#quantities").replaceChildren();
  products.forEach((name, i) => {
    let row = document.createElement("div");
    row.className = "line flex";
    row.innerHTML =
      "<div>" +
      name +
      "<small>" +
      money(mode.prices[i]) +
      ' por unidad</small></div><div class="control"><button aria-label="Quitar ' +
      name +
      '">−</button><span></span><button aria-label="Agregar ' +
      name +
      '">+</button></div>';
    row.querySelectorAll("button").forEach(
      (btn, k) =>
        (btn.onclick = () => {
          qty[i] += k ? 1 : -1;
          totals();
        }),
    );
    $("#quantities").append(row);
  });
  totals();
  renderStep();
}
function renderStep() {
  $("#cart").hidden = step > 0;
  $("#track").hidden = step === 0;
  $("#demoTitle").textContent = [
    "Armá tu pedido",
    "¡Pedido recibido!",
    "En preparación",
    "Ya va en camino",
    "¡Llegó tu pedido!",
  ][step];
  $("#note").textContent = [
    "",
    "El negocio ya puede ver la lista de productos en su panel.",
    "El equipo del negocio reúne los productos y prepara el paquete.",
    "El repartidor consulta los datos de entrega. Quien compró puede ver el nuevo estado desde la app.",
    "El repartidor confirma la entrega. El pedido queda guardado en el historial de compras.",
  ][step];
  $("#advance span").textContent = [
    "Simular pedido",
    "Ver preparación",
    "Ver despacho",
    "Ver entrega",
    "Volver a empezar",
  ][step];
  $("#advance use").setAttribute("href", step === 4 ? "#repeat-arrow" : "#arrow");
  all(".trail li").forEach((el, i) => el.classList.toggle("on", i < step));
}
$("#test").onclick = () => {
  reset();
  pop("demo", "Demo de pedidos · " + mode.title);
};
$("#advance").onclick = () => {
  if (step === 4) reset();
  else {
    step++;
    renderStep();
  }
  dialog.scrollTop = 0;
};

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
// Reservar la altura del texto más largo evita mover el contenido al cambiar de paso.
const steps = $(".steps"),
  buttons = all(".stepTitle"),
  answers = all(".answer");
function reserve() {
  const max = Math.ceil(Math.max(...all(".answer p").map((p) => p.getBoundingClientRect().height)));
  steps.style.setProperty("--space", max + "px");
}
reserve();
const measure = new ResizeObserver(reserve);
all(".answer p").forEach((p) => measure.observe(p));
document.fonts.ready.then(() => {
  reserve();
  requestAnimationFrame(() => steps.classList.add("ready"));
});
buttons.forEach(
  (button, i) =>
    (button.onclick = () => {
      steps.dataset.open = i;
      buttons.forEach((b, j) => {
        b.setAttribute("aria-expanded", i === j);
        b.setAttribute("aria-disabled", i === j);
        answers[j].inert = i !== j;
        answers[j].setAttribute("aria-hidden", i !== j);
      });
    }),
);

initArchive(pop, shutter);
