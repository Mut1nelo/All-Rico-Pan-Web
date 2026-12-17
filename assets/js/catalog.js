let todosLosProductos = [];
const LIMITE_INICIAL = 8;
let mostrandoTodos = false;
let listaActual = [];

window.addEventListener('DOMContentLoaded', () => {
    cargarCatalogo();
    configurarModal();
    configurarBotonVerMas();
});

async function cargarCatalogo() {
    const galeria = document.getElementById('gallery');
    if (!galeria) return;

    try {
        const respuesta = await fetch('data/productos.json');
        if (!respuesta.ok) throw new Error('No se pudo cargar productos.json');
        todosLosProductos = await respuesta.json();
        listaActual = todosLosProductos;

        renderizarFiltros(todosLosProductos);
        renderizarProductos(listaActual);
    } catch (error) {
        console.error('Error al cargar el catálogo:', error);
        galeria.innerHTML = '<p>No pudimos cargar los productos en este momento.</p>';
    }
}

function formatearPrecio(valor) {
    return '$' + Number(valor).toLocaleString('es-CL');
}

function renderizarFiltros(productos) {
    const contenedorFiltros = document.getElementById('filtros-categorias');
    if (!contenedorFiltros) return;

    const categorias = ['Todos', ...new Set(productos.map(p => p.categoria))];

    contenedorFiltros.innerHTML = categorias.map((cat, index) => `
        <button 
            type="button" 
            class="btn-filtro ${index === 0 ? 'activo' : ''}" 
            data-categoria="${cat}">
            ${cat}
        </button>
    `).join('');

    contenedorFiltros.querySelectorAll('.btn-filtro').forEach(boton => {
        boton.addEventListener('click', () => {
            contenedorFiltros.querySelectorAll('.btn-filtro').forEach(b => b.classList.remove('activo'));
            boton.classList.add('activo');

            const catSeleccionada = boton.dataset.categoria;
            const filtrados = catSeleccionada === 'Todos'
                ? todosLosProductos
                : todosLosProductos.filter(p => p.categoria === catSeleccionada);

            mostrandoTodos = false;
            listaActual = filtrados;
            renderizarProductos(listaActual);
        });
    });
}

function configurarBotonVerMas() {
    const btnVerMas = document.getElementById('btn-ver-mas');
    if (!btnVerMas) return;

    btnVerMas.addEventListener('click', () => {
        mostrandoTodos = !mostrandoTodos;
        renderizarProductos(listaActual);

        if (!mostrandoTodos) {
            document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' });
        }
    });
}

function renderizarProductos(lista) {
    const galeria = document.getElementById('gallery');
    if (!galeria) return;

    const aMostrar = mostrandoTodos ? lista : lista.slice(0, LIMITE_INICIAL);

    galeria.innerHTML = aMostrar.map(prod => `
        <article class="product card" data-id="${prod.id}" tabindex="0" role="button" aria-label="Ver detalle de ${prod.nombre}">
            ${prod.nuevo ? '<span class="badge-nuevo">Nuevo</span>' : ''}
            <img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy">
            <h3>${prod.nombre}</h3>
            <p class="precio">${formatearPrecio(prod.precio)} <small>${prod.unidad || ''}</small></p>
            <span class="ver-detalle">Ver detalle +</span>
        </article>
    `).join('');

    // Abrir modal al hacer clic o presionar Enter sobre una tarjeta
    galeria.querySelectorAll('.product').forEach(tarjeta => {
        const abrir = () => {
            const producto = todosLosProductos.find(p => p.id === tarjeta.dataset.id);
            if (producto) abrirModalProducto(producto);
        };

        tarjeta.addEventListener('click', abrir);
        tarjeta.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                abrir();
            }
        });
    });

    // Mostrar u ocultar el botón "Ver más / Ver menos"
    const btnVerMas = document.getElementById('btn-ver-mas');
    if (btnVerMas) {
        if (lista.length > LIMITE_INICIAL) {
            btnVerMas.hidden = false;
            btnVerMas.textContent = mostrandoTodos
                ? 'Ver menos'
                : `Ver más productos (${lista.length - LIMITE_INICIAL} más)`;
        } else {
            btnVerMas.hidden = true;
        }
    }
}

function abrirModalProducto(producto) {
    const modal = document.getElementById('producto-modal');
    if (!modal) return;

    document.getElementById('modal-img').src = producto.imagen;
    document.getElementById('modal-img').alt = producto.nombre;
    document.getElementById('modal-categoria').textContent = producto.categoria;
    document.getElementById('modal-titulo').textContent = producto.nombre;
    document.getElementById('modal-precio').textContent = `${formatearPrecio(producto.precio)} ${producto.unidad || ''}`;
    document.getElementById('modal-descripcion').textContent = producto.descripcion;

    const badgeNuevo = document.getElementById('modal-nuevo');
    if (badgeNuevo) {
        badgeNuevo.style.display = producto.nuevo ? 'inline-block' : 'none';
    }

    modal.showModal();
}

function configurarModal() {
    const modal = document.getElementById('producto-modal');
    const btnCerrar = document.getElementById('modal-cerrar');
    if (!modal) return;

    btnCerrar?.addEventListener('click', () => modal.close());

    // Cerrar al tocar fuera del cuadro (en el fondo oscuro)
    modal.addEventListener('click', (e) => {
        const rect = modal.getBoundingClientRect();
        const clicFuera = (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
        );
        if (clicFuera) modal.close();
    });
}

// Plantilla de productos JSON (lo pongo aquí porque no me permite hacer comentarios en JSON):
//    {
//    "id": "id_producto",
//    "nombre": "nombre del producto",
//    "categoria": "categoría del producto",
//    "precio": 0,
//    "unidad": "c/u, kg, etc.",
//    "descripcion": "Pan tradicional para todos los días...",
//    "imagen": "assets/imgs/img-proto.webp", // imagen default
//    "nuevo": false
//  }