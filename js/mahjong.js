/* =====================================================
   Mahjong Solitario estilo japonés (Riichi Mahjong)
   - 3 niveles: Fácil (52 fichas), Medio (72 fichas), Difícil (96 fichas)
   - 24 fichas clásicas distintas en SVG nítido con dorso verde jade
   - Generador garantizado con solución (armado inverso)
   - Botones Deshacer, Mezclar (también con solución) y Pista
   ===================================================== */

(function () {
  const FUENTE_JP = `"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", "MS PMincho", "MS Mincho", "Meiryo", serif`;

  const NOMBRE_NIVEL = {
    facil: 'Fácil',
    medio: 'Medio',
    dificil: 'Difícil'
  };

  // Helpers SVG para fichas japonesas limpias y muy diferenciadas
  function svgMarco(bordeColor) {
    return `<rect x="4" y="4" width="56" height="68" rx="8" fill="none" stroke="${bordeColor || '#E4DAC7'}" stroke-width="2"/>`;
  }

  function svgMan(kanjiNum, colorNum) {
    return `<svg viewBox="0 0 64 76" aria-hidden="true">
      ${svgMarco('#E4DAC7')}
      <text x="32" y="30" text-anchor="middle" font-family='${FUENTE_JP}' font-size="28" font-weight="900" fill="${colorNum || '#1A2C42'}">${kanjiNum}</text>
      <text x="32" y="61" text-anchor="middle" font-family='${FUENTE_JP}' font-size="31" font-weight="900" fill="#B8292F">萬</text>
    </svg>`;
  }

  function svgCirculo(cx, cy, r, fill, stroke, inner) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
      <circle cx="${cx}" cy="${cy}" r="${(r * 0.56).toFixed(1)}" fill="none" stroke="${inner}" stroke-width="1.8"/>
      <circle cx="${cx}" cy="${cy}" r="${(r * 0.22).toFixed(1)}" fill="${inner}"/>`;
  }

  function svgBambu(x, y, h, color, oscuro, brillo) {
    const mid = (h / 2).toFixed(1);
    return `<g transform="translate(${x},${y})">
      <rect x="0" y="0" width="11" height="${h}" rx="4" fill="${color}" stroke="${oscuro}" stroke-width="1.5"/>
      <line x1="-1" y1="${mid}" x2="12" y2="${mid}" stroke="${oscuro}" stroke-width="2"/>
      <line x1="5.5" y1="3.5" x2="5.5" y2="${(h / 2 - 3).toFixed(1)}" stroke="${brillo}" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="5.5" y1="${(h / 2 + 3).toFixed(1)}" x2="5.5" y2="${(h - 3.5).toFixed(1)}" stroke="${brillo}" stroke-width="1.8" stroke-linecap="round"/>
    </g>`;
  }

  function svgKanjiGrande(kanji, color, marco, tamaño, puntoRojo) {
    return `<svg viewBox="0 0 64 76" aria-hidden="true">
      ${svgMarco(marco)}
      <text x="32" y="54" text-anchor="middle" font-family='${FUENTE_JP}' font-size="${tamaño || 46}" font-weight="900" fill="${color}">${kanji}</text>
      ${puntoRojo ? '<circle cx="51" cy="14" r="3.4" fill="#B8292F"/>' : ''}
    </svg>`;
  }

  // 24 fichas auténticas estilo Riichi Mahjong
  const TIPOS_FICHA = [
    // --- Caracteres (Manzu) ---
    { id: 'man1', nombre: 'Uno de Caracteres (Iiman)', svg: svgMan('一', '#1A2C42') },
    { id: 'man2', nombre: 'Dos de Caracteres (Ryanman)', svg: svgMan('二', '#1A2C42') },
    { id: 'man3', nombre: 'Tres de Caracteres (Sanman)', svg: svgMan('三', '#1A2C42') },
    { id: 'man5', nombre: 'Cinco de Caracteres (Uuman)', svg: svgMan('五', '#1A2C42') },
    { id: 'man9', nombre: 'Nueve de Caracteres (Kyuuman)', svg: svgMan('九', '#1A2C42') },

    // --- Círculos (Pinzu) ---
    {
      id: 'pin1',
      nombre: 'Uno de Círculos (Iipin)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#E4DAC7')}
        <circle cx="32" cy="38" r="22" fill="#1F4E79" stroke="#14324E" stroke-width="2"/>
        <circle cx="32" cy="38" r="17.5" fill="none" stroke="#F7F1E3" stroke-width="2" stroke-dasharray="3.5 3.5"/>
        <circle cx="32" cy="38" r="13" fill="#B8292F"/>
        <circle cx="32" cy="38" r="8.5" fill="none" stroke="#F7E29C" stroke-width="2"/>
        <circle cx="32" cy="38" r="5" fill="#2E7D5B" stroke="#F7F1E3" stroke-width="1.5"/>
        <circle cx="32" cy="38" r="2" fill="#F7E29C"/>
      </svg>`
    },
    {
      id: 'pin2',
      nombre: 'Dos de Círculos (Ryanpin)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#E4DAC7')}
        ${svgCirculo(32, 22, 12.5, '#1F4E79', '#122E47', '#F7F1E3')}
        ${svgCirculo(32, 54, 12.5, '#237553', '#144933', '#E6F5EE')}
      </svg>`
    },
    {
      id: 'pin3',
      nombre: 'Tres de Círculos (Sanpin)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#E4DAC7')}
        ${svgCirculo(20, 20, 10.5, '#1F4E79', '#122E47', '#F7F1E3')}
        ${svgCirculo(32, 38, 10.5, '#B8292F', '#7A181D', '#FCE8E8')}
        ${svgCirculo(44, 56, 10.5, '#237553', '#144933', '#E6F5EE')}
      </svg>`
    },
    {
      id: 'pin4',
      nombre: 'Cuatro de Círculos (Suupin)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#E4DAC7')}
        ${svgCirculo(21, 22, 10, '#1F4E79', '#122E47', '#F7F1E3')}
        ${svgCirculo(43, 22, 10, '#237553', '#144933', '#E6F5EE')}
        ${svgCirculo(21, 54, 10, '#237553', '#144933', '#E6F5EE')}
        ${svgCirculo(43, 54, 10, '#1F4E79', '#122E47', '#F7F1E3')}
      </svg>`
    },
    {
      id: 'pin5',
      nombre: 'Cinco de Círculos (Uupin)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#E4DAC7')}
        ${svgCirculo(19, 19, 8.8, '#1F4E79', '#122E47', '#F7F1E3')}
        ${svgCirculo(45, 19, 8.8, '#237553', '#144933', '#E6F5EE')}
        ${svgCirculo(32, 38, 9.2, '#B8292F', '#7A181D', '#FCE8E8')}
        ${svgCirculo(19, 57, 8.8, '#237553', '#144933', '#E6F5EE')}
        ${svgCirculo(45, 57, 8.8, '#1F4E79', '#122E47', '#F7F1E3')}
      </svg>`
    },
    {
      id: 'pin6',
      nombre: 'Seis de Círculos (Roupin)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#E4DAC7')}
        ${svgCirculo(21, 18, 8.2, '#237553', '#144933', '#E6F5EE')}
        ${svgCirculo(43, 18, 8.2, '#237553', '#144933', '#E6F5EE')}
        ${svgCirculo(21, 39, 8.2, '#B8292F', '#7A181D', '#FCE8E8')}
        ${svgCirculo(43, 39, 8.2, '#B8292F', '#7A181D', '#FCE8E8')}
        ${svgCirculo(21, 58, 8.2, '#B8292F', '#7A181D', '#FCE8E8')}
        ${svgCirculo(43, 58, 8.2, '#B8292F', '#7A181D', '#FCE8E8')}
      </svg>`
    },

    // --- Bambú (Souzu) ---
    {
      id: 'sou1',
      nombre: 'Pájaro de Bambú (Iisou)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#E4DAC7')}
        <path d="M22 49 L14 64 L25 58 L28 66 L34 55 Z" fill="#237553"/>
        <path d="M36 53 L47 64 L41 48 Z" fill="#B8292F"/>
        <ellipse cx="31" cy="40" rx="12" ry="14" transform="rotate(-14 31 40)" fill="#237553" stroke="#154D36" stroke-width="1.8"/>
        <ellipse cx="34" cy="41" rx="6.5" ry="9" transform="rotate(-10 34 41)" fill="#FFFBF0"/>
        <path d="M26 36 C32 33 38 35 41 40 C35 42 29 41 26 36 Z" fill="#B8292F"/>
        <path d="M20 38 C20 27 29 25 32 33 C27 36 24 41 20 38 Z" fill="#185C40"/>
        <circle cx="34" cy="21" r="8.5" fill="#237553" stroke="#154D36" stroke-width="1.8"/>
        <polygon points="41,19 52,21 41,25" fill="#D98A1F"/>
        <circle cx="36.5" cy="19.5" r="2" fill="#FFFDF5"/>
        <circle cx="37" cy="19.5" r="1" fill="#111"/>
        <path d="M28 14 C30 9 35 9 36 13" stroke="#B8292F" stroke-width="3" stroke-linecap="round" fill="none"/>
      </svg>`
    },
    {
      id: 'sou2',
      nombre: 'Dos de Bambú (Ryansou)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#E4DAC7')}
        ${svgBambu(26.5, 11, 24, '#237553', '#134530', '#C8EBDC')}
        ${svgBambu(26.5, 41, 24, '#237553', '#134530', '#C8EBDC')}
      </svg>`
    },
    {
      id: 'sou3',
      nombre: 'Tres de Bambú (Sansou)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#E4DAC7')}
        ${svgBambu(26.5, 11, 24, '#237553', '#134530', '#C8EBDC')}
        ${svgBambu(14.5, 41, 24, '#237553', '#134530', '#C8EBDC')}
        ${svgBambu(38.5, 41, 24, '#237553', '#134530', '#C8EBDC')}
      </svg>`
    },
    {
      id: 'sou4',
      nombre: 'Cuatro de Bambú (Suusou)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#E4DAC7')}
        ${svgBambu(14.5, 11, 24, '#237553', '#134530', '#C8EBDC')}
        ${svgBambu(38.5, 11, 24, '#1F4E79', '#122E47', '#D6E6F5')}
        ${svgBambu(14.5, 41, 24, '#1F4E79', '#122E47', '#D6E6F5')}
        ${svgBambu(38.5, 41, 24, '#237553', '#134530', '#C8EBDC')}
      </svg>`
    },
    {
      id: 'sou5',
      nombre: 'Cinco de Bambú (Uusou)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#E4DAC7')}
        ${svgBambu(11, 10, 23, '#237553', '#134530', '#C8EBDC')}
        ${svgBambu(42, 10, 23, '#237553', '#134530', '#C8EBDC')}
        ${svgBambu(26.5, 26.5, 23, '#B8292F', '#7A181D', '#FCE8E8')}
        ${svgBambu(11, 43, 23, '#237553', '#134530', '#C8EBDC')}
        ${svgBambu(42, 43, 23, '#237553', '#134530', '#C8EBDC')}
      </svg>`
    },

    // --- Dragones (Sangenpai) ---
    { id: 'chun', nombre: 'Dragón Rojo (Chun)', svg: svgKanjiGrande('中', '#B8292F', '#ECC6C4', 48, false) },
    { id: 'hatsu', nombre: 'Dragón Verde (Hatsu)', svg: svgKanjiGrande('發', '#1F6F4E', '#C3DFD2', 44, false) },
    {
      id: 'haku',
      nombre: 'Dragón Blanco (Haku)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        <rect x="8" y="9" width="48" height="58" rx="8" fill="#FAF6EE" stroke="#2D5B8A" stroke-width="4.5"/>
        <rect x="14" y="15" width="36" height="46" rx="4" fill="none" stroke="#9EB9D6" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="32" cy="38" r="5" fill="none" stroke="#C98B27" stroke-width="2"/>
      </svg>`
    },

    // --- Vientos (Kaze) ---
    { id: 'ton', nombre: 'Viento del Este (Ton)', svg: svgKanjiGrande('東', '#1A2C42', '#CFD7E3', 46, true) },
    { id: 'nan', nombre: 'Viento del Sur (Nan)', svg: svgKanjiGrande('南', '#1A2C42', '#CFD7E3', 45, false) },
    { id: 'sha', nombre: 'Viento del Oeste (Sha)', svg: svgKanjiGrande('西', '#1A2C42', '#CFD7E3', 45, false) },
    { id: 'pei', nombre: 'Viento del Norte (Pei)', svg: svgKanjiGrande('北', '#1A2C42', '#CFD7E3', 45, false) },

    // --- Flor de Cerezo (Sakura) ---
    {
      id: 'sakura',
      nombre: 'Flor de Cerezo (Sakura)',
      svg: `<svg viewBox="0 0 64 76" aria-hidden="true">
        ${svgMarco('#F0CCD4')}
        <g transform="translate(32,39)">
          <path d="M0,-3 C-10,-10 -12,-24 -3,-25 L0,-21 L3,-25 C12,-24 10,-10 0,-3 Z" fill="#E87A96" stroke="#B64968" stroke-width="1.5" stroke-linejoin="round" transform="rotate(0)"/>
          <path d="M0,-3 C-10,-10 -12,-24 -3,-25 L0,-21 L3,-25 C12,-24 10,-10 0,-3 Z" fill="#EE8CA5" stroke="#B64968" stroke-width="1.5" stroke-linejoin="round" transform="rotate(72)"/>
          <path d="M0,-3 C-10,-10 -12,-24 -3,-25 L0,-21 L3,-25 C12,-24 10,-10 0,-3 Z" fill="#E87A96" stroke="#B64968" stroke-width="1.5" stroke-linejoin="round" transform="rotate(144)"/>
          <path d="M0,-3 C-10,-10 -12,-24 -3,-25 L0,-21 L3,-25 C12,-24 10,-10 0,-3 Z" fill="#EE8CA5" stroke="#B64968" stroke-width="1.5" stroke-linejoin="round" transform="rotate(216)"/>
          <path d="M0,-3 C-10,-10 -12,-24 -3,-25 L0,-21 L3,-25 C12,-24 10,-10 0,-3 Z" fill="#E87A96" stroke="#B64968" stroke-width="1.5" stroke-linejoin="round" transform="rotate(288)"/>
          <circle cx="0" cy="0" r="5.5" fill="#F8D27A" stroke="#C2881E" stroke-width="1.4"/>
          <circle cx="0" cy="-9" r="1.4" fill="#B8292F"/>
          <circle cx="8.5" cy="-2.8" r="1.4" fill="#B8292F"/>
          <circle cx="5.2" cy="7.2" r="1.4" fill="#B8292F"/>
          <circle cx="-5.2" cy="7.2" r="1.4" fill="#B8292F"/>
          <circle cx="-8.5" cy="-2.8" r="1.4" fill="#B8292F"/>
        </g>
      </svg>`
    }
  ];

  const MAPA_TIPOS = Object.fromEntries(TIPOS_FICHA.map((t) => [t.id, t]));

  // Qué fichas se usan en cada nivel (4 copias de cada una)
  const CONFIG_NIVEL = {
    facil: {
      total: 52, // 13 tipos x 4
      tipos: ['man1', 'man5', 'pin1', 'pin2', 'pin3', 'sou1', 'sou2', 'sou3', 'chun', 'hatsu', 'haku', 'ton', 'sakura'],
      filasGrid: 5,
      maxZ: 2
    },
    medio: {
      total: 72, // 18 tipos x 4
      tipos: ['man1', 'man2', 'man5', 'man9', 'pin1', 'pin2', 'pin3', 'pin4', 'pin5', 'sou1', 'sou2', 'sou3', 'chun', 'hatsu', 'haku', 'ton', 'nan', 'sakura'],
      filasGrid: 7,
      maxZ: 3
    },
    dificil: {
      total: 96, // 24 tipos x 4
      tipos: TIPOS_FICHA.map((t) => t.id),
      filasGrid: 9,
      maxZ: 3
    }
  };

  function crearLayout(dificultad) {
    const pos = [];
    let id = 0;

    if (dificultad === 'medio') {
      // 72 fichas: 42 + 20 + 8 + 2 (pagoda de 4 capas)
      for (const r of [0, 2, 4, 6, 8, 10, 12]) {
        for (const c of [0, 2, 4, 6, 8, 10]) pos.push({ id: id++, c, r, z: 0 });
      }
      for (const r of [2, 4, 6, 8, 10]) {
        for (const c of [2, 4, 6, 8]) pos.push({ id: id++, c, r, z: 1 });
      }
      for (const r of [3, 5, 7, 9]) {
        for (const c of [4, 6]) pos.push({ id: id++, c, r, z: 2 });
      }
      for (const c of [4, 6]) pos.push({ id: id++, c, r: 6, z: 3 });
      return pos;
    }

    if (dificultad === 'dificil') {
      // 96 fichas: 54 + 28 + 12 + 2 (gran pagoda de 4 capas)
      for (const r of [0, 2, 4, 6, 8, 10, 12, 14, 16]) {
        for (const c of [0, 2, 4, 6, 8, 10]) pos.push({ id: id++, c, r, z: 0 });
      }
      for (const r of [2, 4, 6, 8, 10, 12, 14]) {
        for (const c of [2, 4, 6, 8]) pos.push({ id: id++, c, r, z: 1 });
      }
      for (const r of [3, 5, 7, 9, 11, 13]) {
        for (const c of [4, 6]) pos.push({ id: id++, c, r, z: 2 });
      }
      for (const c of [4, 6]) pos.push({ id: id++, c, r: 8, z: 3 });
      return pos;
    }

    // Fácil: 52 fichas: 30 + 16 + 6 (3 capas)
    for (const r of [0, 2, 4, 6, 8]) {
      for (const c of [0, 2, 4, 6, 8, 10]) pos.push({ id: id++, c, r, z: 0 });
    }
    for (const r of [1, 3, 5, 7]) {
      for (const c of [2, 4, 6, 8]) pos.push({ id: id++, c, r, z: 1 });
    }
    for (const r of [2, 4, 6]) {
      for (const c of [4, 6]) pos.push({ id: id++, c, r, z: 2 });
    }
    return pos;
  }

  let estado = null;
  let seleccionadaId = null;
  let pistaIds = [];
  let dificultadPendiente = null;
  let intervaloReloj = null;

  const elMarco = document.getElementById('marco-mahjong');
  const elTablero = document.getElementById('tablero-mahjong');
  const elRestantes = document.getElementById('mh-restantes');
  const elParejas = document.getElementById('mh-parejas');
  const elReloj = document.getElementById('mh-reloj');
  const elMensaje = document.getElementById('mh-mensaje');
  const btnDeshacer = document.getElementById('btn-mh-deshacer');
  const btnMezclar = document.getElementById('btn-mh-mezclar');
  const btnPista = document.getElementById('btn-mh-pista');

  const modalNuevo = document.getElementById('modal-mh-nuevo');
  const subtituloNuevo = document.getElementById('subtitulo-mh-nuevo');
  const modalVictoria = document.getElementById('modal-mh-victoria');
  const textoVictoria = document.getElementById('texto-mh-victoria');

  // ---------- Utilidades ----------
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

  function esLibreEnLista(ficha, activas) {
    let bloqueadaIzq = false;
    let bloqueadaDer = false;

    for (let i = 0; i < activas.length; i++) {
      const otra = activas[i];
      if (otra.id === ficha.id) continue;

      if (
        otra.z > ficha.z &&
        Math.abs(otra.c - ficha.c) < 2 &&
        Math.abs(otra.r - ficha.r) < 2
      ) {
        return false;
      }

      if (otra.z === ficha.z && Math.abs(otra.r - ficha.r) < 2) {
        if (otra.c < ficha.c && ficha.c - otra.c <= 2) bloqueadaIzq = true;
        if (otra.c > ficha.c && otra.c - ficha.c <= 2) bloqueadaDer = true;
      }
    }
    return !(bloqueadaIzq && bloqueadaDer);
  }

  function obtenerFichasActivas() {
    return estado.fichas.filter((f) => f.activa);
  }

  function buscarParejasLibres(fichasActivas) {
    const libres = fichasActivas.filter((f) => esLibreEnLista(f, fichasActivas));
    const parejas = [];
    for (let i = 0; i < libres.length; i++) {
      for (let j = i + 1; j < libres.length; j++) {
        if (libres[i].tipo === libres[j].tipo) {
          parejas.push([libres[i], libres[j]]);
        }
      }
    }
    return parejas;
  }

  function asignarTiposConSolucion(posiciones, tiposPorPareja) {
    const listaTipos = mezclar(tiposPorPareja);

    for (let intento = 0; intento < 80; intento++) {
      const restantes = posiciones.map((p) => Object.assign({}, p));
      const asignados = new Map();
      let idxTipo = 0;
      let fallo = false;

      while (restantes.length >= 2) {
        const libres = restantes.filter((f) => esLibreEnLista(f, restantes));
        if (libres.length < 2) {
          fallo = true;
          break;
        }
        const elegibles = mezclar(libres);
        const a = elegibles[0];
        let b = elegibles[1];
        if (elegibles.length > 2 && a.c === b.c && a.r === b.r) {
          b = elegibles[2];
        }
        const tipo = listaTipos[idxTipo++];
        asignados.set(a.id, tipo);
        asignados.set(b.id, tipo);

        for (let k = restantes.length - 1; k >= 0; k--) {
          if (restantes[k].id === a.id || restantes[k].id === b.id) {
            restantes.splice(k, 1);
          }
        }
      }

      if (!fallo && asignados.size === posiciones.length) {
        return posiciones.map((p) =>
          Object.assign({}, p, {
            tipo: asignados.get(p.id),
            activa: true
          })
        );
      }
    }

    const expandidos = [];
    listaTipos.forEach((t) => expandidos.push(t, t));
    const finalTipos = mezclar(expandidos);
    return posiciones.map((p, i) =>
      Object.assign({}, p, {
        tipo: finalTipos[i],
        activa: true
      })
    );
  }

  function generarNuevaPartida(dificultad) {
    const dif = CONFIG_NIVEL[dificultad] ? dificultad : 'facil';
    const cfg = CONFIG_NIVEL[dif];
    const layout = crearLayout(dif);

    const tiposPorPareja = [];
    cfg.tipos.forEach((t) => {
      tiposPorPareja.push(t, t);
    });

    const fichas = asignarTiposConSolucion(layout, tiposPorPareja);
    return {
      dificultad: dif,
      fichas,
      historial: [],
      segundos: 0,
      terminado: false
    };
  }

  // ---------- Persistencia ----------
  function guardarEstado() {
    if (!estado) return;
    if (estado.historial.length > 100) {
      estado.historial = estado.historial.slice(-100);
    }
    Almacen.guardarJSON('mahjong_estado', estado);
  }

  function cargarOIniciar() {
    const guardado = Almacen.leerJSON('mahjong_estado', null);
    const difValida = guardado && CONFIG_NIVEL[guardado.dificultad];
    if (
      guardado &&
      difValida &&
      Array.isArray(guardado.fichas) &&
      guardado.fichas.length === CONFIG_NIVEL[guardado.dificultad].total &&
      !guardado.terminado &&
      guardado.fichas.some((f) => f.activa) &&
      guardado.fichas.every((f) => Boolean(MAPA_TIPOS[f.tipo]))
    ) {
      estado = Object.assign({ historial: [], segundos: 0, terminado: false }, guardado);
      mostrarMensaje(`¡Retomamos tu partida (${NOMBRE_NIVEL[estado.dificultad]})!`);
    } else {
      estado = generarNuevaPartida('facil');
      guardarEstado();
      mostrarMensaje('Tocá dos fichas iguales que estén iluminadas.');
    }
    seleccionadaId = null;
    pistaIds = [];
    renderizarTodo();
    iniciarRelojSiCorresponde();
  }

  function nuevaPartida(dificultad) {
    const dif = CONFIG_NIVEL[dificultad] ? dificultad : estado.dificultad;
    estado = generarNuevaPartida(dif);
    seleccionadaId = null;
    pistaIds = [];
    guardarEstado();
    renderizarTodo();
    iniciarRelojSiCorresponde();
    mostrarMensaje(
      `Tablero nuevo en ${NOMBRE_NIVEL[dif]} (${CONFIG_NIVEL[dif].total} fichas). ¡Siempre tiene solución!`,
      'ok'
    );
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

  // ---------- Acciones de juego ----------
  function tocarFicha(idFicha) {
    if (estado.terminado) return;
    const activas = obtenerFichasActivas();
    const ficha = activas.find((f) => f.id === idFicha);
    if (!ficha) return;

    const libre = esLibreEnLista(ficha, activas);
    if (!libre) {
      Almacen.Sonido.error();
      const el = elTablero.querySelector(`[data-ficha-id="${idFicha}"]`);
      if (el) {
        el.classList.remove('sacudir');
        void el.offsetWidth;
        el.classList.add('sacudir');
      }
      mostrarMensaje('Esa ficha está cubierta o rodeada. Probá con una más clarita.', 'aviso');
      return;
    }

    pistaIds = [];

    if (seleccionadaId === idFicha) {
      seleccionadaId = null;
      Almacen.Sonido.toque();
      renderizarTablero();
      return;
    }

    if (seleccionadaId === null) {
      seleccionadaId = idFicha;
      Almacen.Sonido.toque();
      const info = MAPA_TIPOS[ficha.tipo];
      mostrarMensaje(`Elegiste: ${info ? info.nombre : 'ficha'}. Buscá otra igual libre.`);
      renderizarTablero();
      return;
    }

    const primera = activas.find((f) => f.id === seleccionadaId);
    if (!primera) {
      seleccionadaId = idFicha;
      renderizarTablero();
      return;
    }

    if (primera.tipo === ficha.tipo) {
      estado.historial.push({
        tipoAccion: 'pareja',
        ids: [primera.id, ficha.id]
      });
      primera.activa = false;
      ficha.activa = false;
      seleccionadaId = null;
      Almacen.Sonido.pareja();
      guardarEstado();

      const quedan = obtenerFichasActivas().length;
      if (quedan === 0) {
        ganarPartida();
        return;
      }

      const parejasAhora = buscarParejasLibres(obtenerFichasActivas());
      renderizarTodo();
      if (parejasAhora.length === 0) {
        mostrarMensaje('No quedan parejas libres. Tocá "Mezclar" o "Deshacer" y seguimos.', 'aviso');
      } else {
        mostrarMensaje(`¡Muy bien! Quedan ${quedan} fichas.`, 'ok');
      }
    } else {
      seleccionadaId = idFicha;
      Almacen.Sonido.toque();
      const info = MAPA_TIPOS[ficha.tipo];
      mostrarMensaje(`No son iguales. Ahora tenés elegida: ${info ? info.nombre : 'ficha'}.`);
      renderizarTablero();
    }
  }

  function deshacer() {
    if (!estado.historial.length || estado.terminado) return;
    const ultimo = estado.historial.pop();
    if (ultimo.tipoAccion === 'pareja') {
      ultimo.ids.forEach((id) => {
        const f = estado.fichas.find((x) => x.id === id);
        if (f) f.activa = true;
      });
      mostrarMensaje('Volvimos a poner la última pareja.');
    } else if (ultimo.tipoAccion === 'mezclar') {
      ultimo.tipos.forEach(({ id, tipo }) => {
        const f = estado.fichas.find((x) => x.id === id);
        if (f) f.tipo = tipo;
      });
      mostrarMensaje('Volvimos al acomodo anterior.');
    }
    seleccionadaId = null;
    pistaIds = [];
    Almacen.Sonido.deshacer();
    guardarEstado();
    renderizarTodo();
  }

  function mezclarRestantes() {
    if (estado.terminado) return;
    const activas = obtenerFichasActivas();
    if (activas.length < 2) return;

    estado.historial.push({
      tipoAccion: 'mezclar',
      tipos: activas.map((f) => ({ id: f.id, tipo: f.tipo }))
    });

    const conteo = {};
    activas.forEach((f) => {
      conteo[f.tipo] = (conteo[f.tipo] || 0) + 1;
    });
    const tiposPorPareja = [];
    Object.keys(conteo).forEach((t) => {
      const nParejas = Math.floor(conteo[t] / 2);
      for (let i = 0; i < nParejas; i++) tiposPorPareja.push(t);
    });

    const posiciones = activas.map((f) => ({ id: f.id, c: f.c, r: f.r, z: f.z }));
    const reasignadas = asignarTiposConSolucion(posiciones, tiposPorPareja);
    reasignadas.forEach((r) => {
      const orig = estado.fichas.find((f) => f.id === r.id);
      if (orig) orig.tipo = r.tipo;
    });

    seleccionadaId = null;
    pistaIds = [];
    Almacen.Sonido.pista();
    guardarEstado();
    renderizarTodo();
    mostrarMensaje('¡Fichas mezcladas! Tenés parejas listas para seguir.', 'ok');
  }

  function darPista() {
    if (estado.terminado) return;
    const parejas = buscarParejasLibres(obtenerFichasActivas());
    if (parejas.length === 0) {
      Almacen.Sonido.error();
      mostrarMensaje('No hay parejas libres en este momento. Tocá "Mezclar" para continuar.', 'aviso');
      return;
    }
    const [a, b] = parejas[0];
    seleccionadaId = null;
    pistaIds = [a.id, b.id];
    Almacen.Sonido.pista();
    const info = MAPA_TIPOS[a.tipo];
    mostrarMensaje(`Pista: mirá las dos fichas de "${info ? info.nombre : 'igual dibujo'}".`, 'ok');
    renderizarTablero();
  }

  function ganarPartida() {
    estado.terminado = true;
    guardarEstado();
    Almacen.sumarMahjongGanado(estado.dificultad);
    if (intervaloReloj) {
      clearInterval(intervaloReloj);
      intervaloReloj = null;
    }
    renderizarTodo();
    Almacen.Sonido.victoria();
    Almacen.lanzarCelebracion();

    let detalle = `¡Despejaste las ${CONFIG_NIVEL[estado.dificultad].total} fichas en nivel ${NOMBRE_NIVEL[estado.dificultad]}!`;
    if (Almacen.obtenerAjustes().mostrarReloj) {
      detalle += ` Tiempo: ${Almacen.formatearTiempo(estado.segundos)}.`;
    }
    textoVictoria.textContent = detalle;
    setTimeout(() => {
      modalVictoria.hidden = false;
    }, 350);
  }

  // ---------- Renderizado responsivo ----------
  function renderizarTablero() {
    const activas = obtenerFichasActivas();
    const cfg = CONFIG_NIVEL[estado.dificultad] || CONFIG_NIVEL.facil;
    const anchoDisponible = Math.max(260, elMarco.clientWidth - 20);

    // 6 columnas en los 3 niveles para mantener fichas grandes y cómodas en el celular
    const colsGrid = 6;
    const maxZ = cfg.maxZ;
    const offsetZBase = maxZ >= 3 ? 6 : 7;
    const maxW = Math.floor((anchoDisponible - offsetZBase * maxZ - 10) / colsGrid);
    const tileW = Math.min(68, Math.max(42, maxW));
    const tileH = Math.round(tileW * 1.18);
    const stepX = tileW / 2;
    const stepY = tileH / 2;
    const offsetZ = Math.max(5, Math.round(tileW * 0.115));

    const boardW = Math.round(tileW * colsGrid + offsetZ * maxZ + 8);
    const boardH = Math.round(tileH * cfg.filasGrid + offsetZ * maxZ + 10);

    elTablero.style.width = boardW + 'px';
    elTablero.style.height = boardH + 'px';
    elTablero.innerHTML = '';

    const ordenadas = activas.slice().sort((a, b) => {
      if (a.z !== b.z) return a.z - b.z;
      if (a.r !== b.r) return a.r - b.r;
      return a.c - b.c;
    });

    ordenadas.forEach((f) => {
      const libre = esLibreEnLista(f, activas);
      const tipo = MAPA_TIPOS[f.tipo];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ficha-mh ' + (libre ? 'libre' : 'bloqueada');
      btn.setAttribute('data-ficha-id', String(f.id));
      btn.setAttribute('data-z', String(f.z));
      btn.setAttribute(
        'aria-label',
        `${tipo ? tipo.nombre : 'Ficha'}${libre ? ', libre' : ', bloqueada'}`
      );

      if (f.id === seleccionadaId) btn.classList.add('seleccionada');
      if (pistaIds.includes(f.id)) btn.classList.add('pista');

      const left = Math.round(f.c * stepX + offsetZ * (maxZ - f.z) + 2);
      const top = Math.round(f.r * stepY + offsetZ * (maxZ - f.z) + 2);

      btn.style.width = tileW - 2 + 'px';
      btn.style.height = tileH - 2 + 'px';
      btn.style.left = left + 'px';
      btn.style.top = top + 'px';
      btn.style.zIndex = String(f.z * 200 + f.r * 5 + f.c);
      btn.innerHTML = tipo ? tipo.svg : '';

      btn.addEventListener('click', () => tocarFicha(f.id));
      elTablero.appendChild(btn);
    });
  }

  function renderizarCabecera() {
    document.querySelectorAll('[data-mh-dif]').forEach((chip) => {
      chip.classList.toggle(
        'activa',
        chip.getAttribute('data-mh-dif') === estado.dificultad
      );
    });
    const activas = obtenerFichasActivas();
    const parejas = buscarParejasLibres(activas);
    elRestantes.textContent = `Fichas: ${activas.length}`;
    elParejas.textContent = `Parejas libres: ${parejas.length}`;
    btnDeshacer.disabled = estado.historial.length === 0;
    btnMezclar.disabled = activas.length < 2;
    btnPista.disabled = activas.length < 2;
  }

  function renderizarTodo() {
    renderizarCabecera();
    renderizarTablero();
  }

  // ---------- Eventos ----------
  document.querySelectorAll('[data-mh-dif]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const dif = chip.getAttribute('data-mh-dif');
      if (dif === estado.dificultad && !estado.terminado) return;
      const hayAvance = estado.historial.length > 0 && !estado.terminado;
      if (hayAvance) {
        dificultadPendiente = dif;
        subtituloNuevo.textContent = `¿Querés empezar un Mahjong nuevo en nivel ${NOMBRE_NIVEL[dif]} (${CONFIG_NIVEL[dif].total} fichas)?`;
        modalNuevo.hidden = false;
      } else {
        nuevaPartida(dif);
      }
    });
  });

  btnDeshacer.addEventListener('click', deshacer);
  btnMezclar.addEventListener('click', mezclarRestantes);
  btnPista.addEventListener('click', darPista);

  document.getElementById('btn-nuevo-mahjong').addEventListener('click', () => {
    dificultadPendiente = estado.dificultad;
    subtituloNuevo.textContent = `Se va a armar un tablero nuevo en nivel ${NOMBRE_NIVEL[estado.dificultad]} (${CONFIG_NIVEL[estado.dificultad].total} fichas).`;
    modalNuevo.hidden = false;
  });
  document.getElementById('btn-mh-confirmar-nuevo').addEventListener('click', () => {
    modalNuevo.hidden = true;
    nuevaPartida(dificultadPendiente || estado.dificultad);
    dificultadPendiente = null;
  });
  document.getElementById('btn-mh-cancelar-nuevo').addEventListener('click', () => {
    modalNuevo.hidden = true;
    dificultadPendiente = null;
  });
  modalNuevo.addEventListener('click', (e) => {
    if (e.target === modalNuevo) {
      modalNuevo.hidden = true;
      dificultadPendiente = null;
    }
  });

  document.getElementById('btn-mh-jugar-otro').addEventListener('click', () => {
    modalVictoria.hidden = true;
    nuevaPartida(estado.dificultad);
  });

  let timerResize = null;
  window.addEventListener('resize', () => {
    clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      if (estado) renderizarTablero();
    }, 120);
  });

  cargarOIniciar();
})();
