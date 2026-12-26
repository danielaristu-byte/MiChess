/* =========================================================
   MICHESS PRO - MOTOR PRINCIPAL DE LA APLICACIÓN (APP.JS)
   ========================================================= */

let board = null;
let game = new Chess();
let colorJugador = "w";
let eloBotActual = 1400;

// Variables de reloj con incremento
let tiempoBlancas = 600;
let tiempoNegras = 600;
let incrementoSegundos = 0;
let intervaloReloj = null;
let relojEnMarcha = false;

// Variables de navegación por el historial (ver jugadas pasadas)
let indiceHistorialVisualizado = -1; // -1 significa en vivo (última jugada)
let historialCompletoFEN = [];

// --- INICIALIZACIÓN AL CARGAR LA PÁGINA ---
document.addEventListener("DOMContentLoaded", () => {
  if (typeof cargarPerfilUsuario === "function") cargarPerfilUsuario();
  if (typeof iniciarMotorStockfish === "function") iniciarMotorStockfish();

  inicializarTablero();
  reiniciarPartida();
  configurarAtajosTeclado();
});

function inicializarTablero() {
  board = Chessboard("tablero", {
    draggable: true,
    position: "start",
    pieceTheme: generarPiezaSVG,
    onDragStart: alEmpezarArrastre,
    onDrop: alSoltarPieza,
    onSnapEnd: () => {
      if (indiceHistorialVisualizado === -1) {
        board.position(game.fen());
      }
    }
  });
}

function generarPiezaSVG(pieza) {
  const simbolos = {
    wK: "♔", wQ: "♕", wR: "♖", wB: "♗", wN: "♘", wP: "♙",
    bK: "♚", bQ: "♛", bR: "♜", bB: "♝", bN: "♞", bP: "♟"
  };
  const esBlanca = pieza[0] === "w";
  const fill = esBlanca ? "#ffffff" : "#111111";
  const stroke = esBlanca ? "#000000" : "#ffffff";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45">
    <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" font-size="36" fill="${fill}" stroke="${stroke}" stroke-width="1.2">${simbolos[pieza]}</text>
  </svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

//-- SINTETIZADOR DE SONIDOS (WEB AUDIO API) ---
const contextoAudio = new (window.AudioContext || window.webkitAudioContext)();

function reproducirSonido(tipo) {
  const chkSonido = document.getElementById("opt-sound");
  if (chkSonido && !chkSonido.checked) return;
  if (contextoAudio.state === "suspended") contextoAudio.resume();

  const osc = contextoAudio.createOscillator();
  const gain = contextoAudio.createGain();
  osc.connect(gain);
  gain.connect(contextoAudio.destination);

  const ahora = contextoAudio.currentTime;

  if (tipo === "move") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(280, ahora);
    osc.frequency.exponentialRampToValueAtTime(110, ahora + 0.08);
    gain.gain.setValueAtTime(0.22, ahora);
    osc.start(ahora);
    osc.stop(ahora + 0.08);
  } else if (tipo === "capture") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(190, ahora);
    osc.frequency.exponentialRampToValueAtTime(55, ahora + 0.14);
    gain.gain.setValueAtTime(0.35, ahora);
    osc.start(ahora);
    osc.stop(ahora + 0.14);
  } else if (tipo === "check") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(540, ahora);
    gain.gain.setValueAtTime(0.2, ahora);
    osc.start(ahora);
    osc.stop(ahora + 0.22);
  } else if (tipo === "win") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(440, ahora);
    osc.frequency.setValueAtTime(554, ahora + 0.12);
    osc.frequency.setValueAtTime(659, ahora + 0.24);
    gain.gain.setValueAtTime(0.25, ahora);
    osc.start(ahora);
    osc.stop(ahora + 0.4);
  } else if (tipo === "error") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(150, ahora);
    osc.frequency.linearRampToValueAtTime(90, ahora + 0.25);
    gain.gain.setValueAtTime(0.25, ahora);
    osc.start(ahora);
    osc.stop(ahora + 0.25);
  }
}

// --- CONTROL DE RELOJES E INCREMENTO ---
function formatearReloj(segundos) {
  if (segundos <= 0) return "00:00";
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

function arrancarReloj() {
  if (intervaloReloj) clearInterval(intervaloReloj);
  if (tiempoBlancas === 0 && tiempoNegras === 0) return;

  intervaloReloj = setInterval(() => {
    if (game.game_over() || (typeof modoPuzzleActivo !== "undefined" && modoPuzzleActivo)) {
      clearInterval(intervaloReloj);
      return;
    }

    if (game.turn() === "w") {
      tiempoBlancas--;
      actualizarVisualRelojes();
      if (tiempoBlancas <= 0) terminarPartida("b", "Tiempo agotado");
    } else {
      tiempoNegras--;
      actualizarVisualRelojes();
      if (tiempoNegras <= 0) terminarPartida("w", "Tiempo agotado");
    }
  }, 1000);
}

function actualizarVisualRelojes() {
  const elW = document.getElementById("clock-white");
  const elB = document.getElementById("clock-black");
  if (!elW || !elB) return;

  const sinLimite = document.getElementById("time-control")?.value === "0|0";
  elW.innerText = sinLimite ? "∞" : formatearReloj(tiempoBlancas);
  elB.innerText = sinLimite ? "∞" : formatearReloj(tiempoNegras);

  elW.classList.toggle("active", game.turn() === "w");
  elB.classList.toggle("active", game.turn() === "b");
  elW.classList.toggle("low-time", !sinLimite && tiempoBlancas <= 15);
  elB.classList.toggle("low-time", !sinLimite && tiempoNegras <= 15);
}

// --- GESTIÓN DE MOVIMIENTOS EN EL TABLERO ---
function alEmpezarArrastre(source, piece) {
  // Si el usuario está mirando una jugada antigua del historial, vuelve al presente primero
  if (indiceHistorialVisualizado !== -1) {
    irAlFinal();
    return false;
  }

  if (game.game_over()) return false;

  // En modo puzzle solo deja mover el color al que le toca resolver
  if (typeof modoPuzzleActivo !== "undefined" && modoPuzzleActivo) {
    if ((game.turn() === "w" && piece.search(/^b/) !== -1) ||
        (game.turn() === "b" && piece.search(/^w/) !== -1)) {
      return false;
    }
    return true;
  }

  const modo = document.getElementById("game-mode")?.value || "bot";
  if (modo === "bot") {
    if (colorJugador === "w" && piece.search(/^b/) !== -1) return false;
    if (colorJugador === "b" && piece.search(/^w/) !== -1) return false;
  }

  if ((game.turn() === "w" && piece.search(/^b/) !== -1) ||
      (game.turn() === "b" && piece.search(/^w/) !== -1)) {
    return false;
  }
  return true;
}

function alSoltarPieza(source, target) {
  const move = game.move({ from: source, to: target, promotion: "q" });
  if (move === null) return "snapback";

  // Si estamos en modo Puzzles, delegamos la validación a puzzles.js
  if (typeof modoPuzzleActivo !== "undefined" && modoPuzzleActivo) {
    verificarMovimientoPuzzle(move);
    return;
  }

  // Aplicar incremento de tiempo al jugador que acaba de mover
  if (relojEnMarcha && incrementoSegundos > 0) {
    if (move.color === "w") tiempoBlancas += incrementoSegundos;
    else tiempoNegras += incrementoSegundos;
  }

  if (!relojEnMarcha) {
    relojEnMarcha = true;
    arrancarReloj();
  }

  procesarMovimientoCompletado(move);

  // Si jugamos contra el bot y no ha terminado la partida, le toca a Stockfish
  const modo = document.getElementById("game-mode")?.value || "bot";
  if (modo === "bot" && !game.game_over() && game.turn() !== colorJugador) {
    document.getElementById("global-status").innerText = "🤖 Stockfish está pensando...";
    setTimeout(ejecutarTurnoIA, 250);
  }
}
// --- TURNO DE STOCKFISH Y PROCESAMIENTO DE JUGADAS ---
function ejecutarTurnoIA() {
  if (game.game_over()) return;

  solicitarJugadaIA(game.fen(), eloBotActual, (jugadaUCI) => {
    if (!jugadaUCI) return;
    const from = jugadaUCI.slice(0, 2);
    const to = jugadaUCI.slice(2, 4);
    const prom = jugadaUCI[4] || "q";

    const move = game.move({ from, to, promotion: prom });
    if (move) {
      if (relojEnMarcha && incrementoSegundos > 0) {
        if (move.color === "w") tiempoBlancas += incrementoSegundos;
        else tiempoNegras += incrementoSegundos;
      }
      board.position(game.fen());
      procesarMovimientoCompletado(move);
    }
  });
}

function procesarMovimientoCompletado(move) {
  limpiarFlechasTablero();
  historialCompletoFEN.push(game.fen());
  indiceHistorialVisualizado = -1;

  // Efectos de sonido
  if (game.in_check()) reproducirSonido("check");
  else if (move.captured) reproducirSonido("capture");
  else reproducirSonido("move");

  // Resaltar casillas de origen y destino
  $("#tablero .square-55d63").removeClass("highlight-last");
  $(`#tablero .square-${move.from}`).addClass("highlight-last");
  $(`#tablero .square-${move.to}`).addClass("highlight-last");

  actualizarInterfazCompleta();

  // Evaluar posición en vivo para actualizar la barra lateral
  if (typeof evaluarPosicionActual === "function") {
    evaluarPosicionActual(game.fen(), 8);
  }

  // Comprobar fin de partida
  if (game.in_checkmate()) {
    const ganador = game.turn() === "w" ? "b" : "w";
    terminarPartida(ganador, "Jaque Mate");
  } else if (game.in_stalemate()) {
    terminarPartida("draw", "Tablas por Rey Ahogado");
  } else if (game.in_threefold_repetition()) {
    terminarPartida("draw", "Tablas por Triple Repetición");
  } else if (game.insufficient_material()) {
    terminarPartida("draw", "Tablas por Material Insuficiente");
  } else if (game.in_draw()) {
    terminarPartida("draw", "Tablas (Regla de 50 movimientos)");
  }
}

// --- ACTUALIZACIÓN DE INTERFAZ, HISTORIAL Y PIEZAS CAPTURADAS ---
function actualizarInterfazCompleta() {
  actualizarVisualRelojes();

  // Estado superior
  const statusEl = document.getElementById("global-status");
  if (statusEl && !game.game_over()) {
    const turnoTexto = game.turn() === "w" ? "Mueven Blancas" : "Mueven Negras";
    const jaqueTexto = game.in_check() ? " — ¡JAQUE!" : "";
    statusEl.innerText = `${turnoTexto}${jaqueTexto}`;
  }

  // Detectar apertura en vivo
  const historial = game.history();
  if (typeof detectarAperturaActual === "function") {
    detectarAperturaActual(historial);
  }

  // Renderizar tabla de movimientos
  const moveListEl = document.getElementById("move-list");
  if (moveListEl) {
    moveListEl.innerHTML = "";
    for (let i = 0; i < historial.length; i += 2) {
      const num = Math.floor(i / 2) + 1;
      const wMove = historial[i] || "";
      const bMove = historial[i + 1] || "";

      const row = document.createElement("div");
      row.className = "move-row";
      row.innerHTML = `
        <span class="move-num">${num}.</span>
        <span class="move-cell ${indiceHistorialVisualizado === i ? "current" : ""}" onclick="saltarAJugada(${i})">${wMove}</span>
        <span class="move-cell ${indiceHistorialVisualizado === i + 1 ? "current" : ""}" onclick="saltarAJugada(${i + 1})">${bMove}</span>
      `;
      moveListEl.appendChild(row);
    }
    moveListEl.scrollTop = moveListEl.scrollHeight;
  }

  actualizarPiezasCapturadas();
}

function actualizarPiezasCapturadas() {
  const iniciales = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const actualesW = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  const actualesB = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  const iconosW = { p: "♙", n: "♘", b: "♗", r: "♖", q: "♕" };
  const iconosB = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛" };
  const valores = { p: 1, n: 3, b: 3, r: 5, q: 9 };

  const tablero = game.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = tablero[r][c];
      if (p && p.type !== "k") {
        if (p.color === "w") actualesW[p.type]++;
        else actualesB[p.type]++;
      }
    }
  }

  let capPorBlancas = "";
  let capPorNegras = "";
  let puntosW = 0;
  let puntosB = 0;

  for (const tipo of ["q", "r", "b", "n", "p"]) {
    const perdidasNegras = Math.max(0, iniciales[tipo] - actualesB[tipo]);
    const perdidasBlancas = Math.max(0, iniciales[tipo] - actualesW[tipo]);

    capPorBlancas += iconosB[tipo].repeat(perdidasNegras);
    capPorNegras += iconosW[tipo].repeat(perdidasBlancas);

    puntosW += perdidasNegras * valores[tipo];
    puntosB += perdidasBlancas * valores[tipo];
  }

  const diff = puntosW - puntosB;
  if (diff > 0) capPorBlancas += ` +${diff}`;
  if (diff < 0) capPorNegras += ` +${Math.abs(diff)}`;

  const elCapW = document.getElementById("captured-white");
  const elCapB = document.getElementById("captured-black");
  if (elCapW) elCapW.innerText = capPorBlancas;
  if (elCapB) elCapB.innerText = capPorNegras;
}

// --- NAVEGACIÓN POR EL HISTORIAL Y TECLADO ---
function saltarAJugada(idx) {
  if (idx < 0 || idx >= historialCompletoFEN.length) return;
  indiceHistorialVisualizado = idx;
  board.position(historialCompletoFEN[idx]);
  actualizarInterfazCompleta();
}

function irAlInicio() {
  if (historialCompletoFEN.length === 0) return;
  indiceHistorialVisualizado = 0;
  board.position("start");
  actualizarInterfazCompleta();
}

function jugadaAnterior() {
  if (historialCompletoFEN.length === 0) return;
  if (indiceHistorialVisualizado === -1) {
    saltarAJugada(historialCompletoFEN.length - 2);
  } else if (indiceHistorialVisualizado > 0) {
    saltarAJugada(indiceHistorialVisualizado - 1);
  }
}

function jugadaSiguiente() {
  if (indiceHistorialVisualizado === -1) return;
  if (indiceHistorialVisualizado + 1 >= historialCompletoFEN.length) {
    irAlFinal();
  } else {
    saltarAJugada(indiceHistorialVisualizado + 1);
  }
}

function irAlFinal() {
  indiceHistorialVisualizado = -1;
  board.position(game.fen());
  actualizarInterfazCompleta();
}

function configurarAtajosTeclado() {
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key === "ArrowLeft") jugadaAnterior();
    if (e.key === "ArrowRight") jugadaSiguiente();
  });
}

// --- CONTROLES DE PARTIDA, MODOS Y PESTAÑAS ---
function reiniciarPartida() {
  clearInterval(intervaloReloj);
  relojEnMarcha = false;
  modoPuzzleActivo = false;
  indiceHistorialVisualizado = -1;
  historialCompletoFEN = [];
  limpiarFlechasTablero();

  game.reset();
  $("#tablero .square-55d63").removeClass("highlight-last");

  // Configurar tiempo e incremento
  const controlStr = document.getElementById("time-control")?.value || "600|0";
  const [segs, inc] = controlStr.split("|").map(Number);
  tiempoBlancas = segs;
  tiempoNegras = segs;
  incrementoSegundos = inc;

  // Configurar color del jugador
  const selColor = document.getElementById("player-color")?.value || "w";
  if (selColor === "random") {
    colorJugador = Math.random() < 0.5 ? "w" : "b";
  } else {
    colorJugador = selColor;
  }

  board.orientation(colorJugador === "w" ? "white" : "black");
  board.start();

  if (typeof actualizarBarraEvaluacion === "function") actualizarBarraEvaluacion(0.0, false);
  actualizarInterfazCompleta();

  // Si el usuario eligió Negras contra el bot, Stockfish hace la primera jugada
  const modo = document.getElementById("game-mode")?.value || "bot";
  if (modo === "bot" && colorJugador === "b") {
    setTimeout(ejecutarTurnoIA, 400);
  }
}

function cambiarVista(nombreTab, botonEl) {
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  if (botonEl) botonEl.classList.add("active");

  document.querySelectorAll(".tab-content").forEach(t => t.classList.remove("active"));
  const destino = document.getElementById(`tab-${nombreTab}`);
  if (destino) destino.classList.add("active");

  if (nombreTab === "puzzles") {
    cargarNuevoPuzzle();
  } else {
    modoPuzzleActivo = false;
  }
}

function cambiarModoJuego() {
  const modo = document.getElementById("game-mode")?.value || "bot";
  const botBox = document.getElementById("bot-level-box");
  if (botBox) botBox.style.display = modo === "bot" ? "flex" : "none";

  document.getElementById("rival-name").innerText = modo === "bot" ? "Stockfish IA" : "Jugador 2 (Local)";
  document.getElementById("rival-avatar").innerText = modo === "bot" ? "🤖" : "👤";
  reiniciarPartida();
}

function actualizarNivelBot(valor) {
  eloBotActual = parseInt(valor, 10);
  document.getElementById("bot-elo-display").innerText = `${eloBotActual} Elo`;
  document.getElementById("rival-elo").innerText = `(${eloBotActual})`;
}

function pedirPistaIA() {
  if (game.game_over()) return;
  document.getElementById("global-status").innerText = "💡 Calculando mejor jugada...";
  evaluarPosicionActual(game.fen(), 12, (evalScore, mejorUCI) => {
    if (mejorUCI && mejorUCI.length >= 4) {
      dibujarFlechaTablero(mejorUCI.slice(0, 2), mejorUCI.slice(2, 4));
      document.getElementById("global-status").innerText = `💡 Sugerencia: ${mejorUCI.slice(0, 2).toUpperCase()} ➔ ${mejorUCI.slice(2, 4).toUpperCase()}`;
    }
  });
}

function deshacerMovimiento() {
  if (modoPuzzleActivo || game.history().length === 0) return;
  game.undo();
  historialCompletoFEN.pop();

  const modo = document.getElementById("game-mode")?.value || "bot";
  if (modo === "bot" && game.history().length > 0) {
    game.undo();
    historialCompletoFEN.pop();
  }

  irAlFinal();
}

function girarTablero() {
  board.flip();
  limpiarFlechasTablero();
}

function rendirse() {
  if (game.game_over()) return;
  const ganador = colorJugador === "w" ? "b" : "w";
  terminarPartida(ganador, "Rendición");
}

function ejecutarJugadaDesdeTeoria(sanMove) {
  const move = game.move(sanMove);
  if (move) {
    board.position(game.fen());
    procesarMovimientoCompletado(move);
  }
}

// --- MODAL DE FIN DE PARTIDA ---
function terminarPartida(ganador, motivo) {
  clearInterval(intervaloReloj);
  const modo = document.getElementById("game-mode")?.value || "bot";

  let titulo = "¡Empate!";
  let icono = "🤝";
  let resultadoUsuario = "draw";

  if (ganador !== "draw") {
    const ganoUsuario = (modo === "local") || (ganador === colorJugador);
    if (ganoUsuario) {
      titulo = "¡Victoria!";
      icono = "🏆";
      resultadoUsuario = "win";
      reproducirSonido("win");
    } else {
      titulo = "Derrota";
      icono = "💀";
      resultadoUsuario = "loss";
      reproducirSonido("error");
    }
  }

  if (modo === "bot" && typeof registrarResultadoPartida === "function") {
    registrarResultadoPartida(resultadoUsuario, eloBotActual);
  }

  document.getElementById("modal-icon").innerText = icono;
  document.getElementById("modal-title").innerText = titulo;
  document.getElementById("modal-subtitle").innerText = motivo;
  document.getElementById("gameover-modal").classList.remove("hidden");
}

function cerrarModalYNueva() {
  document.getElementById("gameover-modal").classList.add("hidden");
  reiniciarPartida();
}

function cerrarModalYRevisar() {
  document.getElementById("gameover-modal").classList.add("hidden");
  const btnAnalisis = document.querySelector('.nav-btn[data-tab="analisis"]');
  cambiarVista("analisis", btnAnalisis);
  iniciarRevisionPartida();
}
