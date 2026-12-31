/* =====================================================
   Registro del Service Worker y botón de instalación PWA
   ===================================================== */

(function () {
  let eventoInstalacion = null;

  function registrarSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      return;
    }
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js')
        .then((reg) => {
          // Si hay una versión nueva, la detecta en segundo plano
          if (reg.update) reg.update().catch(() => {});
        })
        .catch(() => {
          // Silencioso para no molestar a la usuaria
        });
    });
  }

  function esIOS() {
    const ua = navigator.userAgent || '';
    return /iphone|ipad|ipod/i.test(ua);
  }

  function estaInstalada() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function configurarBotonInstalar() {
    const cajaInstalar = document.getElementById('caja-instalar');
    const btnInstalar = document.getElementById('btn-instalar');
    const textoInstalar = document.getElementById('texto-instalar');
    const btnCerrar = document.getElementById('btn-cerrar-instalar');

    if (!cajaInstalar) return;
    if (estaInstalada()) {
      cajaInstalar.hidden = true;
      return;
    }

    let ocultoPorUsuaria = false;
    try {
      ocultoPorUsuaria = sessionStorage.getItem('ocultar_instalar') === '1';
    } catch (e) {}

    if (btnCerrar) {
      btnCerrar.addEventListener('click', () => {
        cajaInstalar.hidden = true;
        try {
          sessionStorage.setItem('ocultar_instalar', '1');
        } catch (e) {}
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      eventoInstalacion = e;
      if (!ocultoPorUsuaria) {
        cajaInstalar.hidden = false;
        if (textoInstalar) {
          textoInstalar.textContent =
            'Podés guardarlo en la pantalla de tu celular para abrirlo a pantalla completa, incluso sin internet.';
        }
        if (btnInstalar) btnInstalar.hidden = false;
      }
    });

    if (btnInstalar) {
      btnInstalar.addEventListener('click', async () => {
        if (!eventoInstalacion) return;
        eventoInstalacion.prompt();
        try {
          await eventoInstalacion.userChoice;
        } catch (e) {}
        eventoInstalacion = null;
        cajaInstalar.hidden = true;
      });
    }

    window.addEventListener('appinstalled', () => {
      cajaInstalar.hidden = true;
      eventoInstalacion = null;
    });

    // En iPhone/iPad Safari no existe beforeinstallprompt: mostramos una guía amable
    if (esIOS() && !ocultoPorUsuaria) {
      cajaInstalar.hidden = false;
      if (btnInstalar) btnInstalar.hidden = true;
      if (textoInstalar) {
        textoInstalar.innerHTML =
          'Para tenerlo en tu iPhone: tocá el botón <strong>Compartir</strong> y elegí <strong>"Agregar a inicio"</strong>.';
      }
    }
  }

  registrarSW();
  document.addEventListener('DOMContentLoaded', configurarBotonInstalar);
})();
