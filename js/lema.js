// =========================================================
// Portada · mensaje rotativo (solo visual)
// Cambia de mensaje cada 5 s, en bucle. Al tocar un punto muestra ese
// mensaje y reinicia los 5 s. Pausa con el mouse encima (solo en equipos
// con mouse), con la pestaña oculta o con el botón de pausa.
// Con «reducir movimiento» sigue rotando, pero el cambio es instantáneo (CSS).
// =========================================================
const INTERVALO = 5000;
let activo = null; // rotador en marcha (solo uno a la vez)

export function detenerLema() {
  if (!activo) return;
  clearInterval(activo.timer);
  document.removeEventListener("visibilitychange", activo.alCambiarVisibilidad);
  activo = null;
}

export function iniciarLema(raiz = document) {
  detenerLema(); // evita temporizadores duplicados si la portada se vuelve a pintar
  const bloque = raiz.querySelector(".lema");
  if (!bloque) return;
  const msgs = [...bloque.querySelectorAll(".lema__msg")];
  const radios = [...bloque.querySelectorAll(".lema__radio")];
  const boton = bloque.querySelector(".lema__pausa");
  if (msgs.length < 2) return;

  const conMouse = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false;
  const estado = { timer: null, i: 0, encima: false, pausado: false, alCambiarVisibilidad: null };
  activo = estado;

  function mostrar(n) {
    estado.i = (n + msgs.length) % msgs.length;
    msgs.forEach((m, k) => {
      const si = k === estado.i;
      m.classList.toggle("lema__msg--activo", si);
      m.setAttribute("aria-hidden", si ? "false" : "true");
    });
    radios.forEach((r, k) => { r.checked = k === estado.i; });
  }

  // Un solo temporizador: siempre se limpia antes de crear otro
  function programar() {
    clearInterval(estado.timer);
    estado.timer = null;
    if (activo !== estado || estado.pausado || estado.encima || document.hidden) return;
    estado.timer = setInterval(() => {
      if (!bloque.isConnected) { detenerLema(); return; } // la portada ya no está en pantalla
      mostrar(estado.i + 1);
    }, INTERVALO);
  }

  radios.forEach((r, k) => r.addEventListener("change", () => { if (r.checked) { mostrar(k); programar(); } }));

  if (conMouse) {
    bloque.addEventListener("mouseenter", () => { estado.encima = true; programar(); });
    bloque.addEventListener("mouseleave", () => { estado.encima = false; programar(); });
  }

  estado.alCambiarVisibilidad = () => programar();
  document.addEventListener("visibilitychange", estado.alCambiarVisibilidad);

  if (boton) {
    boton.addEventListener("click", () => {
      estado.pausado = !estado.pausado;
      boton.setAttribute("aria-pressed", String(estado.pausado));
      boton.setAttribute("aria-label", estado.pausado ? "Reanudar el cambio automático de mensajes" : "Pausar el cambio automático de mensajes");
      bloque.classList.toggle("lema--pausado", estado.pausado);
      programar();
    });
  }

  mostrar(0);
  programar();
}
