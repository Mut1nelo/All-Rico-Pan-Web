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
            if (!href || href === '#' || href === '#!') return;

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

    // 3. Cargar datos del negocio y estado Abierto / Cerrado
    cargarDatosNegocio();
});

async function cargarDatosNegocio() {
    try {
        const respuesta = await fetch('data/negocio.json');
        if (!respuesta.ok) throw new Error('No se pudo cargar negocio.json');
        const negocio = await respuesta.json();

        actualizarEstadoHorario(negocio.horarios);
        configurarEnlacesContacto(negocio);
    } catch (error) {
        console.error('Error cargando datos del negocio:', error);
    }
}

function actualizarEstadoHorario(horarios) {
    const badge = document.getElementById('estado-local');
    if (!badge || !horarios) return;

    const ahora = new Date();
    const diaHoy = ahora.getDay();
    const horarioHoy = horarios[String(diaHoy)];

    if (!horarioHoy || !horarioHoy.abre || !horarioHoy.cierra) {
        badge.textContent = 'Cerrado hoy';
        badge.className = 'badge-estado cerrado';
        return;
    }

    const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
    const [horaAbre, minAbre] = horarioHoy.abre.split(':').map(Number);
    const [horaCierra, minCierra] = horarioHoy.cierra.split(':').map(Number);

    const minutosApertura = horaAbre * 60 + minAbre;
    const minutosCierre = horaCierra * 60 + minCierra;

    if (minutosActuales >= minutosApertura && minutosActuales < minutosCierre) {
        badge.textContent = `Abierto ahora · Cierra a las ${horarioHoy.cierra}`;
        badge.className = 'badge-estado abierto';
    } else if (minutosActuales < minutosApertura) {
        badge.textContent = `Cerrado · Abre hoy a las ${horarioHoy.abre}`;
        badge.className = 'badge-estado cerrado';
    } else {
        const diaManana = String((diaHoy + 1) % 7);
        const horarioManana = horarios[diaManana];
        const textoApertura = horarioManana?.abre ? `mañana a las ${horarioManana.abre}` : 'pronto';
        badge.textContent = `Cerrado · Abre ${textoApertura}`;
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