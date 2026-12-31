# All Rico Pan — Sitio Web y Catálogo Digital (`v1.1.0`)

Sitio web oficial y catálogo de productos de **All Rico Pan**, panadería y pastelería familiar ubicada en Av. Goycolea 1861, San Ramón, Santiago de Chile (`allricopan.cl`).

El proyecto está construido como una aplicación web estática ligera, optimizada para dispositivos móviles y alimentada dinámicamente mediante archivos JSON, lo que permite actualizar productos, precios, horarios y feriados sin modificar la estructura HTML.

---

## Características principales

* **Catálogo dinámico (`productos.json`):** Renderizado automático de tarjetas con filtros por categoría (*Panadería*, *Pastelería*, *Cafetería*), etiquetas de novedades/agotados y vista ampliada mediante `<dialog>` nativo de HTML5.
* **Indicador de horario en tiempo real y feriados (`negocio.json`):** Cálculo automático en JavaScript según el día y hora local, con soporte para fechas especiales, cierres variables y feriados.
* **Avisos festivos automáticos (`<dialog>`):** Modal informativo con vigencia programada por fecha que se desactiva automáticamente al retomar el horario habitual.
* **Portada con carrusel Ken Burns:** Transición suave en CSS puro con imágenes `.webp` y carga diferida de diapositivas secundarias.
* **SEO y accesibilidad:** Metadatos Open Graph, datos estructurados `Schema.org/Bakery` y paleta ajustada a estándares de contraste WCAG AA.

---

## Estructura del proyecto

```text
All-Rico-Pan-Web/
├── index.html                  # Estructura principal, SEO y modales (<dialog>)
├── LICENSE                     # Licencia MIT para el código fuente
├── README.md                   # Documentación del proyecto
├── data/
│   ├── negocio.json            # Datos del local, enlaces, horarios y feriados
│   └── productos.json          # Base de datos del catálogo de productos
└── assets/
    ├── css/
    │   └── styles.css          # Estilos globales, variables, carrusel y responsive
    ├── js/
    │   ├── main.js             # Menú móvil, scroll, enlaces, reloj y popup festivo
    │   └── catalog.js          # Carga de catálogo, filtros por categoría y modal
    └── imgs/
        ├── favicon.ico         # Ícono del navegador
        ├── hero/               # Banners de portada (1280x720 px .webp)
        ├── logo/               # Logotipos oficiales en .webp
        └── products/           # Fotografías de productos (800x800 px .webp)