/* =========================================================
   MICHESS PRO - BOTS CON PERSONALIDAD (BOTS.JS)
   ========================================================= */

const BOTS_FAMOSOS = [
  {
    id: "stockfish",
    nombre: "Stockfish IA (Estándar)",
    elo: 1400,
    avatar: "🤖",
    personalizado: false,
    frases: {
      inicio: "Motor Stockfish listo. Selecciona tu nivel de Elo.",
      capturaBot: "Intercambio calculado.",
      capturaUsuario: "Buena captura.",
      jaqueBot: "Jaque.",
      victoriaBot: "Jaque mate. Partida finalizada.",
      derrotaBot: "Has jugado con gran precisión."
    }
  },
  {
    id: "levy",
    nombre: "Levy Rozman (GothamChess)",
    elo: 2350,
    avatar: "👓",
    personalizado: true,
    frases: {
      inicio: "¡Hola! Soy Levy. ¡Espero que estés listo para sacrificar LA TORRE!",
      capturaBot: "¡BUM! ¡Gracias por esa pieza gratis, directo a YouTube!",
      capturaUsuario: "¡Oye! Esa pieza me hacía falta para mi plan...",
      jaqueBot: "¡JAQUE! ¿Viste venir esa táctica o estabas durmiendo?",
      victoriaBot: "¡GG! Buen intento, pero te falta ver más mis vídeos de aperturas.",
      derrotaBot: "¡¿QUÉ?! ¡Imposible! ¡Tienes que estar usando Stockfish!"
    }
  },
  {
    id: "hikaru",
    nombre: "Hikaru Nakamura",
    elo: 2800,
    avatar: "⚡",
    personalizado: true,
    frases: {
      inicio: "Vamos a jugar rápido. Literalmente no me importa nada, solo ganar.",
      capturaBot: "Toma, toma, toma... aquí y allá. Demasiado fácil.",
      capturaUsuario: "Interesante... bueno, no me importa, tengo compensación.",
      jaqueBot: "Jaque. ¿Ves? Ya tengo tres jugadas calculadas por delante.",
      victoriaBot: "Demasiado rápido para ti. ¡Siguiente partida!",
      derrotaBot: "Ok, bien jugado. Buena táctica al final, chat."
    }
  },
  {
    id: "magnus",
    nombre: "Magnus Carlsen",
    elo: 2882,
    avatar: "👑",
    personalizado: true,
    frases: {
      inicio: "Juguemos. Veamos cuánto tiempo puedes aguantar la presión.",
      capturaBot: "Una pequeña ventaja material es todo lo que necesito.",
      capturaUsuario: "No está mal. Me obligas a concentrarme un poco.",
      jaqueBot: "Jaque. Tu rey empieza a quedarse sin casillas.",
      victoriaBot: "Buena partida. El final ya estaba ganado hace veinte jugadas.",
      derrotaBot: "Impresionante. Hoy jugaste como un verdadero Campeón Mundial."
    }
  }
];

let botSeleccionado = BOTS_FAMOSOS[0];

document.addEventListener("DOMContentLoaded", () => {
  inyectarPanelBots();
  conectarReaccionesEnVivo();
});

function inyectarPanelBots() {
  const botLevelBox = document.getElementById("bot-level-box");
  if (!botLevelBox || !botLevelBox.parentNode) return;

  const contenedor = document.createElement("div");
  contenedor.id = "custom-bot-selector-box";
  contenedor.className = "panel-section";
  contenedor.innerHTML = `
    <label class="field-label" for="bot-personality-select">Rival / Bot</label>
    <select id="bot-personality-select">
      ${BOTS_FAMOSOS.map(b => `<option value="${b.id}">${b.avatar} ${b.nombre} (${b.elo})</option>`).join("")}
    </select>
    <div id="bot-chat-bubble" class="puzzle-feedback" style="text-align:left; font-size:13px; margin-top:4px; border-left: 3px solid var(--accent-green);">
      <strong>${botSeleccionado.avatar} ${botSeleccionado.nombre}:</strong> "${botSeleccionado.frases.inicio}"
    </div>
  `;

  // Insertar justo encima del deslizador de Elo en la pestaña Jugar
  botLevelBox.parentNode.insertBefore(contenedor, botLevelBox);

  const selectBot = document.getElementById("bot-personality-select");
  selectBot.addEventListener("change", (e) => {
    seleccionarBotPersonalidad(e.target.value);
  });
}

function seleccionarBotPersonalidad(botId) {
  const encontrado = BOTS_FAMOSOS.find(b => b.id === botId);
  if (!encontrado) return;

  botSeleccionado = encontrado;

  // Actualizar Elo en app.js y en el deslizador visual
  if (typeof eloBotActual !== "undefined") {
    eloBotActual = botSeleccionado.elo;
  }

  const slider = document.querySelector('#bot-level-box input[type="range"]');
  const displayElo = document.getElementById("bot-elo-display");
  const botLevelBox = document.getElementById("bot-level-box");

  if (slider) slider.value = botSeleccionado.elo;
  if (displayElo) displayElo.innerText = `${botSeleccionado.elo} Elo`;
  // Ocultar deslizador manual si es un bot famoso con Elo fijo
  if (botLevelBox) botLevelBox.style.display = botSeleccionado.personalizado ? "none" : "flex";

  actualizarTarjetaRivalUI();
  mostrarMensajeBot("inicio");

  if (typeof reiniciarPartida === "function") {
    reiniciarPartida();
  }
}

function actualizarTarjetaRivalUI() {
  const modo = document.getElementById("game-mode")?.value || "bot";
  if (modo !== "bot") return;

  const elName = document.getElementById("rival-name");
  const elAvatar = document.getElementById("rival-avatar");
  const elElo = document.getElementById("rival-elo");

  if (elName) elName.innerText = botSeleccionado.nombre;
  if (elAvatar) elAvatar.innerText = botSeleccionado.avatar;
  if (elElo) elElo.innerText = `(${botSeleccionado.elo})`;
}

function mostrarMensajeBot(tipoFrase) {
  const burbuja = document.getElementById("bot-chat-bubble");
  if (!burbuja || !botSeleccionado.frases[tipoFrase]) return;

  burbuja.innerHTML = `<strong>${botSeleccionado.avatar} ${botSeleccionado.nombre}:</strong> "${botSeleccionado.frases[tipoFrase]}"`;
}

// Interceptar movimientos y fin de partida de app.js sin modificar app.js
function conectarReaccionesEnVivo() {
  if (typeof procesarMovimientoCompletado === "function") {
    const originalProcesar = procesarMovimientoCompletado;
    window.procesarMovimientoCompletado = function (move) {
      originalProcesar(move);

      const modo = document.getElementById("game-mode")?.value || "bot";
      if (modo !== "bot" || (typeof modoPuzzleActivo !== "undefined" && modoPuzzleActivo)) return;

      const esTurnoBot = move.color !== colorJugador;

      if (game.in_checkmate()) {
        mostrarMensajeBot(esTurnoBot ? "victoriaBot" : "derrotaBot");
      } else if (game.in_check() && esTurnoBot) {
        mostrarMensajeBot("jaqueBot");
      } else if (move.captured) {
        mostrarMensajeBot(esTurnoBot ? "capturaBot" : "capturaUsuario");
      }
    };
  }

  if (typeof cambiarModoJuego === "function") {
    const originalCambiarModo = cambiarModoJuego;
    window.cambiarModoJuego = function () {
      originalCambiarModo();
      const modo = document.getElementById("game-mode")?.value || "bot";
      const customBox = document.getElementById("custom-bot-selector-box");
      if (customBox) customBox.style.display = modo === "bot" ? "flex" : "none";
      if (modo === "bot") {
        actualizarTarjetaRivalUI();
        const botLevelBox = document.getElementById("bot-level-box");
        if (botLevelBox) botLevelBox.style.display = botSeleccionado.personalizado ? "none" : "flex";
      }
    };
  }
}
