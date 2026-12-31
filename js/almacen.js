/* =====================================================
   Almacenamiento local seguro y sonidos suaves opcionales
   ===================================================== */

(function () {
  const PREFIJO = 'rincon_juegos_';
  const memoriaRespaldo = {};

  const AJUSTES_POR_DEFECTO = {
    tamanoLetra: 'grande', // 'normal' | 'grande' | 'muy-grande'
    tema: 'claro',         // 'claro' | 'oscuro'
    sonido: true,
    mostrarReloj: false,
    altoContraste: false
  };

  const PROGRESO_POR_DEFECTO = {
    sudokuGanados: { facil: 0, medio: 0, dificil: 0 },
    mahjongGanados: 0,
    mahjongGanadosPorNivel: { facil: 0, medio: 0, dificil: 0 },
    palabrasResueltas: []
  };

  function leerRaw(clave) {
    try {
      return window.localStorage.getItem(PREFIJO + clave);
    } catch (e) {
      return Object.prototype.hasOwnProperty.call(memoriaRespaldo, clave)
        ? memoriaRespaldo[clave]
        : null;
    }
  }

  function escribirRaw(clave, valor) {
    try {
      window.localStorage.setItem(PREFIJO + clave, valor);
    } catch (e) {
      memoriaRespaldo[clave] = valor;
    }
  }

  function quitarRaw(clave) {
    try {
      window.localStorage.removeItem(PREFIJO + clave);
    } catch (e) {
      delete memoriaRespaldo[clave];
    }
  }

  function leerJSON(clave, porDefecto) {
    const raw = leerRaw(clave);
    if (!raw) return porDefecto;
    try {
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : porDefecto;
    } catch (e) {
      return porDefecto;
    }
  }

  function guardarJSON(clave, valor) {
    try {
      escribirRaw(clave, JSON.stringify(valor));
      return true;
    } catch (e) {
      return false;
    }
  }

  function obtenerAjustes() {
    const guardados = leerJSON('ajustes', {});
    return Object.assign({}, AJUSTES_POR_DEFECTO, guardados);
  }

  function guardarAjustes(parcial) {
    const nuevos = Object.assign({}, obtenerAjustes(), parcial);
    guardarJSON('ajustes', nuevos);
    aplicarAjustesVisuales(nuevos);
    return nuevos;
  }

  function aplicarAjustesVisuales(ajustes) {
    const cfg = ajustes || obtenerAjustes();
    const root = document.documentElement;
    root.setAttribute('data-letra', cfg.tamanoLetra || 'grande');
    root.setAttribute('data-contraste', cfg.altoContraste ? 'alto' : 'suave');
    root.setAttribute('data-tema', cfg.tema === 'oscuro' ? 'oscuro' : 'claro');
  }

  function obtenerProgreso() {
    const p = leerJSON('progreso', {});
    return {
      sudokuGanados: Object.assign(
        { facil: 0, medio: 0, dificil: 0 },
        p.sudokuGanados || {}
      ),
      mahjongGanados: Number(p.mahjongGanados) || 0,
      mahjongGanadosPorNivel: Object.assign(
        { facil: 0, medio: 0, dificil: 0 },
        p.mahjongGanadosPorNivel || {}
      ),
      palabrasResueltas: Array.isArray(p.palabrasResueltas)
        ? p.palabrasResueltas
        : []
    };
  }

  function guardarProgreso(progreso) {
    guardarJSON('progreso', progreso);
  }

  function sumarSudokuGanado(dificultad) {
    const p = obtenerProgreso();
    const dif = ['facil', 'medio', 'dificil'].includes(dificultad)
      ? dificultad
      : 'facil';
    p.sudokuGanados[dif] = (p.sudokuGanados[dif] || 0) + 1;
    guardarProgreso(p);
    return p;
  }

  function sumarMahjongGanado(dificultad) {
    const p = obtenerProgreso();
    const dif = ['facil', 'medio', 'dificil'].includes(dificultad)
      ? dificultad
      : 'facil';
    p.mahjongGanados += 1;
    p.mahjongGanadosPorNivel[dif] = (p.mahjongGanadosPorNivel[dif] || 0) + 1;
    guardarProgreso(p);
    return p;
  }

  function marcarPalabraResuelta(id) {
    const p = obtenerProgreso();
    if (!p.palabrasResueltas.includes(id)) {
      p.palabrasResueltas.push(id);
      guardarProgreso(p);
    }
    return p;
  }

  function reiniciarPalabrasResueltas() {
    const p = obtenerProgreso();
    p.palabrasResueltas = [];
    guardarProgreso(p);
    return p;
  }

  function reiniciarTodoElProgreso() {
    guardarProgreso(JSON.parse(JSON.stringify(PROGRESO_POR_DEFECTO)));
    quitarRaw('sudoku_estado');
    quitarRaw('mahjong_estado');
    quitarRaw('palabras_actual');
  }

  // Sonidos suaves y agradables creados con el navegador (sin archivos externos)
  let ctxAudio = null;
  function getAudioCtx() {
    if (!obtenerAjustes().sonido) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctxAudio) ctxAudio = new AC();
      if (ctxAudio.state === 'suspended') ctxAudio.resume();
      return ctxAudio;
    } catch (e) {
      return null;
    }
  }

  function tono(frecuencia, duracion, tipo, volumen, inicioRetraso) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + (inicioRetraso || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = tipo || 'sine';
    osc.frequency.setValueAtTime(frecuencia, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volumen || 0.08, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (duracion || 0.14));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + (duracion || 0.14) + 0.02);
  }

  const Sonido = {
    toque() {
      tono(520, 0.07, 'sine', 0.045, 0);
    },
    colocar() {
      tono(440, 0.09, 'triangle', 0.06, 0);
    },
    deshacer() {
      tono(340, 0.09, 'sine', 0.05, 0);
    },
    pista() {
      tono(660, 0.14, 'sine', 0.06, 0);
      tono(880, 0.18, 'sine', 0.05, 0.09);
    },
    pareja() {
      tono(523.25, 0.11, 'sine', 0.065, 0);
      tono(659.25, 0.16, 'sine', 0.065, 0.08);
    },
    error() {
      tono(240, 0.14, 'triangle', 0.055, 0);
      tono(195, 0.18, 'triangle', 0.05, 0.1);
    },
    victoria() {
      const notas = [523.25, 659.25, 783.99, 1046.5];
      notas.forEach((f, i) => tono(f, 0.28, 'sine', 0.07, i * 0.11));
    }
  };

  function formatearTiempo(segundos) {
    const s = Math.max(0, Math.floor(segundos || 0));
    const min = Math.floor(s / 60);
    const seg = s % 60;
    return `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`;
  }

  function lanzarCelebracion() {
    const contenedor = document.createElement('div');
    contenedor.className = 'celebracion';
    contenedor.setAttribute('aria-hidden', 'true');
    const colores = ['#E8B84B', '#3B7A67', '#C2654A', '#4A6599', '#E08FA0', '#7AB39F'];
    for (let i = 0; i < 34; i++) {
      const pieza = document.createElement('span');
      pieza.className = 'confeti';
      pieza.style.left = Math.random() * 100 + '%';
      pieza.style.backgroundColor = colores[i % colores.length];
      pieza.style.animationDelay = Math.random() * 0.6 + 's';
      pieza.style.animationDuration = 1.9 + Math.random() * 1.4 + 's';
      pieza.style.transform = `rotate(${Math.floor(Math.random() * 360)}deg)`;
      contenedor.appendChild(pieza);
    }
    document.body.appendChild(contenedor);
    setTimeout(() => {
      if (contenedor.parentNode) contenedor.parentNode.removeChild(contenedor);
    }, 3800);
  }

  // Aplicamos preferencias visuales ni bien carga
  aplicarAjustesVisuales();

  window.Almacen = {
    leerJSON,
    guardarJSON,
    quitar: quitarRaw,
    obtenerAjustes,
    guardarAjustes,
    aplicarAjustesVisuales,
    obtenerProgreso,
    guardarProgreso,
    sumarSudokuGanado,
    sumarMahjongGanado,
    marcarPalabraResuelta,
    reiniciarPalabrasResueltas,
    reiniciarTodoElProgreso,
    formatearTiempo,
    lanzarCelebracion,
    Sonido
  };
})();
