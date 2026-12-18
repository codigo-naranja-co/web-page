// Solo se admiten enlaces públicos y rutas relativas a este sitio.
function webURL(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value, document.baseURI);
    return url.protocol === "https:" || url.origin === location.origin ? url.href : "";
  } catch {
    return "";
  }
}

function validProject(project) {
  return (
    ["name", "type", "desc"].every(
      (key) => typeof project?.[key] === "string" && project[key].trim(),
    ) && webURL(project.url)
  );
}

export async function initArchive(openDialog, animate) {
  const archive = document.querySelector("#archivo");
  const find = (selector) => archive.querySelector(selector);
  const dialog = document.querySelector("dialog");
  const detail = (selector) => dialog.querySelector(selector);
  let projects;
  try {
    const response = await fetch("./proyectos.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    projects = data.filter(validProject);
    if (projects.length !== data.length)
      console.warn("Se omitieron proyectos incompletos en proyectos.json.");
  } catch (error) {
    console.error("No se pudo cargar proyectos.json", error);
    find(".archiveStatus").textContent =
      "No pudimos cargar las colaboraciones. Intentá recargar la página.";
    archive.removeAttribute("aria-busy");
    return;
  }
  if (!projects.length) {
    archive.removeAttribute("aria-busy");
    archive.hidden = true;
    document.querySelector('nav a[href="#archivo"]').hidden = true;
    return;
  }
  const count = projects.length;
  const number = (n) => String(n).padStart(2, "0");
  const bar = find(".index");
  const cover = find(".cover");
  const photo = detail("#caseimg");
  const frame = find(".frame");
  const buttons = projects.map((project, i) => {
    const button = document.createElement("button");
    const num = document.createElement("small");
    num.textContent = number(i + 1);
    button.append(num, project.name);
    button.setAttribute("aria-label", project.name);
    button.onclick = () => pick(i);
    bar.append(button);
    return button;
  });
  let index = 0;
  function setImage(img, path) {
    const src = webURL(path);
    img.hidden = !src;
    img.onerror = () => {
      img.hidden = true;
    };
    if (src) img.src = src;
    else img.removeAttribute("src");
  }
  function pick(i) {
    index = (i + count) % count;
    const project = projects[index];
    setImage(cover, project.image);
    find("#kind").textContent = project.type;
    find("#count").textContent = number(index + 1) + " / " + number(count);
    const heading = find(".intro h2");
    if (Array.isArray(project.lines) && project.lines.length === 2) {
      const em = document.createElement("em");
      em.textContent = project.lines[1];
      heading.replaceChildren(project.lines[0] + " ", em);
    } else heading.textContent = project.name;
    buttons.forEach((button, n) => button.setAttribute("aria-pressed", n === index));
    // Desplazar solo el índice, sin mover la página.
    const current = buttons[index];
    const offset = current.getBoundingClientRect().left - bar.getBoundingClientRect().left;
    if (offset < 0 || offset + current.offsetWidth > bar.clientWidth) bar.scrollLeft += offset;
    if (!dialog.open) animate();
  }
  function showProject() {
    const project = projects[index];
    detail("#category").textContent = project.type.toUpperCase();
    setImage(photo, project.image);
    detail("#caseTitle").textContent = project.title || project.name;
    detail("#story").textContent = project.desc;
    detail("#scope").textContent = project.scope || "";
    detail("#scope").hidden = detail("#scopeLabel").hidden = !project.scope;
    detail("#live").href = webURL(project.url);
    openDialog("project", project.name);
  }
  find(".archiveStatus").hidden = true;
  frame.hidden = false;
  find(".links").hidden = detail("#nextProject").hidden = count === 1;
  archive.removeAttribute("aria-busy");
  find(".visit").onclick = showProject;
  detail("#nextProject").onclick = () => {
    pick(index + 1);
    showProject();
  };
  find(".arrows button:first-child").onclick = () => pick(index - 1);
  find(".arrows button:last-child").onclick = () => pick(index + 1);
  let start;
  frame.addEventListener(
    "touchstart",
    (event) => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    },
    { passive: true },
  );
  frame.addEventListener(
    "touchend",
    (event) => {
      if (!start) return;
      const touch = event.changedTouches[0],
        x = touch.clientX - start.clientX,
        y = touch.clientY - start.clientY;
      if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.5) pick(index + (x < 0 ? 1 : -1));
      start = null;
    },
    { passive: true },
  );
  document.addEventListener("keydown", (event) => {
    if (
      dialog.open ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      !["ArrowLeft", "ArrowRight"].includes(event.key)
    )
      return;
    const box = archive.getBoundingClientRect();
    if (
      archive.contains(document.activeElement) ||
      (box.top < innerHeight / 2 && box.bottom > innerHeight / 2)
    ) {
      event.preventDefault();
      pick(index + (event.key === "ArrowRight" ? 1 : -1));
      if (bar.contains(document.activeElement)) buttons[index].focus({ preventScroll: true });
    }
  });
  pick(0);
}
