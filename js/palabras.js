/* =====================================================
   Juego de Palabras con 3 niveles (Fácil, Medio, Difícil)
   - Lee palabras.json desde internet (y el Service Worker lo guarda offline)
   - Recuerda en localStorage las palabras ya resueltas para no repetir
   ===================================================== */

(function () {
  const NOMBRE_NIVEL = {
    facil: 'Fácil',
    medio: 'Medio',
    dificil: 'Difícil'
  };

  let todasLasPalabras = [];
  let nivelActual = 'facil';
  let actual = null;
  let fichasBanco = []; // { id, letra, usada }
  let casillas = []; // { fichaId, letra, fija }
  let resueltaEsta = false;

  const elContador = document.getElementById('pal-contador');
  const elEstadoRed = document.getElementById('pal-estado-red');
  const elBarra = document.getElementById('pal-barra');
  const elCategoria = document.getElementById('pal-categoria');
  const elPista = document.getElementById('pal-pista');
  const elMensaje = document.getElementById('pal-mensaje');
  const elCasillas = document.getElementById('pal-casillas');
  const elBanco = document.getElementById('pal-banco');

  const btnBorrar = document.getElementById('btn-pal-borrar');
  const btnMezclar = document.getElementById('btn-pal-mezclar');
  const btnPista = document.getElementById('btn-pal-pista');
  const btnSaltar = document.getElementById('btn-saltar-palabra');

  const modalOk = document.getElementById('modal-pal-ok');
  const elRevelada = document.getElementById('pal-revelada');
  const elTextoOk = document.getElementById('texto-pal-ok');
  const modalFin = document.getElementById('modal-pal-fin');
  const elTextoFin = document.getElementById('texto-pal-fin');

  function obtenerNivel(item) {
    if (item && ['facil', 'medio', 'dificil'].includes(item.nivel)) {
      return item.nivel;
    }
    const len = Array.from((item.palabra || '').trim()).length;
    if (len <= 4) return 'facil';
    if (len <= 6) return 'medio';
    return 'dificil';
  }

  function palabrasDelNivel(nivel) {
    return todasLasPalabras.filter((p) => obtenerNivel(p) === nivel);
  }

  function normalizarChar(ch) {
    return ch
      .toUpperCase()
      .replace('Á', 'A')
      .replace('É', 'E')
      .replace('Í', 'I')
      .replace('Ó', 'O')
      .replace('Ú', 'U')
      .replace('Ü', 'U');
  }

  function mezclar(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function mezclarDistinto(letras, palabraObjetivo) {
    if (letras.length <= 1) return letras.slice();
    let intentos = 0;
    let res = mezclar(letras);
    while (res.join('') === palabraObjetivo && intentos < 12) {
      res = mezclar(letras);
      intentos++;
    }
    return res;
  }

  function mostrarMensaje(texto, tipo) {
    elMensaje.textContent = texto;
    elMensaje.classList.remove('ok', 'aviso');
    if (tipo === 'ok') elMensaje.classList.add('ok');
    if (tipo === 'aviso') elMensaje.classList.add('aviso');
  }

  async function cargarPalabrasJSON() {
    try {
      const resp = await fetch('./palabras.json', { cache: 'no-store' });
      if (!resp.ok) throw new Error('No se pudo leer el archivo');
      const data = await resp.json();
      const lista = Array.isArray(data.palabras) ? data.palabras : [];
      const validas = lista.filter(
        (item) => item && item.id && typeof item.palabra === 'string' && item.palabra.trim().length >= 2
      );
      if (validas.length > 0) {
        Almacen.guardarJSON('palabras_respaldo', validas);
        Almacen.guardarJSON('palabras_total', validas.length);
        elEstadoRed.textContent = navigator.onLine ? 'Lista actualizada' : 'Guardada sin internet';
        return validas;
      }
      throw new Error('Lista vacía');
    } catch (err) {
      const respaldo = Almacen.leerJSON('palabras_respaldo', []);
      if (respaldo.length > 0) {
        elEstadoRed.textContent = 'Modo sin internet';
        return respaldo;
      }
      elEstadoRed.textContent = 'Sin conexión';
      return [];
    }
  }

  function actualizarProgresoUI() {
    document.querySelectorAll('[data-pal-dif]').forEach((chip) => {
      chip.classList.toggle(
        'activa',
        chip.getAttribute('data-pal-dif') === nivelActual
      );
    });

    const prog = Almacen.obtenerProgreso();
    const listaNivel = palabrasDelNivel(nivelActual);
    const setIds = new Set(listaNivel.map((p) => p.id));
    const resueltasEnNivel = prog.palabrasResueltas.filter((id) => setIds.has(id)).length;
    const totalNivel = listaNivel.length;
    const pct = totalNivel > 0 ? Math.min(100, Math.round((resueltasEnNivel / totalNivel) * 100)) : 0;

    elContador.textContent = `${NOMBRE_NIVEL[nivelActual]}: ${resueltasEnNivel} de ${totalNivel}`;
    elBarra.style.width = pct + '%';
  }

  function claveActualPorNivel(nivel) {
    return 'palabras_actual_' + nivel;
  }

  function elegirSiguientePalabra(evitarId) {
    const prog = Almacen.obtenerProgreso();
    const listaNivel = palabrasDelNivel(nivelActual);
    const pendientes = listaNivel.filter((p) => !prog.palabrasResueltas.includes(p.id));

    if (pendientes.length === 0) {
      actualizarProgresoUI();
      elTextoFin.textContent = `¡Qué genia! Resolviste las ${listaNivel.length} palabras del nivel ${NOMBRE_NIVEL[nivelActual]}.`;
      modalFin.hidden = false;
      Almacen.Sonido.victoria();
      Almacen.lanzarCelebracion();
      return null;
    }

    let pool = pendientes;
    if (evitarId && pendientes.length > 1) {
      pool = pendientes.filter((p) => p.id !== evitarId);
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function prepararPalabra(item) {
    actual = item;
    resueltaEsta = false;
    Almacen.guardarJSON(claveActualPorNivel(nivelActual), item.id);
    Almacen.guardarJSON('palabras_nivel', nivelActual);

    const letrasObjetivo = Array.from(item.palabra.trim().toUpperCase());
    const letrasMezcladas = mezclarDistinto(letrasObjetivo, letrasObjetivo.join(''));

    fichasBanco = letrasMezcladas.map((letra, idx) => ({
      id: idx,
      letra,
      usada: false
    }));

    casillas = letrasObjetivo.map(() => ({
      fichaId: null,
      letra: '',
      fija: false
    }));

    elCategoria.textContent = item.categoria || 'Palabra cotidiana';
    elPista.textContent = item.pista || 'Ordená las letras para descubrir la palabra.';
    mostrarMensaje(`Tiene ${letrasObjetivo.length} letras. ¡Tocá las fichas para armarla!`);
    actualizarProgresoUI();
    renderizar();
  }

  function cambiarNivel(nuevoNivel) {
    if (!['facil', 'medio', 'dificil'].includes(nuevoNivel)) return;
    nivelActual = nuevoNivel;
    Almacen.guardarJSON('palabras_nivel', nivelActual);
    Almacen.Sonido.toque();

    const prog = Almacen.obtenerProgreso();
    const listaNivel = palabrasDelNivel(nivelActual);
    const guardadaId = Almacen.leerJSON(claveActualPorNivel(nivelActual), null);
    let sig = null;
    if (guardadaId && !prog.palabrasResueltas.includes(guardadaId)) {
      sig = listaNivel.find((p) => p.id === guardadaId) || null;
    }
    if (!sig) sig = elegirSiguientePalabra(null);
    if (sig) prepararPalabra(sig);
    else {
      actual = null;
      actualizarProgresoUI();
      renderizar();
    }
  }

  function reiniciarNivelActual() {
    const prog = Almacen.obtenerProgreso();
    const idsNivel = new Set(palabrasDelNivel(nivelActual).map((p) => p.id));
    prog.palabrasResueltas = prog.palabrasResueltas.filter((id) => !idsNivel.has(id));
    Almacen.guardarProgreso(prog);
    Almacen.quitar(claveActualPorNivel(nivelActual));
    const sig = elegirSiguientePalabra(null);
    if (sig) prepararPalabra(sig);
  }

  function colocarFicha(fichaId) {
    if (!actual || resueltaEsta) return;
    const ficha = fichasBanco.find((f) => f.id === fichaId);
    if (!ficha || ficha.usada) return;

    const posLibre = casillas.findIndex((c) => !c.letra);
    if (posLibre === -1) return;

    ficha.usada = true;
    casillas[posLibre] = {
      fichaId: ficha.id,
      letra: ficha.letra,
      fija: false
    };
    Almacen.Sonido.toque();
    renderizar();
    verificarSiEstaCompleta();
  }

  function quitarCasilla(idx) {
    if (!actual || resueltaEsta) return;
    const c = casillas[idx];
    if (!c || !c.letra || c.fija) return;

    const ficha = fichasBanco.find((f) => f.id === c.fichaId);
    if (ficha) ficha.usada = false;

    casillas[idx] = { fichaId: null, letra: '', fija: false };
    Almacen.Sonido.deshacer();
    renderizar();
    mostrarMensaje('Letra devuelta. Probá otro lugar.');
  }

  function borrarUltima() {
    if (!actual || resueltaEsta) return;
    for (let i = casillas.length - 1; i >= 0; i--) {
      if (casillas[i].letra && !casillas[i].fija) {
        quitarCasilla(i);
        return;
      }
    }
  }

  function mezclarBanco() {
    if (!actual || resueltaEsta) return;
    fichasBanco = mezclar(fichasBanco);
    Almacen.Sonido.toque();
    renderizar();
    mostrarMensaje('Letras mezcladas para verlas desde otro ángulo.');
  }

  function darPista() {
    if (!actual || resueltaEsta) return;
    const objetivo = Array.from(actual.palabra.trim().toUpperCase());

    let pos = -1;
    for (let i = 0; i < objetivo.length; i++) {
      if (!casillas[i].fija && casillas[i].letra !== objetivo[i]) {
        pos = i;
        break;
      }
    }
    if (pos === -1) return;

    const letraCorrecta = objetivo[pos];

    if (casillas[pos].letra) {
      const fAnterior = fichasBanco.find((f) => f.id === casillas[pos].fichaId);
      if (fAnterior) fAnterior.usada = false;
    }

    let ficha = fichasBanco.find((f) => !f.usada && f.letra === letraCorrecta);
    if (!ficha) {
      const otraPos = casillas.findIndex(
        (c, idx) => idx !== pos && !c.fija && c.letra === letraCorrecta
      );
      if (otraPos !== -1) {
        const fId = casillas[otraPos].fichaId;
        casillas[otraPos] = { fichaId: null, letra: '', fija: false };
        ficha = fichasBanco.find((f) => f.id === fId);
      }
    }

    if (ficha) {
      ficha.usada = true;
      casillas[pos] = {
        fichaId: ficha.id,
        letra: letraCorrecta,
        fija: true
      };
    }

    Almacen.Sonido.pista();
    renderizar();
    mostrarMensaje(`Pista: la letra ${pos + 1} es "${letraCorrecta}".`, 'ok');
    verificarSiEstaCompleta();
  }

  function verificarSiEstaCompleta() {
    if (casillas.some((c) => !c.letra)) return;

    const formada = casillas.map((c) => c.letra).join('');
    const objetivo = actual.palabra.trim().toUpperCase();

    if (formada === objetivo) {
      resueltaEsta = true;
      Almacen.marcarPalabraResuelta(actual.id);
      Almacen.quitar(claveActualPorNivel(nivelActual));
      actualizarProgresoUI();
      renderizar();

      Almacen.Sonido.victoria();
      Almacen.lanzarCelebracion();
      mostrarMensaje('¡Excelente! ¡Palabra encontrada!', 'ok');

      elRevelada.textContent = objetivo;
      const frases = [
        '¡Muy bien! Qué linda mente despierta.',
        '¡Exacto! Lo sacaste genial.',
        '¡Brillante! Una más para tu colección.',
        '¡Excelente! Seguimos jugando a tu ritmo.'
      ];
      elTextoOk.textContent = frases[Math.floor(Math.random() * frases.length)];

      setTimeout(() => {
        modalOk.hidden = false;
      }, 320);
    } else {
      Almacen.Sonido.error();
      elCasillas.classList.remove('sacudir');
      void elCasillas.offsetWidth;
      elCasillas.classList.add('sacudir');
      mostrarMensaje('Casi, casi… cambiá el orden de alguna letra o pedí una pista.', 'aviso');
    }
  }

  function renderizar() {
    elCasillas.innerHTML = '';
    casillas.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'casilla-letra';
      if (resueltaEsta) btn.classList.add('correcta');
      else if (c.fija) btn.classList.add('fija-pista');
      else if (c.letra) btn.classList.add('llena');

      btn.textContent = c.letra;
      btn.setAttribute(
        'aria-label',
        c.letra ? `Posición ${idx + 1}, letra ${c.letra}` : `Posición ${idx + 1}, vacía`
      );
      if (c.fija || resueltaEsta) btn.disabled = true;
      btn.addEventListener('click', () => quitarCasilla(idx));
      elCasillas.appendChild(btn);
    });

    elBanco.innerHTML = '';
    fichasBanco.forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ficha-letra' + (f.usada ? ' usada' : '');
      btn.textContent = f.letra;
      btn.setAttribute('aria-label', `Elegir letra ${f.letra}`);
      btn.disabled = f.usada || resueltaEsta;
      btn.addEventListener('click', () => colocarFicha(f.id));
      elBanco.appendChild(btn);
    });

    const hayColocadaEditable = casillas.some((c) => c.letra && !c.fija);
    btnBorrar.disabled = !hayColocadaEditable || resueltaEsta || !actual;
    btnMezclar.disabled = resueltaEsta || !actual;
    btnPista.disabled = resueltaEsta || !actual;
    btnSaltar.disabled = !actual;
  }

  async function iniciar() {
    todasLasPalabras = await cargarPalabrasJSON();
    if (todasLasPalabras.length === 0) {
      elCategoria.textContent = 'Aviso';
      elPista.textContent =
        'Todavía no se pudo cargar el archivo palabras.json. Abrí la app una vez con internet o desde un servidor local para guardar las palabras.';
      mostrarMensaje('Revisá tu conexión y volvé a intentar.', 'aviso');
      btnBorrar.disabled = true;
      btnMezclar.disabled = true;
      btnPista.disabled = true;
      btnSaltar.disabled = true;
      return;
    }

    const nivelGuardado = Almacen.leerJSON('palabras_nivel', 'facil');
    nivelActual = ['facil', 'medio', 'dificil'].includes(nivelGuardado) ? nivelGuardado : 'facil';
    cambiarNivel(nivelActual);
  }

  // ---------- Eventos ----------
  document.querySelectorAll('[data-pal-dif]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const dif = chip.getAttribute('data-pal-dif');
      if (dif === nivelActual && actual) return;
      cambiarNivel(dif);
    });
  });

  btnBorrar.addEventListener('click', borrarUltima);
  btnMezclar.addEventListener('click', mezclarBanco);
  btnPista.addEventListener('click', darPista);

  btnSaltar.addEventListener('click', () => {
    const sig = elegirSiguientePalabra(actual ? actual.id : null);
    if (sig) {
      Almacen.Sonido.toque();
      prepararPalabra(sig);
    }
  });

  document.getElementById('btn-pal-siguiente').addEventListener('click', () => {
    modalOk.hidden = true;
    const sig = elegirSiguientePalabra(null);
    if (sig) prepararPalabra(sig);
  });

  document.getElementById('btn-pal-reiniciar').addEventListener('click', () => {
    modalFin.hidden = true;
    reiniciarNivelActual();
  });

  document.addEventListener('keydown', (e) => {
    if (!modalOk.hidden || !modalFin.hidden || !actual || resueltaEsta) return;
    if (e.key === 'Backspace') {
      e.preventDefault();
      borrarUltima();
      return;
    }
    if (e.key.length === 1) {
      const buscada = normalizarChar(e.key);
      const ficha = fichasBanco.find(
        (f) => !f.usada && normalizarChar(f.letra) === buscada
      );
      if (ficha) colocarFicha(ficha.id);
    }
  });

  iniciar();
})();
