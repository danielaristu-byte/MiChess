/* =========================================================
   MICHESS PRO - REVISIÓN POST-PARTIDA Y GRÁFICA DE VENTAJA
   ========================================================= */

let historialEvaluaciones = [];
let analisisEnCurso = false;

async function iniciarRevisionPartida() {
  if (analisisEnCurso) return;

  const historial = game.history({ verbose: true });
  if (historial.length === 0) {
    alert("No hay jugadas en la partida actual para analizar.");
    return;
  }

  analisisEnCurso = true;
  const btnAnalizar = document.getElementById("btn-run-review");
  if (btnAnalizar) {
    btnAnalizar.disabled = true;
    btnAnalizar.innerText = "⏳ Analizando jugadas (0%)...";
  }

  // Contadores de calidad de jugadas del usuario
  let brillantes = 0;
  let excelentes = 0;
  let imprecisiones = 0;
  let erroresGraves = 0;

  historialEvaluaciones = [0.2]; // Ventaja inicial ligera de blancas
  const juegoTemporal = new Chess();

  for (let i = 0; i < historial.length; i++) {
    const mov = historial[i];
    const evalAntes = historialEvaluaciones[historialEvaluaciones.length - 1];

    juegoTemporal.move(mov);
    const fenActual = juegoTemporal.fen();

    // Evaluar posición tras la jugada
    const evalDespues = await evaluarPosicionPromesa(fenActual);
    historialEvaluaciones.push(evalDespues);

    // Calcular pérdida o ganancia de ventaja desde la perspectiva del jugador que movió
    const esBlanca = mov.color === "w";
    const diferencia = esBlanca ? (evalDespues - evalAntes) : (evalAntes - evalDespues);

    // Clasificar solo las jugadas del usuario (o todas si es 2 jugadores local)
    const modo = document.getElementById("game-mode")?.value || "bot";
    const colorUsuario = typeof colorJugador !== "undefined" ? colorJugador : "w";

    if (modo === "local" || mov.color === colorUsuario) {
      if (diferencia >= 1.8 && Math.abs(evalAntes) < 4) {
        brillantes++;
      } else if (diferencia >= -0.15) {
        excelentes++;
      } else if (diferencia <= -2.2) {
        erroresGraves++;
      } else if (diferencia <= -0.9) {
        imprecisiones++;
      }
    }

    // Actualizar progreso visual y gráfica en vivo
    if (btnAnalizar) {
      const pct = Math.round(((i + 1) / historial.length) * 100);
      btnAnalizar.innerText = `⏳ Analizando jugadas (${pct}%)...`;
    }
    dibujarGraficaEvaluacion(historialEvaluaciones);
  }

  // Mostrar resultados finales en las tarjetas
  document.getElementById("count-brilliant").innerText = brillantes;
  document.getElementById("count-great").innerText = excelentes;
  document.getElementById("count-inaccuracy").innerText = imprecisiones;
  document.getElementById("count-blunder").innerText = erroresGraves;

  if (btnAnalizar) {
    btnAnalizar.disabled = false;
    btnAnalizar.innerText = "✅ Análisis Completado (Re-analizar)";
  }
  analisisEnCurso = false;
}

// Convierte la evaluación de Stockfish o motor local en una promesa asíncrona
function evaluarPosicionPromesa(fen) {
  return new Promise((resolve) => {
    if (typeof stockfishListo !== "undefined" && stockfishListo && typeof evaluarPosicionActual === "function") {
      // Límite de seguridad de 800ms por jugada para que el análisis sea rápido
      let resuelto = false;
      const timer = setTimeout(() => {
        if (!resuelto) {
          resuelto = true;
          resolve(evaluarFENLocal(fen));
        }
      }, 800);

      evaluarPosicionActual(fen, 8, (score) => {
        if (!resuelto) {
          resuelto = true;
          clearTimeout(timer);
          resolve(score);
        }
      });
    } else {
      setTimeout(() => resolve(evaluarFENLocal(fen)), 30);
    }
  });
}

// Evaluador estático rápido por material + centro (para análisis instantáneo)
function evaluarFENLocal(fen) {
  const temp = new Chess(fen);
  if (temp.in_checkmate()) return temp.turn() === "w" ? -10 : 10;
  if (temp.in_draw()) return 0;

  const valores = { p: 1, n: 3, b: 3.2, r: 5, q: 9, k: 0 };
  const boardArr = temp.board();
  let score = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = boardArr[r][c];
      if (p) {
        let v = valores[p.type] || 0;
        // Pequeño bono por control del centro (filas 3-4, cols 3-4)
        if ((r === 3 || r === 4) && (c === 3 || c === 4)) v += 0.15;
        score += p.color === "w" ? v : -v;
      }
    }
  }
  return Math.max(-10, Math.min(10, score));
}

// Dibuja la gráfica de ventaja estilo Chess.com en el <canvas>
function dibujarGraficaEvaluacion(datos) {
  const canvas = document.getElementById("eval-chart");
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const midY = h / 2;

  // Fondo oscuro
  ctx.fillStyle = "#161512";
  ctx.fillRect(0, 0, w, h);

  // Línea central de igualdad (0.0)
  ctx.strokeStyle = "#3c3a37";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, midY);
  ctx.lineTo(w, midY);
  ctx.stroke();

  if (datos.length < 2) return;

  const pasoX = w / (datos.length - 1);

  // Relleno blanco bajo la curva
  ctx.beginPath();
  ctx.moveTo(0, midY);
  for (let i = 0; i < datos.length; i++) {
    const valClamped = Math.max(-8, Math.min(8, datos[i]));
    const y = midY - (valClamped / 8) * (midY - 6);
    ctx.lineTo(i * pasoX, y);
  }
  ctx.lineTo(w, midY);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.fill();

  // Línea principal verde brillante
  ctx.beginPath();
  for (let i = 0; i < datos.length; i++) {
    const valClamped = Math.max(-8, Math.min(8, datos[i]));
    const y = midY - (valClamped / 8) * (midY - 6);
    if (i === 0) ctx.moveTo(0, y);
    else ctx.lineTo(i * pasoX, y);
  }
  ctx.strokeStyle = "#81b64c";
  ctx.lineWidth = 2;
  ctx.stroke();
}

// Importar y exportar partidas PGN / FEN desde la pestaña de análisis
function importarPGNExterno() {
  const input = document.getElementById("pgn-input");
  if (!input || !input.value.trim()) return;

  const texto = input.value.trim();
  const cargadoFEN = game.load(texto);
  if (cargadoFEN) {
    board.position(game.fen());
    if (typeof actualizarInterfazCompleta === "function") actualizarInterfazCompleta();
    alert("Posición FEN cargada correctamente.");
    return;
  }

  const cargadoPGN = game.load_pgn(texto);
  if (cargadoPGN) {
    board.position(game.fen());
    if (typeof actualizarInterfazCompleta === "function") actualizarInterfazCompleta();
    alert("Partida PGN cargada correctamente. Pulsa 'Analizar Partida Completa' para revisarla.");
  } else {
    alert("El texto introducido no es un formato PGN ni FEN válido.");
  }
}

function exportarPGN() {
  const pgn = game.pgn();
  if (!pgn) {
    alert("Aún no hay jugadas para exportar.");
    return;
  }
  navigator.clipboard.writeText(pgn).then(() => {
    alert("¡Partida PGN copiada al portapapeles!");
  });
}
