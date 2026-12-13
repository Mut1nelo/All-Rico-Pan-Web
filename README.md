# All Rico Pan — Sitio Web y Catálogo Digital

Sitio web oficial y catálogo de productos de **All Rico Pan**, panadería y pastelería familiar ubicada en Av. Goycolea 1861, San Ramón, Santiago de Chile.

El proyecto está construido como una aplicación web estática ligera, optimizada para dispositivos móviles y alimentada dinámicamente mediante archivos JSON, lo que permite actualizar productos, precios y horarios sin modificar la estructura HTML.

---

## Características principales

* **Catálogo dinámico (`productos.json`):** Renderizado automático de tarjetas con filtros por categoría (*Panadería*, *Pastelería*, *Cafetería*), etiquetas de novedades y vista ampliada mediante `<dialog>` nativo de HTML5.
* **Indicador de horario en tiempo real (`negocio.json`):** Cálculo automático en JavaScript según el día y hora local para mostrar si el local se encuentra **Abierto** o **Cerrado**.
* **Portada con carrusel Ken Burns:** Transición suave en CSS puro con imágenes optimizadas en formato `.webp`.
* **Diseño responsivo y ligero:** Grilla adaptable (2 columnas en móviles), sin dependencias externas pesadas y preparado para despliegue directo en GitHub Pages con dominio `.cl`.

---

## Estructura del proyecto

```text
All-Rico-Pan-Web/
├── index.html                  # Estructura principal y modal de detalle
├── LICENSE                     # Licencia MIT para el código fuente
├── README.md                   # Documentación del proyecto
├── data/
│   ├── negocio.json            # Datos del local, enlaces y horarios por día
│   └── productos.json          # Base de datos del catálogo de productos
└── assets/
    ├── css/
    │   └── styles.css          # Estilos globales, variables, carrusel y responsive
    ├── js/
    │   ├── main.js             # Menú móvil, scroll suave, enlaces y reloj de horario
    │   └── catalog.js          # Carga de catálogo, filtros por categoría y modal
    └── imgs/
        ├── favicon.ico         # Ícono del navegador
        ├── hero/               # Banners de portada (1280x720 px .webp)
        ├── logo/               # Logotipos oficiales en .webp
        └── productos/          # Fotografías de productos (800x800 px .webp)
