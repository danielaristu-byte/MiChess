/* =========================================================
   MICHESS PRO - BOTS CON PERSONALIDAD
   ========================================================= */

const PERSONALIDADES_BOT = [
  {
    id: "custom",
    nombre: "Stockfish IA (Personalizado)",
    elo: 1400,
    avatar: "🤖",
    titulo: "Motor",
    fraseInicio: "Listo para calcular variantes. ¡Suerte!",
    fraseCaptura: "Intercambio interesante.",
    fraseJaque: "Jaque. Cuidado con tu rey."
  },
  {
    id: "levy",
    nombre: "Levy Rozman (GothamChess)",
    elo: 2350,
    avatar: "🤓",
    titulo: "IM",
    fraseInicio: "¡Sacrifica LA TORRE! Vamos allá.",
    fraseCaptura: "¿De verdad me dejaste comer eso? ¡Increíble!",
    fraseJaque: "¡JAQUE! Esto va directo a un vídeo de YouTube."
  },
  {
    id: "leko",
    nombre: "Peter Leko",
    elo: 2700,
    avatar: "🧠",
    titulo: "GM",
    fraseInicio: "Busquemos una partida posicional sólida.",
    fraseCaptura: "Una simplificación muy limpia.",
    fraseJaque: "Jaque. La estructura empieza a ceder."
  },
  {
    id: "hikaru",
    nombre: "Hikaru Nakamura",
    elo: 2800,
    avatar: "⚡",
    titulo: "GM",
    fraseInicio: "No me importa, literalmente no me importa... ¡juguemos!",
    fraseCaptura: "Ok, me llevo esto. Muy rápido.",
    fraseJaque: "Jaque, jaque, jaque. Ya veo toda la línea."
  },
  {
    id: "magnus",
    nombre: "Magnus Carlsen",
    elo: 2880,
    avatar: "👑",
    titulo: "GM",
    fraseInicio: "Incluso en un final igualado encontraré ventaja.",
    fraseCaptura: "Gracias por el peón extra.",
    fraseJaque: "Jaque. No hay escapatoria."
  }
];

let botSeleccionadoActual = PERSONALIDADES_BOT[0];

function seleccionarPersonalidadBot(botId) {
  const encontrado = PERSONALIDADES_BOT.find(b => b.id === botId) || PERSONALIDADES_BOT[0];
  botSeleccionadoActual = encontrado;

  // Actualizar nombre, avatar y Elo en la tarjeta superior
  document.getElementById("rival-name").innerText = encontrado.nombre;
  document.getElementById("rival-avatar").innerText = encontrado.avatar;
  document.getElementById("rival-elo").innerText = `(${encontrado.elo})`;

  // Ajustar el deslizador de Elo automáticamente
  eloBotActual = encontrado.elo;
  const slider = document.querySelector('#bot-level-box input[type="range"]');
  if (slider) {
    slider.value = encontrado.elo;
    slider.disabled = (encontrado.id !== "custom"); // Bloquea el slider si elegiste un maestro
  }
  document.getElementById("bot-elo-display").innerText = `${encontrado.elo} Elo`;

  reiniciarPartida();
  document.getElementById("global-status").innerText = `${encontrado.avatar} ${encontrado.nombre}: "${encontrado.fraseInicio}"`;
}

