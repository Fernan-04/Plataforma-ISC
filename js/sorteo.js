// =========================================================
// Portada · transición al abrir el Sorteo (solo visual)
// Clic normal: capa a pantalla completa con una ruedita y «Preparando el sorteo…»,
// y a los 700 ms navega a la ruleta en la misma pestaña (nunca más de 1 s).
// Ctrl / Cmd / Mayús / Alt / botón central: comportamiento normal del navegador.
// Con «reducir movimiento»: navegación directa, sin capa.
// =========================================================
const ESPERA = 700; // ms antes de navegar (máximo 1 s)

const RUEDA = `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
  <g class="sorteo-transicion__giro">
    ${["#6219F0", "#AA0CF3", "#2D0170", "#C9A8FF", "#6219F0", "#AA0CF3", "#2D0170", "#C9A8FF"].map((c, k) => {
      const a1 = (k * 45 - 90) * Math.PI / 180, a2 = ((k + 1) * 45 - 90) * Math.PI / 180;
      const p = (a) => `${(60 + 52 * Math.cos(a)).toFixed(2)} ${(60 + 52 * Math.sin(a)).toFixed(2)}`;
      return `<path d="M60 60 L${p(a1)} A52 52 0 0 1 ${p(a2)} Z" fill="${c}"/>`;
    }).join("")}
    <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
  </g>
  <circle cx="60" cy="60" r="10" fill="#181b31" stroke="#ffffff" stroke-width="3"/>
  <path d="M60 2 L68 16 L52 16 Z" fill="#ffffff"/>
</svg>`;

let quitarAlVolver = false;

function quitarCapa() {
  document.querySelectorAll(".sorteo-transicion").forEach((c) => c.remove());
}

export function prepararSorteo(raiz = document) {
  const enlace = raiz.querySelector(".puerta-enlace--sorteo");
  if (!enlace) return;

  // Si se vuelve con «Atrás», el navegador puede restaurar la portada con la capa puesta: se quita
  if (!quitarAlVolver) {
    window.addEventListener("pageshow", quitarCapa);
    quitarAlVolver = true;
  }

  enlace.addEventListener("click", (ev) => {
    // Abrir en pestaña nueva (Ctrl, Cmd, Mayús, Alt o botón central): lo hace el navegador, sin animación
    if (ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    // Menos movimiento: navegación directa
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    ev.preventDefault();
    const destino = enlace.href;
    quitarCapa();
    const capa = document.createElement("div");
    capa.className = "sorteo-transicion";
    capa.setAttribute("role", "status");
    capa.setAttribute("aria-live", "polite");
    capa.innerHTML = `<div class="sorteo-transicion__rueda">${RUEDA}</div><p class="sorteo-transicion__texto"></p>`;
    document.body.append(capa);
    // El texto se pone un instante después para que el lector de pantalla lo anuncie
    setTimeout(() => { capa.querySelector(".sorteo-transicion__texto").textContent = "Preparando el sorteo…"; }, 30);
    setTimeout(() => { window.location.assign(destino); }, ESPERA);
  });
}
