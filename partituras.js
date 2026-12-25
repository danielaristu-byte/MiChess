/* =========================================================
   MICHESS PRO - LIBRO DE APERTURAS Y EXPLORADOR DE TEORÍA
   ========================================================= */

const LIBRO_APERTURAS = [
  { eco: "A00", moves: "", name: "Posición Inicial", desc: "Realiza 1.e4, 1.d4, 1.c4 o 1.Nf3 para comenzar a explorar líneas teóricas.", next: ["e4", "d4", "c4", "Nf3"] },
  { eco: "B00", moves: "e4", name: "Apertura de Peón de Rey", desc: "La jugada más popular. Abre líneas para la dama y el alfil de casillas blancas.", next: ["e5", "c5", "e6", "c6", "d6"] },
  { eco: "D00", moves: "d4", name: "Apertura de Peón de Dama", desc: "Controla el centro de forma sólida y conduce a partidas estratégicas.", next: ["d5", "Nf6", "e6", "f5"] },
  { eco: "A10", moves: "c4", name: "Apertura Inglesa", desc: "Controla d5 desde el flanco sin comprometer aún los peones centrales.", next: ["e5", "Nf6", "c5", "e6"] },
  { eco: "A04", moves: "Nf3", name: "Apertura Réti", desc: "Desarrollo flexible hipermoderno que retrasa la ocupación central.", next: ["d5", "Nf6", "c5"] },
  
  // --- LÍNEAS DE 1.e4 e5 ---
  { eco: "C20", moves: "e4 e5", name: "Apertura Abierta", desc: "Ambos bandos reclaman espacio central inmediato.", next: ["Nf3", "Bc4", "Nc3", "f4"] },
  { eco: "C40", moves: "e4 e5 Nf3", name: "Apertura de Caballo de Rey", desc: "Ataca el peón de e5 y prepara el enroque corto.", next: ["Nc6", "Nf6", "d6"] },
  { eco: "C50", moves: "e4 e5 Nf3 Nc6 Bc4", name: "Apertura Italiana", desc: "Apunta directamente al punto débil f7 del negro.", next: ["Bc5", "Nf6", "Be7"] },
  { eco: "C53", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3", name: "Giuoco Piano", desc: "Prepara d4 para construir un centro de peones dominante.", next: ["Nf6", "Qe7", "d6"] },
  { eco: "C51", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4", name: "Gambito Evans", desc: "Sacrifica un peón lateral para ganar tiempos y atacar el centro.", next: ["Bxb4", "Bb6"] },
  { eco: "C55", moves: "e4 e5 Nf3 Nc6 Bc4 Nf6", name: "Defensa de los Dos Caballos", desc: "Contraataque dinámico sobre e4 en lugar de defender pasivamente.", next: ["Ng5", "d3", "d4"] },
  { eco: "C60", moves: "e4 e5 Nf3 Nc6 Bb5", name: "Apertura Española (Ruy López)", desc: "Una de las aperturas más profundas y jugadas por campeones mundiales.", next: ["a6", "Nf6", "f5", "Bc5"] },
  { eco: "C65", moves: "e4 e5 Nf3 Nc6 Bb5 Nf6", name: "Defensa Berlinesa", desc: "Famosa por su solidez extrema y finales técnicos.", next: ["O-O", "d3", "Nc3"] },
  { eco: "C78", moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O", name: "Española Cerrada", desc: "Maniobras estratégicas lentas antes de romper el centro.", next: ["Be7", "b5", "Bc5"] },
  { eco: "C44", moves: "e4 e5 Nf3 Nc6 d4", name: "Apertura Escocesa", desc: "Abre el centro de inmediato buscando iniciativa rápida.", next: ["exd4", "Nf6"] },
  { eco: "C42", moves: "e4 e5 Nf3 Nf6", name: "Defensa Petrov (Rusa)", desc: "Simétrica y muy sólida, busca igualar rápido.", next: ["Nxe5", "d4"] },
  { eco: "C41", moves: "e4 e5 Nf3 d6", name: "Defensa Philidor", desc: "Sólida pero algo pasiva para el alfil de casillas negras.", next: ["d4", "Bc4"] },
  { eco: "C30", moves: "e4 e5 f4", name: "Gambito de Rey", desc: "Apertura romántica y agresiva que abre la columna f.", next: ["exf4", "Bc5", "d5"] },
  { eco: "C25", moves: "e4 e5 Nc3", name: "Apertura Vienesa", desc: "Prepara f4 con el apoyo del caballo en c3.", next: ["Nf6", "Nc6"] },

  // --- DEFENSA SICILIANA ---
  { eco: "B20", moves: "e4 c5", name: "Defensa Siciliana", desc: "La respuesta más combativa contra 1.e4. Lucha asimétrica por la victoria.", next: ["Nf3", "Nc3", "c3", "d4"] },
  { eco: "B21", moves: "e4 c5 d4 cxd4 c3", name: "Gambito Smith-Morra", desc: "Sacrifica un peón a cambio de rápido desarrollo y columnas abiertas.", next: ["dxc3", "Nf6"] },
  { eco: "B22", moves: "e4 c5 c3", name: "Siciliana Alapin", desc: "Evita la teoría principal buscando formar un centro con d4.", next: ["Nf6", "d5", "e6"] },
  { eco: "B30", moves: "e4 c5 Nf3 Nc6", name: "Siciliana Abierta (2...Cc6)", desc: "Controla d4 y prepara el desarrollo del flanco de rey.", next: ["d4", "Bb5", "Nc3"] },
  { eco: "B33", moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5", name: "Siciliana Sveshnikov", desc: "Acepta un hueco en d5 a cambio de gran actividad de piezas.", next: ["Ndb5", "Nf3"] },
  { eco: "B50", moves: "e4 c5 Nf3 d6", name: "Siciliana (2...d6)", desc: "Prepara el esquema Dragón o Najdorf.", next: ["d4", "Bb5+", "c3"] },
  { eco: "B70", moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6", name: "Siciliana Dragón", desc: "Fianchetto del alfil negro en g7 apuntando a la gran diagonal.", next: ["Be3", "Be2", "f4"] },
  { eco: "B90", moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", name: "Siciliana Najdorf", desc: "La favorita de Fischer y Kasparov. Controla b5 y prepara ...e5.", next: ["Be3", "Bg5", "Be2", "f3"] },
  { eco: "B40", moves: "e4 c5 Nf3 e6", name: "Siciliana Francesa (2...e6)", desc: "Flexible, prepara ...a6, ...Nc6 o ...d5.", next: ["d4", "c3", "b3"] },

  // --- OTRAS DEFENSAS CONTRA 1.e4 ---
  { eco: "C00", moves: "e4 e6", name: "Defensa Francesa", desc: "Estructura sólida que busca contragolpear el centro blanco con ...d5.", next: ["d4", "d3", "Nf3"] },
  { eco: "C02", moves: "e4 e6 d4 d5 e5", name: "Francesa Variante del Avance", desc: "Gana espacio en el flanco de rey; las negras atacan la base en d4.", next: ["c5", "Nc6", "Bd7"] },
  { eco: "C11", moves: "e4 e6 d4 d5 Nc3 Nf6", name: "Francesa Clásica", desc: "Tensión central máxima entre ambos bandos.", next: ["Bg5", "e5", "exd5"] },
  { eco: "B10", moves: "e4 c6", name: "Defensa Caro-Kann", desc: "Extremadamente sólida, prepara ...d5 sin encerrar el alfil de c8.", next: ["d4", "Nc3", "c4"] },
  { eco: "B12", moves: "e4 c6 d4 d5 e5", name: "Caro-Kann Variante del Avance", desc: "Permite al alfil negro salir a f5 antes de cerrar con ...e6.", next: ["Bf5", "c5", "e6"] },
  { eco: "B01", moves: "e4 d5", name: "Defensa Escandinava", desc: "Desafía el peón central blanco desde la primera jugada.", next: ["exd5", "Nc3"] },
  { eco: "B07", moves: "e4 d6 d4 Nf6 Nc3 g6", name: "Defensa Pirc", desc: "Permite al blanco ocupar el centro para atacarlo después.", next: ["f4", "Nf3", "Be3"] },
  { eco: "B02", moves: "e4 Nf6", name: "Defensa Alekhine", desc: "Provoca el avance de los peones blancos para debilitarlos.", next: ["e5", "Nc3"] },

  // --- LÍNEAS DE 1.d4 ---
  { eco: "D06", moves: "d4 d5 c4", name: "Gambito de Dama", desc: "Ofrece un peón lateral para desviar el peón central negro.", next: ["e6", "c6", "dxc4", "Nf6"] },
  { eco: "D30", moves: "d4 d5 c4 e6", name: "Gambito de Dama Declinado", desc: "Mantiene el punto fuerte en d5 de forma clásica.", next: ["Nc3", "Nf3", "cxd5"] },
  { eco: "D10", moves: "d4 d5 c4 c6", name: "Defensa Eslava", desc: "Sostiene d5 dejando libre la diagonal del alfil de c8.", next: ["Nf3", "Nc3", "cxd5"] },
  { eco: "D20", moves: "d4 d5 c4 dxc4", name: "Gambito de Dama Aceptado", desc: "Cede el centro temporalmente buscando juego activo de piezas.", next: ["Nf3", "e3", "e4"] },
  { eco: "D02", moves: "d4 d5 Nf3 Nf6 Bf4", name: "Sistema Londres", desc: "Esquema sólido y universal muy popular en todos los niveles.", next: ["c5", "e6", "Bf5"] },
  { eco: "E60", moves: "d4 Nf6 c4 g6", name: "Defensa India de Rey", desc: "Contraataque agresivo en el flanco de rey con fianchetto.", next: ["Nc3", "Nf3", "g3"] },
  { eco: "E20", moves: "d4 Nf6 c4 e6 Nc3 Bb4", name: "Defensa Nimzo-India", desc: "Clava el caballo de c3 y lucha por el control de e4.", next: ["e3", "Qc2", "Nf3", "a3"] },
  { eco: "E12", moves: "d4 Nf6 c4 e6 Nf3 b6", name: "Defensa India de Dama", desc: "Controla e4 mediante el fianchetto en b7.", next: ["g3", "Nc3", "a3"] },
  { eco: "D80", moves: "d4 Nf6 c4 g6 Nc3 d5", name: "Defensa Grünfeld", desc: "Golpea el centro blanco con ...d5 tras fianchettar.", next: ["cxd5", "Nf3", "Bf4"] },
  { eco: "A80", moves: "d4 f5", name: "Defensa Holandesa", desc: "Lucha asimétrica por la casilla e4 desde la jugada 1.", next: ["g3", "c4", "Nf3"] }
];
// --- FUNCIONES DE DETECCIÓN Y EXPLORACIÓN EN VIVO ---

function detectarAperturaActual(historialJugadas) {
  const secuencia = historialJugadas.join(" ");
  let mejorCoincidencia = LIBRO_APERTURAS[0];

  for (let i = 0; i < LIBRO_APERTURAS.length; i++) {
    const entrada = LIBRO_APERTURAS[i];
    if (entrada.moves === "") continue;
    if (secuencia === entrada.moves || secuencia.startsWith(entrada.moves + " ")) {
      if (entrada.moves.length >= mejorCoincidencia.moves.length) {
        mejorCoincidencia = entrada;
      }
    }
  }

  actualizarUIExploradorAperturas(mejorCoincidencia, secuencia);
  return mejorCoincidencia;
}

function actualizarUIExploradorAperturas(apertura, secuenciaActual) {
  const ecoEl = document.getElementById("opening-eco");
  const nameEl = document.getElementById("opening-name");
  const titleEl = document.getElementById("explorer-opening-title");
  const descEl = document.getElementById("explorer-opening-desc");
  const listEl = document.getElementById("theory-moves-list") || document.getElementById("opening-suggestions");

  if (ecoEl) ecoEl.innerText = apertura.eco;
  if (nameEl) nameEl.innerText = apertura.name;
  if (titleEl) titleEl.innerText = `${apertura.eco} — ${apertura.name}`;
  if (descEl) descEl.innerText = apertura.desc;

  if (!listEl) return;
  listEl.innerHTML = "";

  // Buscar continuaciones exactas o sugeridas
  let sugerencias = [];
  if (secuenciaActual === apertura.moves && apertura.next) {
    sugerencias = apertura.next;
  } else {
    // Buscar sub-variantes en el libro que continúen la secuencia actual
    LIBRO_APERTURAS.forEach(item => {
      if (item.moves.startsWith(secuenciaActual + " ")) {
        const resto = item.moves.slice(secuenciaActual.length + 1).split(" ")[0];
        if (resto && !sugerencias.includes(resto)) {
          sugerencias.push(resto);
        }
      }
    });
  }

  if (sugerencias.length === 0) {
    listEl.innerHTML = `<p class="muted-text" style="padding:8px;">Fuera de libro teórico o variante avanzada. ¡Usa tu creatividad!</p>`;
    return;
  }

  sugerencias.forEach(jugada => {
    const btn = document.createElement("button");
    btn.className = "btn-secondary";
    btn.style.margin = "4px";
    btn.innerText = `▶ ${jugada}`;
    btn.onclick = () => {
      if (typeof ejecutarJugadaDesdeTeoria === "function") {
        ejecutarJugadaDesdeTeoria(jugada);
      }
    };
    listEl.appendChild(btn);
  });
}
