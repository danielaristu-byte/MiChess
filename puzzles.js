/* =========================================================
   MICHESS PRO - MÓDULO DE PUZZLES INFINITOS (API LICHESS + LOCAL)
   ========================================================= */

let puzzleActual = null;
let indiceMovimientoPuzzle = 0;
let modoPuzzleActivo = false;
let puzzleFallado = false;

// Reserva integrada de puzzles reales (para funcionar incluso sin internet)
const PUZZLES_RESPALDO = [
  {
    id: "LC001",
    rating: 950,
    themes: ["Mate en 1", "Pasillo"],
    fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
    moves: ["d1d8"]
  },
  {
    id: "LC002",
    rating: 1100,
    themes: ["Horquilla", "Caballo"],
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
    moves: ["h5f7"]
  },
  {
    id: "LC003",
    rating: 1250,
    themes: ["Ataque Doble", "Táctica"],
    fen: "r2qkb1r/ppp2ppp/2n1bn2/3pp3/4P3/1NN1BP2/PPP1B1PP/R2QK2R w KQkq - 0 8",
    moves: ["e4d5", "f6d5", "c3d5"]
  },
  {
    id: "LC004",
    rating: 1400,
    themes: ["Clavada", "Ganancia de Material"],
    fen: "r1b1k2r/ppppqppp/2n2n2/4p3/1bB1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 3 6",
    moves: ["c1g5", "b4c3", "b2c3"]
  },
  {
    id: "LC005",
    rating: 1550,
    themes: ["Sacrificio", "Ataque al Rey"],
    fen: "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7",
    moves: ["c1g5", "h7h6", "g5h4", "g7g5", "f3g5"]
  },
  {
    id: "LC006",
    rating: 1750,
    themes: ["Mate en 2", "Desviación"],
    fen: "2rr3k/pp3pp1/1nnqbN1p/3pN3/2pP4/2P3Q1/PPB2PPP/R4RK1 w - - 0 18",
    moves: ["g3g6", "f7g6", "e5g6"]
  }
];

// Descarga un puzzle real desde la API abierta de Lichess o usa reserva según filtro
async function cargarNuevoPuzzle() {
  modoPuzzleActivo = true;
  puzzleFallado = false;
  indiceMovimientoPuzzle = 0;
  limpiarFlechasTablero();

  const feedbackEl = document.getElementById("puzzle-feedback");
  const dificultad = document.getElementById("puzzle-difficulty")?.value || "all";

  if (feedbackEl) {
    feedbackEl.style.color = "#bababa";
    feedbackEl.innerText = "⏳ Buscando problema táctico...";
  }

  try {
    // Si el usuario eligió filtro específico o falla la red, combinamos API + banco local
    if (dificultad === "all") {
      const resp = await fetch("https://lichess.org");
      if (resp.ok) {
        const data = await resp.json();
        // Convertir historial PGN de Lichess a posición FEN exacta del puzzle
        const tempChess = new Chess();
        const jugadasPrevias = data.game.pgn.split(" ");
        for (const j of jugadasPrevias) {
          tempChess.move(j);
        }
        puzzleActual = {
          id: data.puzzle.id,
          rating: data.puzzle.rating,
          themes: data.puzzle.themes || ["Táctica Real"],
          fen: tempChess.fen(),
          moves: data.puzzle.solution
        };
        prepararTableroPuzzle();
        return;
      }
    }
  } catch (err) {
    console.warn("Usando banco táctico local:", err);
  }

  // Selección inteligente desde el banco local (o rotación infinita)
  let candidatos = PUZZLES_RESPALDO;
  if (dificultad === "easy") candidatos = PUZZLES_RESPALDO.filter(p => p.rating <= 1200);
  if (dificultad === "medium") candidatos = PUZZLES_RESPALDO.filter(p => p.rating > 1200 && p.rating <= 1650);
  if (dificultad === "hard") candidatos = PUZZLES_RESPALDO.filter(p => p.rating > 1650);
  if (candidatos.length === 0) candidatos = PUZZLES_RESPALDO;

  const elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
  puzzleActual = JSON.parse(JSON.stringify(elegido));
  prepararTableroPuzzle();
}

function prepararTableroPuzzle() {
  if (!puzzleActual) return;

  game.load(puzzleActual.fen);
  board.position(puzzleActual.fen);

  // Orientar el tablero hacia el color que debe resolver el problema
  const turno = game.turn();
  board.orientation(turno === "w" ? "white" : "black");

  // Actualizar tarjetas visuales
  document.getElementById("puzzle-id").innerText = `Puzzle #${puzzleActual.id}`;
  document.getElementById("puzzle-rating").innerText = `Rating: ${puzzleActual.rating}`;
  document.getElementById("puzzle-instruction").innerText =
    turno === "w" ? "⬜ Juegan Blancas. Encuentra la mejor jugada." : "⬛ Juegan Negras. Encuentra la mejor jugada.";

  const themesBox = document.getElementById("puzzle-themes");
  if (themesBox) {
    themesBox.innerHTML = puzzleActual.themes
      .slice(0, 4)
      .map(t => `<span class="theme-chip">${t}</span>`)
      .join("");
  }

  const feedbackEl = document.getElementById("puzzle-feedback");
  if (feedbackEl) {
    feedbackEl.style.color = "#81b64c";
    feedbackEl.innerText = "¡Tu turno! Realiza el movimiento ganador.";
  }

  document.getElementById("global-status").innerText =
    `Modo Puzzle (${puzzleActual.rating} Elo) — Mueven ${turno === "w" ? "Blancas" : "Negras"}`;
}
// --- AMPLIACIÓN DEL BANCO TÁCTICO INTEGRADO (PARA JUGAR INCLUSO SIN INTERNET) ---
PUZZLES_RESPALDO.push(
  {
    id: "LC007",
    rating: 1000,
    themes: ["Mate del Loco", "Diagonal"],
    fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2",
    moves: ["d8h4"]
  },
  {
    id: "LC008",
    rating: 1150,
    themes: ["Mate de Anastasia", "Caballo y Torre"],
    fen: "5rk1/1p2Nppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
    moves: ["e1e8", "f8e8", "e7f5"]
  },
  {
    id: "LC009",
    rating: 1300,
    themes: ["Ataque a la Descubierta", "Ganancia de Dama"],
    fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 5",
    moves: ["c4f7", "e8f7", "f3e5"]
  },
  {
    id: "LC010",
    rating: 1450,
    themes: ["Mate de la Coz", "Sacrificio de Dama"],
    fen: "6rk/6pp/7N/8/8/8/6Q1/6K1 w - - 0 1",
    moves: ["g2g8", "r8g8", "h6f7"]
  },
  {
    id: "LC011",
    rating: 1600,
    themes: ["Clavada Absoluta", "Final de Torres"],
    fen: "3r2k1/5ppp/8/8/8/2B5/5PPP/3R2K1 w - - 0 1",
    moves: ["d1d8"]
  },
  {
    id: "LC012",
    rating: 1850,
    themes: ["Sacrificio Griego", "Ataque al Enroque"],
    fen: "r1bq1rk1/pppn1ppp/4pn2/3p4/1bPP4/2NBPN2/PP3PPP/R1BQK2R w KQ - 0 7",
    moves: ["c4d5", "e6d5", "d3h7", "g8h7", "f3g5"]
  },
  {
    id: "LC013",
    rating: 1950,
    themes: ["Desviación", "Mate en 2"],
    fen: "3r1rk1/pp3ppp/8/8/8/1Q6/PP3PPP/3R2K1 w - - 0 1",
    moves: ["d1d8", "f8d8", "b3f7", "g8h8", "f7f8"]
  },
  {
    id: "LC014",
    rating: 2100,
    themes: ["Zugzwang", "Final de Peones"],
    fen: "8/8/1p1k4/1P1P4/3K4/8/8/8 w - - 0 1",
    moves: ["d4e4", "d6c5", "e4e5"]
  }
);

// --- VALIDACIÓN DE JUGADAS DEL USUARIO EN MODO PUZZLE ---
function verificarMovimientoPuzzle(moveObj) {
  if (!modoPuzzleActivo || !puzzleActual) return false;

  const jugadaUsuarioUCI = moveObj.from + moveObj.to + (moveObj.promotion || "");
  const jugadaEsperadaUCI = puzzleActual.moves[indiceMovimientoPuzzle];
  const feedbackEl = document.getElementById("puzzle-feedback");

  if (jugadaUsuarioUCI === jugadaEsperadaUCI) {
    limpiarFlechasTablero();
    indiceMovimientoPuzzle++;

    // ¿Quedan más jugadas en la combinación?
    if (indiceMovimientoPuzzle < puzzleActual.moves.length) {
      if (feedbackEl) {
        feedbackEl.style.color = "#81b64c";
        feedbackEl.innerText = "✅ ¡Bien! Sigue la combinación...";
      }

      // El rival responde automáticamente tras 400ms
      setTimeout(() => {
        const respuestaUCI = puzzleActual.moves[indiceMovimientoPuzzle];
        if (!respuestaUCI) return;
        const from = respuestaUCI.slice(0, 2);
        const to = respuestaUCI.slice(2, 4);
        const prom = respuestaUCI[4] || "q";

        const respMove = game.move({ from, to, promotion: prom });
        board.position(game.fen());
        if (typeof reproducirSonido === "function") reproducirSonido(respMove?.captured ? "capture" : "move");
        indiceMovimientoPuzzle++;
      }, 400);

      return true;
    } else {
      // ¡Puzzle completado con éxito!
      if (typeof reproducirSonido === "function") reproducirSonido("win");
      if (feedbackEl) {
        feedbackEl.style.color = "#81b64c";
        feedbackEl.innerText = "🏆 ¡Puzzle resuelto! +15 Elo Táctico";
      }
      if (!puzzleFallado && typeof registrarResultadoPuzzle === "function") {
        registrarResultadoPuzzle(true, puzzleActual.rating);
      }
      modoPuzzleActivo = false;
      return true;
    }
  } else {
    // Jugada incorrecta: retroceder movimiento y avisar
    game.undo();
    board.position(game.fen());
    if (typeof reproducirSonido === "function") reproducirSonido("error");

    if (feedbackEl) {
      feedbackEl.style.color = "#ef4444";
      feedbackEl.innerText = "❌ No es la mejor jugada. ¡Inténtalo de nuevo!";
    }

    if (!puzzleFallado) {
      puzzleFallado = true;
      if (typeof registrarResultadoPuzzle === "function") {
        registrarResultadoPuzzle(false, puzzleActual.rating);
      }
    }
    return false;
  }
}

// --- BOTONES DE AYUDA EN PUZZLES ---
function mostrarPistaPuzzle() {
  if (!puzzleActual || indiceMovimientoPuzzle >= puzzleActual.moves.length) return;
  const jugada = puzzleActual.moves[indiceMovimientoPuzzle];
  const origen = jugada.slice(0, 2);
  const destino = jugada.slice(2, 4);

  // Dibuja una flecha amarilla indicando la pieza a mover
  dibujarFlechaTablero(origen, destino, "rgba(245, 158, 11, 0.85)");
  const feedbackEl = document.getElementById("puzzle-feedback");
  if (feedbackEl) {
    feedbackEl.style.color = "#f59e0b";
    feedbackEl.innerText = `💡 Pista: Mueve la pieza situada en ${origen.toUpperCase()}.`;
  }
}

function verSolucionPuzzle() {
  if (!puzzleActual || indiceMovimientoPuzzle >= puzzleActual.moves.length) return;
  puzzleFallado = true;
  const jugada = puzzleActual.moves[indiceMovimientoPuzzle];
  const origen = jugada.slice(0, 2);
  const destino = jugada.slice(2, 4);

  dibujarFlechaTablero(origen, destino, "rgba(59, 130, 246, 0.9)");
  const feedbackEl = document.getElementById("puzzle-feedback");
  if (feedbackEl) {
    feedbackEl.style.color = "#3b82f6";
    feedbackEl.innerText = `👁️ Solución: ${origen.toUpperCase()} ➔ ${destino.toUpperCase()}`;
  }
}
