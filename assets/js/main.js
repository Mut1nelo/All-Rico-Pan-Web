window.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('nav');
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');

    // 1. Menú móvil (hamburguesa)
    navToggle?.addEventListener('click', () => {
        navLinks?.classList.toggle('active');
    });

    // Cerrar menú móvil si se hace clic fuera de él
    document.addEventListener('click', (e) => {
        if (nav && !nav.contains(e.target)) {
            navLinks?.classList.remove('active');
        }
    });

    // 2. Scroll suave compensando la altura de la barra fija
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || !href.startsWith('#') || href === '#' || href === '#!') return;

            const target = document.querySelector(href);
            if (!target) return;

            e.preventDefault();

            const navHeight = nav ? nav.getBoundingClientRect().height : 0;
            const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 12;

            window.scrollTo({
                top: Math.max(0, top),
                behavior: 'smooth'
            });

            navLinks?.classList.remove('active');
        });
    });

    cargarSlidesDiferidos();

    // 3. Cargar datos del negocio y estado Abierto / Cerrado
    cargarDatosNegocio();
    configurarPopupFestivo();
});

function cargarSlidesDiferidos() {
    const slidesDiferidos = document.querySelectorAll('.hero-slide[data-bg]');
    if (!slidesDiferidos.length) return;

    setTimeout(() => {
        slidesDiferidos.forEach(slide => {
            const url = slide.dataset.bg;
            if (url) {
                slide.style.backgroundImage = `url('${url}')`;
                slide.removeAttribute('data-bg');
            }
        });
    }, 2000);
}

function obtenerFechaLocalISO(fecha = new Date()) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

function configurarPopupFestivo() {
    const modal = document.getElementById('aviso-festivo-modal');
    if (!modal) return;

    const btnCerrar = document.getElementById('aviso-cerrar');
    const btnEntendido = document.getElementById('aviso-entendido');

    const cerrarModal = () => {
        modal.close();
        sessionStorage.setItem('aviso_ano_nuevo_2027_visto', 'true');
    };

    btnCerrar?.addEventListener('click', cerrarModal);
    btnEntendido?.addEventListener('click', cerrarModal);

    modal.addEventListener('click', (e) => {
        const rect = modal.getBoundingClientRect();
        const clicFuera = (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
        );
        if (clicFuera) cerrarModal();
    });

    const hoyISO = obtenerFechaLocalISO();
    const fechasActivas = ['2026-12-31', '2027-01-01'];
    const yaVistoEnSesion = sessionStorage.getItem('aviso_ano_nuevo_2027_visto') === 'true';

    if (fechasActivas.includes(hoyISO) && !yaVistoEnSesion) {
        modal.showModal();
    }
}

async function cargarDatosNegocio() {
    try {
        const respuesta = await fetch('data/negocio.json');
        if (!respuesta.ok) throw new Error('No se pudo cargar negocio.json');
        const negocio = await respuesta.json();

        actualizarEstadoHorario(negocio.horarios, negocio.feriados);
        configurarEnlacesContacto(negocio);
    } catch (error) {
        console.error('Error cargando datos del negocio:', error);
    }
}

function convertirAMinutos(horaTexto) {
    const [horas, minutos] = horaTexto.split(':').map(Number);
    return horas * 60 + minutos;
}

function actualizarEstadoHorario(horarios, feriados = {}) {
    const badge = document.getElementById('estado-local');
    if (!badge || !horarios) return;

    const ahora = new Date();
    const hoyISO = obtenerFechaLocalISO(ahora);
    const diaHoy = ahora.getDay();
    const reglaEspecial = feriados?.[hoyISO];

    if (reglaEspecial?.cerrado) {
        badge.textContent = reglaEspecial.mensajeCerrado || 'Cerrado hoy por feriado';
        badge.className = 'badge-estado cerrado';
        return;
    }

    const horarioHoy = reglaEspecial || horarios[String(diaHoy)];

    if (!horarioHoy || !horarioHoy.abre || !horarioHoy.cierra) {
        badge.textContent = 'Cerrado hoy';
        badge.className = 'badge-estado cerrado';
        return;
    }

    const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
    const minutosApertura = convertirAMinutos(horarioHoy.abre);
    const minutosCierre = convertirAMinutos(horarioHoy.cierra);
    const minutosVariable = reglaEspecial?.horaCierreVariable
        ? convertirAMinutos(reglaEspecial.horaCierreVariable)
        : null;

    if (minutosVariable !== null && minutosActuales >= minutosVariable && minutosActuales < minutosCierre) {
        badge.textContent = reglaEspecial.mensajeVariable || `Horario especial · Podemos cerrar desde las ${reglaEspecial.horaCierreVariable}`;
        badge.className = 'badge-estado especial';
    } else if (minutosActuales >= minutosApertura && minutosActuales < minutosCierre) {
        badge.textContent = reglaEspecial?.mensajeAbierto
            || `Abierto ahora · Cierra a las ${horarioHoy.cierra}`;
        badge.className = 'badge-estado abierto';
    } else if (minutosActuales < minutosApertura) {
        badge.textContent = `Cerrado · Abre hoy a las ${horarioHoy.abre}`;
        badge.className = 'badge-estado cerrado';
    } else {
        const manana = new Date(ahora);
        manana.setDate(ahora.getDate() + 1);
        const mananaISO = obtenerFechaLocalISO(manana);
        const reglaManana = feriados?.[mananaISO];

        if (reglaManana?.cerrado) {
            badge.textContent = 'Cerrado · Mañana cerrado por feriado';
        } else {
            const diaManana = String(manana.getDay());
            const horarioManana = reglaManana || horarios[diaManana];
            const textoApertura = horarioManana?.abre ? `mañana a las ${horarioManana.abre}` : 'pronto';
            badge.textContent = `Cerrado · Abre ${textoApertura}`;
        }
        badge.className = 'badge-estado cerrado';
    }
}

function configurarEnlacesContacto(negocio) {
    document.querySelectorAll('[data-link="maps"]').forEach(el => {
        if (negocio.mapsUrl) el.href = negocio.mapsUrl;
    });

    document.querySelectorAll('[data-link="instagram"]').forEach(el => {
        if (negocio.instagram) el.href = negocio.instagram;
    });

    document.querySelectorAll('[data-link="facebook"]').forEach(el => {
        if (negocio.facebook) el.href = negocio.facebook;
    });

    const btnWhatsapp = document.getElementById('btn-whatsapp');
    if (btnWhatsapp) {
        if (negocio.whatsapp && negocio.whatsapp.trim() !== '') {
            const numeroLimpio = negocio.whatsapp.replace(/\D/g, '');
            btnWhatsapp.href = `https://wa.me/${numeroLimpio}?text=${encodeURIComponent('Hola All Rico Pan, quisiera hacer una consulta.')}`;
            btnWhatsapp.style.display = 'inline-flex';
        } else {
            btnWhatsapp.style.display = 'none';
        }
    }
}