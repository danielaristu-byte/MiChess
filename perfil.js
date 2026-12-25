/* =========================================================
   MICHESS PRO - PERFIL DE USUARIO, ESTADÍSTICAS Y BACKUP
   ========================================================= */

const STORAGE_KEY = "michess_pro_datos_v1";

let datosUsuario = {
  nombre: "Daniel (Tú)",
  eloPartidas: 1200,
  eloPuzzles: 1200,
  rachaPuzzles: 0,
  partidasJugadas: 0,
  victorias: 0,
  derrotas: 0,
  tablas: 0,
  puzzlesResueltos: 0,
  temaTablero: "theme-green",
  sonidoActivo: true,
  flechasActivas: true,
  barraEvalActiva: true
};

// Carga los datos guardados al abrir la aplicación
function cargarPerfilUsuario() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado) {
      const parseado = JSON.parse(guardado);
      datosUsuario = { ...datosUsuario, ...parseado };
    }
  } catch (e) {
    console.warn("No se pudo leer localStorage, usando perfil por defecto.");
  }

  aplicarPreferenciasGuardadas();
  actualizarVistaEstadisticas();
}

function guardarPerfilUsuario() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(datosUsuario));
  } catch (e) {
    console.warn("Error guardando datos en localStorage:", e);
  }
  actualizarVistaEstadisticas();
}

// Registra el resultado al terminar una partida contra el bot
function registrarResultadoPartida(resultado, eloRival) {
  datosUsuario.partidasJugadas++;

  // Cálculo Elo simplificado (Factor K = 24)
  const esperado = 1 / (1 + Math.pow(10, (eloRival - datosUsuario.eloPartidas) / 400));
  let puntuacionReal = 0.5;

  if (resultado === "win") {
    datosUsuario.victorias++;
    puntuacionReal = 1;
  } else if (resultado === "loss") {
    datosUsuario.derrotas++;
    puntuacionReal = 0;
  } else {
    datosUsuario.tablas++;
  }

  const cambioElo = Math.round(24 * (puntuacionReal - esperado));
  datosUsuario.eloPartidas = Math.max(400, datosUsuario.eloPartidas + cambioElo);
  guardarPerfilUsuario();
}

// Registra el resultado al resolver o fallar un puzzle
function registrarResultadoPuzzle(acertado, ratingPuzzle) {
  if (acertado) {
    datosUsuario.puzzlesResueltos++;
    datosUsuario.rachaPuzzles++;
    const bonus = ratingPuzzle >= datosUsuario.eloPuzzles ? 15 : 8;
    datosUsuario.eloPuzzles += bonus;
  } else {
    datosUsuario.rachaPuzzles = 0;
    datosUsuario.eloPuzzles = Math.max(600, datosUsuario.eloPuzzles - 10);
  }
  guardarPerfilUsuario();
}

// Actualiza todos los contadores en pantalla (barra lateral, tarjetas y pestaña perfil)
function actualizarVistaEstadisticas() {
  const elEloSide = document.getElementById("sidebar-puzzle-elo");
  const elStreakSide = document.getElementById("sidebar-streak");
  const elUserElo = document.getElementById("user-elo");
  const elStatGames = document.getElementById("stat-games");
  const elStatWins = document.getElementById("stat-wins");
  const elStatPuzzles = document.getElementById("stat-puzzles");

  if (elEloSide) elEloSide.innerText = datosUsuario.eloPuzzles;
  if (elStreakSide) elStreakSide.innerText = `🔥 ${datosUsuario.rachaPuzzles}`;
  if (elUserElo) elUserElo.innerText = `(${datosUsuario.eloPartidas})`;
  if (elStatGames) elStatGames.innerText = datosUsuario.partidasJugadas;
  if (elStatWins) elStatWins.innerText = datosUsuario.victorias;
  if (elStatPuzzles) elStatPuzzles.innerText = datosUsuario.puzzlesResueltos;
}

// Aplica tema visual y checkboxes guardados
function aplicarPreferenciasGuardadas() {
  document.body.className = datosUsuario.temaTablero || "theme-green";

  const selectTema = document.getElementById("board-theme-select");
  if (selectTema) selectTema.value = datosUsuario.temaTablero;

  const chkSound = document.getElementById("opt-sound");
  if (chkSound) chkSound.checked = datosUsuario.sonidoActivo;

  const chkArrows = document.getElementById("opt-arrows");
  if (chkArrows) chkArrows.checked = datosUsuario.flechasActivas;

  const chkEval = document.getElementById("opt-evalbar");
  if (chkEval) {
    chkEval.checked = datosUsuario.barraEvalActiva;
    toggleBarraEval(datosUsuario.barraEvalActiva);
  }
}

function cambiarTemaVisual(nuevoTema) {
  document.body.className = nuevoTema;
  datosUsuario.temaTablero = nuevoTema;
  guardarPerfilUsuario();
}

function toggleBarraEval(visible) {
  const barra = document.querySelector(".eval-bar-container");
  const tarjetas = document.querySelectorAll(".player-card");
  if (!barra) return;

  barra.style.display = visible ? "flex" : "none";
  tarjetas.forEach(t => {
    t.style.marginLeft = visible ? "34px" : "0px";
  });

  datosUsuario.barraEvalActiva = visible;
  guardarPerfilUsuario();
}

// Descarga un archivo JSON con todo tu progreso para guardarlo donde quieras
function exportarDatosUsuario() {
  const contenido = JSON.stringify(datosUsuario, null, 2);
  const blob = new Blob([contenido], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `MiChess_Backup_${new Date().toISOString().slice(0, 10)}.json`;
  enlace.click();
  URL.revokeObjectURL(url);
}

function resetearEstadisticas() {
  if (!confirm("¿Seguro que quieres poner a cero tus estadísticas y tu Elo?")) return;
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
}
