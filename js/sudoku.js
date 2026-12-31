/* =====================================================
   Sudoku infinito con solución única, notas, pista y autoguardado
   ===================================================== */

(function () {
  const NOMBRE_DIFICULTAD = {
    facil: 'Fácil',
    medio: 'Medio',
    dificil: 'Difícil'
  };

  // Cantidad de casillas a vaciar (cuanto mayor, más desafiante)
  const HUECOS_OBJETIVO = {
    facil: 36,
    medio: 46,
    dificil: 52
  };

  let estado = null;
  let seleccionada = -1;
  let modoNotas = false;
  let dificultadPendiente = null;
  let intervaloReloj = null;
  let celdaFlash = -1;

  const elTablero = document.getElementById('tablero-sudoku');
  const elTeclado = document.getElementById('teclado-sudoku');
  const elDifTxt = document.getElementById('sudoku-dificultad-txt');
  const elRestantes = document.getElementById('sudoku-restantes');
  const elReloj = document.getElementById('sudoku-reloj');
  const elMensaje = document.getElementById('sudoku-mensaje');
  const btnNotas = document.getElementById('btn-notas');
  const txtNotas = document.getElementById('txt-notas');
  const btnDeshacer = document.getElementById('btn-deshacer');

  const modalNuevo = document.getElementById('modal-nuevo');
  const subtituloNuevo = document.getElementById('subtitulo-modal-nuevo');
  const modalVictoria = document.getElementById('modal-victoria');
  const textoVictoria = document.getElementById('texto-victoria');

  // ---------- Utilidades de generador ----------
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

  function esValido(grid, idx, num) {
    const f = Math.floor(idx / 9);
    const c = idx % 9;
    const bf = Math.floor(f / 3) * 3;
    const bc = Math.floor(c / 3) * 3;

    for (let i = 0; i < 9; i++) {
      if (grid[f * 9 + i] === num) return false;
      if (grid[i * 9 + c] === num) return false;
    }
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        if (grid[(bf + dr) * 9 + (bc + dc)] === num) return false;
      }
    }
    return true;
  }

  function buscarMejorVacia(grid) {
    let mejorIdx = -1;
    let mejorOpciones = null;
    for (let i = 0; i < 81; i++) {
      if (grid[i] !== 0) continue;
      const opciones = [];
      for (let n = 1; n <= 9; n++) {
        if (esValido(grid, i, n)) opciones.push(n);
      }
      if (opciones.length === 0) return { idx: i, opciones: [] };
      if (!mejorOpciones || opciones.length < mejorOpciones.length) {
        mejorIdx = i;
        mejorOpciones = opciones;
        if (opciones.length === 1) break;
      }
    }
    return { idx: mejorIdx, opciones: mejorOpciones };
  }

  function resolverAleatorio(grid) {
    const { idx, opciones } = buscarMejorVacia(grid);
    if (idx === -1) return true;
    if (opciones.length === 0) return false;
    const nums = mezclar(opciones);
    for (const n of nums) {
      grid[idx] = n;
      if (resolverAleatorio(grid)) return true;
      grid[idx] = 0;
    }
    return false;
  }

  function contarSoluciones(grid, limite, estadoContador) {
    const { idx, opciones } = buscarMejorVacia(grid);
    if (idx === -1) {
      estadoContador.total += 1;
      return;
    }
    if (opciones.length === 0) return;
    for (const n of opciones) {
      grid[idx] = n;
      contarSoluciones(grid, limite, estadoContador);
      grid[idx] = 0;
      if (estadoContador.total >= limite) return;
    }
  }

  function generarTableroCompleto() {
    const grid = new Array(81).fill(0);
    // Rellenamos las 3 cajas diagonales al azar para acelerar y variar
    for (let b = 0; b < 3; b++) {
      const nums = mezclar([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      let k = 0;
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          grid[(b * 3 + dr) * 9 + (b * 3 + dc)] = nums[k++];
        }
      }
    }
    resolverAleatorio(grid);
    return grid;
  }

  function generarPuzzle(dificultad) {
    const solucion = generarTableroCompleto();
    const tablero = solucion.slice();
    const objetivo = HUECOS_OBJETIVO[dificultad] || 36;

    // Armamos pares simétricos para un tablero más armonioso y rápido
    const pares = [];
    for (let i = 0; i < 40; i++) {
      pares.push([i, 80 - i]);
    }
    const orden = mezclar(pares);
    let huecos = 0;
    let intentos = 0;
    const maxIntentos = 48;

    for (const [a, b] of orden) {
      if (huecos >= objetivo || intentos >= maxIntentos) break;
      if (tablero[a] === 0 && tablero[b] === 0) continue;

      intentos++;
      const va = tablero[a];
      const vb = tablero[b];
      tablero[a] = 0;
      tablero[b] = 0;

      const copia = tablero.slice();
      const contador = { total: 0 };
      contarSoluciones(copia, 2, contador);

      if (contador.total !== 1) {
        // Restauramos si pierde la unicidad
        tablero[a] = va;
        tablero[b] = vb;
      } else {
        huecos += 2;
      }
    }

    // Si faltan pocos huecos para el objetivo, probamos de a una celda
    if (huecos < objetivo - 2) {
      const indices = mezclar([...Array(81).keys()]);
      let extraIntentos = 0;
      for (const i of indices) {
        if (huecos >= objetivo || extraIntentos >= 35) break;
        if (tablero[i] === 0) continue;
        extraIntentos++;
        const val = tablero[i];
        tablero[i] = 0;
        const copia = tablero.slice();
        const contador = { total: 0 };
        contarSoluciones(copia, 2, contador);
        if (contador.total !== 1) {
          tablero[i] = val;
        } else {
          huecos++;
        }
      }
    }

    const fijas = tablero.map((v) => v !== 0);
    const notas = Array.from({ length: 81 }, () => []);

    return {
      dificultad,
      tablero,
      solucion,
      fijas,
      notas,
      historial: [],
      pistasUsadas: 0,
      segundos: 0,
      terminado: false
    };
  }

  // ---------- Persistencia ----------
  function guardarEstado() {
    if (!estado) return;
    // Limitamos el historial para no ocupar espacio innecesario
    if (estado.historial.length > 80) {
      estado.historial = estado.historial.slice(-80);
    }
    Almacen.guardarJSON('sudoku_estado', estado);
  }

  function cargarOIniciar() {
    const guardado = Almacen.leerJSON('sudoku_estado', null);
    if (
      guardado &&
      Array.isArray(guardado.tablero) &&
      guardado.tablero.length === 81 &&
      Array.isArray(guardado.solucion) &&
      Array.isArray(guardado.fijas)
    ) {
      estado = Object.assign(
        {
          notas: Array.from({ length: 81 }, () => []),
          historial: [],
          pistasUsadas: 0,
          segundos: 0,
          terminado: false
        },
        guardado
      );
      mostrarMensaje('¡Seguimos donde dejaste la partida!');
    } else {
      estado = generarPuzzle('facil');
      guardarEstado();
      mostrarMensaje('Tocá una casilla vacía y después elegí un número.');
    }
    seleccionada = -1;
    renderizarTodo();
    iniciarRelojSiCorresponde();
  }

  function nuevaPartida(dificultad) {
    estado = generarPuzzle(dificultad);
    seleccionada = -1;
    modoNotas = false;
    celdaFlash = -1;
    guardarEstado();
    renderizarTodo();
    iniciarRelojSiCorresponde();
    mostrarMensaje(`Tablero nuevo en nivel ${NOMBRE_DIFICULTAD[dificultad]}. ¡A disfrutar!`);
  }

  // ---------- Mensajes y reloj ----------
  function mostrarMensaje(texto, tipo) {
    elMensaje.textContent = texto;
    elMensaje.classList.remove('ok', 'aviso');
    if (tipo === 'ok') elMensaje.classList.add('ok');
    if (tipo === 'aviso') elMensaje.classList.add('aviso');
  }

  function iniciarRelojSiCorresponde() {
    if (intervaloReloj) {
      clearInterval(intervaloReloj);
      intervaloReloj = null;
    }
    const mostrar = Almacen.obtenerAjustes().mostrarReloj;
    elReloj.hidden = !mostrar;
    elReloj.textContent = '⏱ ' + Almacen.formatearTiempo(estado.segundos);

    if (mostrar && !estado.terminado) {
      intervaloReloj = setInterval(() => {
        if (!estado || estado.terminado) return;
        estado.segundos += 1;
        elReloj.textContent = '⏱ ' + Almacen.formatearTiempo(estado.segundos);
        if (estado.segundos % 10 === 0) guardarEstado();
      }, 1000);
    }
  }

  // ---------- Validación visual ----------
  function obtenerConflictos() {
    const conflictos = new Set();
    const t = estado.tablero;
    for (let i = 0; i < 81; i++) {
      const val = t[i];
      if (!val) continue;
      const f = Math.floor(i / 9);
      const c = i % 9;
      const bf = Math.floor(f / 3) * 3;
      const bc = Math.floor(c / 3) * 3;

      for (let j = 0; j < 9; j++) {
        const fi = f * 9 + j;
        if (fi !== i && t[fi] === val) {
          conflictos.add(i);
          conflictos.add(fi);
        }
        const ci = j * 9 + c;
        if (ci !== i && t[ci] === val) {
          conflictos.add(i);
          conflictos.add(ci);
        }
      }
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          const bi = (bf + dr) * 9 + (bc + dc);
          if (bi !== i && t[bi] === val) {
            conflictos.add(i);
            conflictos.add(bi);
          }
        }
      }
    }
    return conflictos;
  }

  function limpiarNotasRelacionadas(idx, num) {
    const f = Math.floor(idx / 9);
    const c = idx % 9;
    const bf = Math.floor(f / 3) * 3;
    const bc = Math.floor(c / 3) * 3;

    for (let j = 0; j < 9; j++) {
      quitarNota(f * 9 + j, num);
      quitarNota(j * 9 + c, num);
    }
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        quitarNota((bf + dr) * 9 + (bc + dc), num);
      }
    }
  }

  function quitarNota(idx, num) {
    const arr = estado.notas[idx];
    const pos = arr.indexOf(num);
    if (pos !== -1) arr.splice(pos, 1);
  }

  function registrarHistorial(idx) {
    estado.historial.push({
      tablero: estado.tablero.slice(),
      notas: estado.notas.map((n) => n.slice()),
      seleccionada: idx
    });
  }

  // ---------- Acciones de juego ----------
  function colocarNumero(num) {
    if (estado.terminado) return;
    if (seleccionada === -1) {
      mostrarMensaje('Primero tocá una casilla del tablero.', 'aviso');
      return;
    }
    if (estado.fijas[seleccionada]) {
      mostrarMensaje('Ese número ya viene fijo. Elegí una casilla editable.', 'aviso');
      return;
    }

    if (modoNotas) {
      if (estado.tablero[seleccionada] !== 0) {
        mostrarMensaje('Borrá el número de esta casilla para anotar notas.', 'aviso');
        return;
      }
      registrarHistorial(seleccionada);
      const notasCelda = estado.notas[seleccionada];
      const pos = notasCelda.indexOf(num);
      if (pos === -1) {
        notasCelda.push(num);
        notasCelda.sort((a, b) => a - b);
      } else {
        notasCelda.splice(pos, 1);
      }
      Almacen.Sonido.toque();
      guardarEstado();
      renderizarTodo();
      return;
    }

    if (estado.tablero[seleccionada] === num) return;

    registrarHistorial(seleccionada);
    estado.tablero[seleccionada] = num;
    estado.notas[seleccionada] = [];
    limpiarNotasRelacionadas(seleccionada, num);
    guardarEstado();

    const conflictos = obtenerConflictos();
    if (conflictos.has(seleccionada)) {
      Almacen.Sonido.error();
      mostrarMensaje(`El ${num} se repite en esa fila, columna o cuadro.`, 'aviso');
    } else {
      Almacen.Sonido.colocar();
      mostrarMensaje(`Muy bien, pusiste el ${num}.`, 'ok');
    }

    renderizarTodo();
    comprobarVictoria();
  }

  function borrarCelda() {
    if (estado.terminado) return;
    if (seleccionada === -1) {
      mostrarMensaje('Elegí primero la casilla que querés borrar.', 'aviso');
      return;
    }
    if (estado.fijas[seleccionada]) {
      mostrarMensaje('Las casillas en negrita no se pueden borrar.', 'aviso');
      return;
    }
    if (estado.tablero[seleccionada] === 0 && estado.notas[seleccionada].length === 0) {
      return;
    }
    registrarHistorial(seleccionada);
    estado.tablero[seleccionada] = 0;
    estado.notas[seleccionada] = [];
    Almacen.Sonido.deshacer();
    guardarEstado();
    renderizarTodo();
    mostrarMensaje('Casilla vacía nuevamente.');
  }

  function deshacer() {
    if (!estado.historial.length || estado.terminado) return;
    const previo = estado.historial.pop();
    estado.tablero = previo.tablero;
    estado.notas = previo.notas;
    if (typeof previo.seleccionada === 'number') seleccionada = previo.seleccionada;
    Almacen.Sonido.deshacer();
    guardarEstado();
    renderizarTodo();
    mostrarMensaje('Volvimos un paso atrás.');
  }

  function darPista() {
    if (estado.terminado) return;
    let idx = -1;
    if (
      seleccionada !== -1 &&
      !estado.fijas[seleccionada] &&
      estado.tablero[seleccionada] !== estado.solucion[seleccionada]
    ) {
      idx = seleccionada;
    } else {
      const vacias = [];
      const erradas = [];
      for (let i = 0; i < 81; i++) {
        if (estado.fijas[i]) continue;
        if (estado.tablero[i] === 0) vacias.push(i);
        else if (estado.tablero[i] !== estado.solucion[i]) erradas.push(i);
      }
      const candidatas = erradas.length ? erradas : vacias;
      if (!candidatas.length) return;
      idx = candidatas[Math.floor(Math.random() * candidatas.length)];
    }

    registrarHistorial(idx);
    const correcto = estado.solucion[idx];
    estado.tablero[idx] = correcto;
    estado.notas[idx] = [];
    limpiarNotasRelacionadas(idx, correcto);
    estado.pistasUsadas += 1;
    seleccionada = idx;
    celdaFlash = idx;

    Almacen.Sonido.pista();
    guardarEstado();
    renderizarTodo();
    mostrarMensaje(`Pista: en esa casilla va el ${correcto}.`, 'ok');
    setTimeout(() => {
      celdaFlash = -1;
    }, 1150);
    comprobarVictoria();
  }

  function comprobarVictoria() {
    const completo = estado.tablero.every((v, i) => v === estado.solucion[i]);
    if (!completo) return;

    estado.terminado = true;
    guardarEstado();
    Almacen.sumarSudokuGanado(estado.dificultad);
    if (intervaloReloj) {
      clearInterval(intervaloReloj);
      intervaloReloj = null;
    }

    Almacen.Sonido.victoria();
    Almacen.lanzarCelebracion();

    const difNombre = NOMBRE_DIFICULTAD[estado.dificultad];
    let detalle = `Completaste este Sudoku ${difNombre.toLowerCase()}.`;
    if (Almacen.obtenerAjustes().mostrarReloj) {
      detalle += ` Tiempo: ${Almacen.formatearTiempo(estado.segundos)}.`;
    }
    if (estado.pistasUsadas > 0) {
      detalle += ` Usaste ${estado.pistasUsadas} ${estado.pistasUsadas === 1 ? 'pista' : 'pistas'}.`;
    }
    textoVictoria.textContent = detalle + ' ¡Te felicitamos!';
    setTimeout(() => {
      modalVictoria.hidden = false;
    }, 350);
  }

  // ---------- Renderizado ----------
  function renderizarTablero() {
    const conflictos = obtenerConflictos();
    const filaSel = seleccionada >= 0 ? Math.floor(seleccionada / 9) : -1;
    const colSel = seleccionada >= 0 ? seleccionada % 9 : -1;
    const numSel = seleccionada >= 0 ? estado.tablero[seleccionada] : 0;

    elTablero.innerHTML = '';
    for (let i = 0; i < 81; i++) {
      const f = Math.floor(i / 9);
      const c = i % 9;
      const val = estado.tablero[i];

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'celda-sudoku';
      btn.setAttribute('data-fila', String(f));
      btn.setAttribute('data-col', String(c));
      btn.setAttribute('role', 'gridcell');
      btn.setAttribute(
        'aria-label',
        `Fila ${f + 1}, columna ${c + 1}${val ? ', número ' + val : ', vacía'}`
      );

      if (estado.fijas[i]) btn.classList.add('fija');
      if (i === seleccionada) {
        btn.classList.add('seleccionada');
      } else if (seleccionada >= 0 && (f === filaSel || c === colSel)) {
        btn.classList.add('relacionada');
      }
      if (numSel > 0 && val === numSel && i !== seleccionada) {
        btn.classList.add('mismo-numero');
      }
      if (conflictos.has(i)) btn.classList.add('error');
      if (i === celdaFlash) btn.classList.add('pista-flash');

      if (val !== 0) {
        btn.textContent = String(val);
      } else if (estado.notas[i] && estado.notas[i].length > 0) {
        const gridNotas = document.createElement('span');
        gridNotas.className = 'notas-grid';
        for (let n = 1; n <= 9; n++) {
          const sp = document.createElement('span');
          sp.className = 'nota-num';
          sp.textContent = estado.notas[i].includes(n) ? String(n) : '';
          gridNotas.appendChild(sp);
        }
        btn.appendChild(gridNotas);
      }

      btn.addEventListener('click', () => {
        seleccionada = i;
        Almacen.Sonido.toque();
        renderizarTablero();
      });

      elTablero.appendChild(btn);
    }
  }

  function renderizarTeclado() {
    const conteo = new Array(10).fill(0);
    estado.tablero.forEach((v) => {
      if (v >= 1 && v <= 9) conteo[v]++;
    });

    elTeclado.innerHTML = '';
    for (let n = 1; n <= 9; n++) {
      const quedan = Math.max(0, 9 - conteo[n]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-numero' + (quedan === 0 ? ' completo' : '');
      btn.innerHTML = `<span>${n}</span><span class="restantes">${quedan === 0 ? 'listo' : 'faltan ' + quedan}</span>`;
      btn.setAttribute('aria-label', `Número ${n}, faltan ${quedan}`);
      btn.addEventListener('click', () => colocarNumero(n));
      elTeclado.appendChild(btn);
    }

    const btnBorrar = document.createElement('button');
    btnBorrar.type = 'button';
    btnBorrar.className = 'btn-numero borrar';
    btnBorrar.innerHTML = '<span>⌫</span><span class="restantes">borrar</span>';
    btnBorrar.setAttribute('aria-label', 'Borrar casilla');
    btnBorrar.addEventListener('click', borrarCelda);
    elTeclado.appendChild(btnBorrar);
  }

  function renderizarCabecera() {
    document.querySelectorAll('.chip-dificultad').forEach((chip) => {
      chip.classList.toggle(
        'activa',
        chip.getAttribute('data-dificultad') === estado.dificultad
      );
    });
    elDifTxt.textContent = `Nivel: ${NOMBRE_DIFICULTAD[estado.dificultad]}`;
    const faltan = estado.tablero.filter((v) => v === 0).length;
    elRestantes.textContent = faltan === 0 ? '¡Completo!' : `Faltan: ${faltan}`;

    btnNotas.classList.toggle('activo', modoNotas);
    btnNotas.setAttribute('aria-pressed', modoNotas ? 'true' : 'false');
    txtNotas.textContent = modoNotas ? 'Notas: Sí' : 'Notas: No';
    btnDeshacer.disabled = estado.historial.length === 0;
  }

  function renderizarTodo() {
    renderizarCabecera();
    renderizarTablero();
    renderizarTeclado();
  }

  // ---------- Eventos ----------
  document.querySelectorAll('.chip-dificultad').forEach((chip) => {
    chip.addEventListener('click', () => {
      const dif = chip.getAttribute('data-dificultad');
      if (dif === estado.dificultad && !estado.terminado) return;
      const hayAvance = estado.historial.length > 0 && !estado.terminado;
      if (hayAvance) {
        dificultadPendiente = dif;
        subtituloNuevo.textContent = `¿Querés empezar un Sudoku nuevo en nivel ${NOMBRE_DIFICULTAD[dif]}?`;
        modalNuevo.hidden = false;
      } else {
        nuevaPartida(dif);
      }
    });
  });

  document.getElementById('btn-nuevo-sudoku').addEventListener('click', () => {
    dificultadPendiente = estado.dificultad;
    subtituloNuevo.textContent = `Se va a crear un tablero nuevo en nivel ${NOMBRE_DIFICULTAD[estado.dificultad]}.`;
    modalNuevo.hidden = false;
  });

  document.getElementById('btn-confirmar-nuevo').addEventListener('click', () => {
    modalNuevo.hidden = true;
    nuevaPartida(dificultadPendiente || estado.dificultad);
    dificultadPendiente = null;
  });

  document.getElementById('btn-cancelar-nuevo').addEventListener('click', () => {
    modalNuevo.hidden = true;
    dificultadPendiente = null;
  });

  modalNuevo.addEventListener('click', (e) => {
    if (e.target === modalNuevo) {
      modalNuevo.hidden = true;
      dificultadPendiente = null;
    }
  });

  document.getElementById('btn-jugar-otro').addEventListener('click', () => {
    modalVictoria.hidden = true;
    nuevaPartida(estado.dificultad);
  });

  btnDeshacer.addEventListener('click', deshacer);

  btnNotas.addEventListener('click', () => {
    modoNotas = !modoNotas;
    Almacen.Sonido.toque();
    renderizarCabecera();
    mostrarMensaje(
      modoNotas
        ? 'Modo notas activado: anotá los números posibles chiquitos.'
        : 'Modo normal: los números que toques se colocan grandes.'
    );
  });

  document.getElementById('btn-pista').addEventListener('click', darPista);
  document.getElementById('btn-borrar-celda').addEventListener('click', borrarCelda);

  // Soporte de teclado físico (para probar cómodo en la compu también)
  document.addEventListener('keydown', (e) => {
    if (!modalNuevo.hidden || !modalVictoria.hidden) return;
    if (e.key >= '1' && e.key <= '9') {
      colocarNumero(Number(e.key));
    } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
      borrarCelda();
    } else if (e.key === 'ArrowUp' && seleccionada >= 9) {
      seleccionada -= 9;
      renderizarTablero();
    } else if (e.key === 'ArrowDown' && seleccionada >= 0 && seleccionada < 72) {
      seleccionada += 9;
      renderizarTablero();
    } else if (e.key === 'ArrowLeft' && seleccionada > 0) {
      seleccionada -= 1;
      renderizarTablero();
    } else if (e.key === 'ArrowRight' && seleccionada >= 0 && seleccionada < 80) {
      seleccionada += 1;
      renderizarTablero();
    }
  });

  cargarOIniciar();
})();
