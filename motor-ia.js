/* =========================================================
   MICHESS PRO - MOTOR DE INTELIGENCIA ARTIFICIAL (STOCKFISH)
   ========================================================= */

let stockfishWorker = null;
let stockfishListo = false;
let evaluacionActual = 0.0; // En peones (+ ventaja blancas, - ventaja negras)
let callbackJugadaBot = null;
let callbackSugerencia = null;
let callbackAnalisisPosicion = null;

// Inicializa Stockfish cargándolo desde CDN mediante un Blob Worker para evitar bloqueos CORS
async function iniciarMotorStockfish() {
  try {
    const stockfishURL = "https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js";
    const response = await fetch(stockfishURL);
    const scriptText = await response.text();
    const blob = new Blob([scriptText], { type: "application/javascript" });
    stockfishWorker = new Worker(URL.createObjectURL(blob));

    stockfishWorker.onmessage = function (evento) {
      procesarMensajeStockfish(evento.data);
    };

    stockfishWorker.postMessage("uci");
    stockfishWorker.postMessage("isready");
  } catch (error) {
    console.warn("No se pudo cargar Stockfish externo, activando motor táctico local de respaldo.", error);
    stockfishListo = false;
  }
}

function procesarMensajeStockfish(linea) {
  if (typeof linea !== "string") return;

  if (linea === "readyok") {
    stockfishListo = true;
    console.log("Stockfish IA listo y operativo.");
  }

  // Capturar evaluación en centipeones o mate
  if (linea.includes("score cp ")) {
    const match = linea.match(/score cp (-?\d+)/);
    if (match) {
      let cp = parseInt(match[1], 10);
      // Stockfish evalúa desde el turno actual; lo normalizamos siempre a perspectiva de Blancas
      if (typeof game !== "undefined" && game.turn() === "b") cp = -cp;
      evaluacionActual = cp / 100;
      actualizarBarraEvaluacion(evaluacionActual, false);
    }
  } else if (linea.includes("score mate ")) {
    const match = linea.match(/score mate (-?\d+)/);
    if (match) {
      let mateEn = parseInt(match[1], 10);
      if (typeof game !== "undefined" && game.turn() === "b") mateEn = -mateEn;
      actualizarBarraEvaluacion(mateEn, true);
    }
  }

  // Capturar mejor jugada encontrada
  if (linea.startsWith("bestmove ")) {
    const partes = linea.split(" ");
    const mejorJugadaUCI = partes[1];

    if (callbackAnalisisPosicion) {
      const cb = callbackAnalisisPosicion;
      callbackAnalisisPosicion = null;
      cb(evaluacionActual, mejorJugadaUCI);
      return;
    }

    if (callbackSugerencia) {
      const cb = callbackSugerencia;
      callbackSugerencia = null;
      cb(mejorJugadaUCI);
      return;
    }

    if (callbackJugadaBot) {
      const cb = callbackJugadaBot;
      callbackJugadaBot = null;
      cb(mejorJugadaUCI);
    }
  }
}

// Actualiza visualmente la barra lateral de ventaja
function actualizarBarraEvaluacion(valor, esMate) {
  const fillEl = document.getElementById("eval-bar-fill");
  const scoreEl = document.getElementById("eval-score");
  if (!fillEl || !scoreEl) return;

  if (esMate) {
    scoreEl.innerText = `M${Math.abs(valor)}`;
    fillEl.style.height = valor > 0 ? "100%" : "0%";
    return;
  }

  const texto = valor > 0 ? `+${valor.toFixed(1)}` : valor.toFixed(1);
  scoreEl.innerText = texto;

  // Convertir ventaja en peones a porcentaje de barra (sigmoide suave)
  const porcentaje = 50 + (50 * (2 / (1 + Math.exp(-0.4 * valor)) - 1));
  const limitado = Math.max(5, Math.min(95, porcentaje));
  fillEl.style.height = `${limitado}%`;
}
// Solicita una jugada al bot regulando su fuerza según el Elo elegido (400 - 3000)
function solicitarJugadaIA(fen, eloSeleccionado, callback) {
  // Si Stockfish no cargó (por falta de red), usamos el motor táctico local integrado
  if (!stockfishListo || !stockfishWorker) {
    const jugadaLocal = calcularJugadaLocalRespaldo(eloSeleccionado);
    setTimeout(() => callback(jugadaLocal), 350);
    return;
  }

  callbackJugadaBot = callback;

  // Mapear Elo (400 - 3000) a Skill Level (0 - 20) y profundidad de búsqueda
  const skillLevel = Math.max(0, Math.min(20, Math.round((eloSeleccionado - 400) / 130)));
  const profundidad = eloSeleccionado < 1000 ? 2 : eloSeleccionado < 1600 ? 6 : eloSeleccionado < 2200 ? 11 : 15;

  stockfishWorker.postMessage(`setoption name Skill Level value ${skillLevel}`);
  stockfishWorker.postMessage(`position fen ${fen}`);
  stockfishWorker.postMessage(`go depth ${profundidad}`);
}

// Evalúa la posición actual sin mover piezas (para la barra de ventaja o sugerencias)
function evaluarPosicionActual(fen, profundidad, callback) {
  if (!stockfishListo || !stockfishWorker) {
    const evalMaterial = evaluarMaterialSimple();
    actualizarBarraEvaluacion(evalMaterial, false);
    if (callback) callback(evalMaterial, null);
    return;
  }

  callbackAnalisisPosicion = callback || null;
  stockfishWorker.postMessage("setoption name Skill Level value 20");
  stockfishWorker.postMessage(`position fen ${fen}`);
  stockfishWorker.postMessage(`go depth ${profundidad}`);
}

// Dibuja una flecha verde en el tablero desde la casilla origen hasta destino (ej. "e2", "e4")
function dibujarFlechaTablero(origen, destino, color = "rgba(129, 182, 76, 0.85)") {
  const svg = document.getElementById("board-arrows");
  if (!svg) return;

  const coords = { a: 0, b: 1, c: 2, d: 3, e: 4, f: 5, g: 6, h: 7 };
  const estaInvertido = typeof board !== "undefined" && board.orientation() === "black";

  function obtenerCentro(casilla) {
    let col = coords[casilla[0]];
    let fila = 8 - parseInt(casilla[1], 10);
    if (estaInvertido) {
      col = 7 - col;
      fila = 7 - fila;
    }
    return { x: col * 100 + 50, y: fila * 100 + 50 };
  }

  const p1 = obtenerCentro(origen);
  const p2 = obtenerCentro(destino);

  svg.innerHTML = `
    <defs>
      <marker id="arrowhead" markerWidth="4" markerHeight="4" refX="2.5" refY="2" orient="auto">
        <polygon points="0 0, 4 2, 0 4" fill="${color}" />
      </marker>
    </defs>
    <line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}"
          stroke="${color}" stroke-width="14" stroke-linecap="round"
          marker-end="url(#arrowhead)" />
  `;
}

function limpiarFlechasTablero() {
  const svg = document.getElementById("board-arrows");
  if (svg) svg.innerHTML = "";
}

// --- MOTOR TÁCTICO DE RESPALDO (Funciona incluso 100 % sin internet) ---
const VALOR_PIEZAS = { p: 1, n: 3, b: 3.2, r: 5, q: 9, k: 0 };

function evaluarMaterialSimple() {
  if (typeof game === "undefined") return 0;
  const tablero = game.board();
  let total = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const pieza = tablero[r][c];
      if (pieza) {
        const val = VALOR_PIEZAS[pieza.type] || 0;
        total += pieza.color === "w" ? val : -val;
      }
    }
  }
  return total;
}

function calcularJugadaLocalRespaldo(elo) {
  const movimientos = game.moves({ verbose: true });
  if (movimientos.length === 0) return null;

  // En niveles bajos mete más aleatoriedad
  if (elo < 900 && Math.random() < 0.6) {
    const m = movimientos[Math.floor(Math.random() * movimientos.length)];
    return m.from + m.to + (m.promotion || "");
  }

  let mejorMov = movimientos[0];
  let mejorPuntuacion = game.turn() === "w" ? -9999 : 9999;

  for (const mov of movimientos) {
    game.move(mov);
    let score = evaluarMaterialSimple();
    if (game.in_checkmate()) score = game.turn() === "b" ? 999 : -999;
    game.undo();

    if (game.turn() === "w" && score > mejorPuntuacion) {
      mejorPuntuacion = score;
      mejorMov = mov;
    } else if (game.turn() === "b" && score < mejorPuntuacion) {
      mejorPuntuacion = score;
      mejorMov = mov;
    }
  }

  return mejorMov.from + mejorMov.to + (mejorMov.promotion || "");
}
