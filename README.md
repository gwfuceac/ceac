✅ TaskFlow
Gestor de tareas con persistencia local, filtros, estadísticas y prioridades

Construido con HTML, CSS y JavaScript puro — sin frameworks ni dependencias.

Ver demo · Reportar un issue

📋 Tabla de contenidos
Sobre el proyecto
Características
Tecnologías utilizadas
Estructura del proyecto
Instalación y uso local
Despliegue en Vercel
Accesibilidad
Decisiones técnicas
Roadmap
Autoría
🎯 Sobre el proyecto
TaskFlow es una aplicación de gestión de tareas (to-do app) que permite crear, completar, editar, eliminar, filtrar y reordenar tareas. Los datos se almacenan en el navegador mediante LocalStorage, por lo que las tareas persisten entre sesiones sin necesidad de backend ni base de datos.

El proyecto fue desarrollado como ejercicio práctico para afianzar el flujo completo de desarrollo front-end: planificación, maquetación semántica, diseño responsive con variables CSS, lógica con JavaScript vanilla, persistencia de datos, accesibilidad y despliegue continuo.

✨ Características
Funcionalidad	Descripción
➕ Crear tareas	Formulario con validación, límite de 120 caracteres y selección de prioridad (alta / media / baja)
✔️ Completar tareas	Checkbox accesible; las completadas se muestran tachadas
✏️ Editar en línea	Edición directa sobre la tarjeta con Enter para confirmar y Escape para cancelar
🗑️ Eliminar tareas	Botón por tarea con animación de salida, y acción global «limpiar completadas»
🔍 Filtros	Ver todas, pendientes o completadas; el filtro activo se recuerda entre sesiones
📊 Estadísticas	Total, pendientes, completadas y barra de progreso — actualizadas en tiempo real
🔺 Prioridades	Cada tarea muestra una insignia de prioridad codificada por color
↕️ Drag & drop	Reordena tareas arrastrándolas (también funciona en táctil)
💾 Persistencia	Guardado automático en LocalStorage con control de errores
🌓 Modo oscuro	Se adapta automáticamente a la preferencia del sistema (prefers-color-scheme)
📱 Responsive	Diseño con Flexbox/Grid y media queries; el panel de estadísticas pasa arriba en móvil
🛠 Tecnologías utilizadas
HTML5 CSS3 JavaScript LocalStorage Vercel

HTML5 semántico — header, form, aside, ul, etiquetas label asociadas
CSS3 moderno — variables personalizadas, Flexbox, Grid, media queries, animaciones y estados hover/focus-visible
JavaScript (ES6+, vanilla) — manipulación del DOM, delegación de eventos, módulo IIFE, crypto.randomUUID()
Web Storage API — persistencia con localStorage (JSON serializado)
📁 Estructura del proyecto
taskflow/
├── index.html      # Estructura semántica + estilos + lógica (app autocontenida)
├── README.md       # Este archivo
└── .gitignore      # Exclusiones de Git
💡 El código está deliberadamente en un único archivo para maximizar la portabilidad. Una evolución natural sería separar styles.css y app.js (ver Roadmap).

🚀 Instalación y uso local
# 1. Clona el repositorio
git clone https://github.com/TU_USUARIO/taskflow.git
cd taskflow

# 2. Ábrelo en tu navegador
# Opción A: doble clic en index.html
# Opción B: sirve la carpeta (recomendado)
npx serve .
No requiere instalación de dependencias ni pasos de build.

▲ Despliegue en Vercel
Sube el repositorio a GitHub (git remote add origin … y git push -u origin main).
Entra en vercel.com e inicia sesión con GitHub.
Pulsa «Add New → Project» y selecciona el repositorio.
Vercel detecta automáticamente un sitio estático: no configures framework ni build.
Pulsa Deploy. Cada push a la rama principal generará un nuevo despliegue automático.
♿ Accesibilidad
Navegación completa por teclado: anillo de foco visible (focus-visible) en todos los controles interactivos.
Atajo de teclado / para saltar al formulario desde cualquier punto de la página.
Etiquetas aria-label descriptivas en checkbox, botones de editar/eliminar/arrastrar (incluyen el texto de la tarea para lectores de pantalla).
Botones de filtro con aria-pressed que refleja el filtro activo.
Región aria-live para el contador de tareas y aria-label en la barra de progreso.
Contraste de color cuidado tanto en tema claro como oscuro.
🧠 Decisiones técnicas
¿Por qué vanilla JS? El objetivo pedagógico era dominar la manipulación del DOM y la gestión de estado sin la capa de abstracción de un framework. El estado vive en un único array tasks y toda la UI se deriva de él mediante un patrón state → render sencillo.

¿Por qué LocalStorage? Es sincrónico, universal y suficiente para datos personales de bajo volumen (~5 MB). El código encapsula la lectura/escritura en funciones con try/catch para degradar con elegancia (por ejemplo, en modo incógnito o con la cuota llena) sin romper la app.

IDs únicos: se generan con crypto.randomUUID() cuando está disponible, con un fallback determinista (timestamp + aleatorio) para entornos antiguos.

Seguridad del renderizado: el texto introducido por el usuario siempre pasa por una función de escapado (esc()) antes de inyectarse en el HTML, evitando XSS.

Drag & drop: se usa la API nativa de HTML5 (draggable + eventos dragstart/dragover/drop) sobre una representación visual fija (⠿), lo que permite arrastrar desde el asa sin interferir con los demás controles y funciona en pantallas táctiles gracias a touch-action: none.

🗺 Roadmap
 Separar el código en styles.css y app.js (separación de responsabilidades)
 Migrar el diseño a Tailwind CSS
 Fechas de vencimiento y ordenación por fecha o prioridad
 Exportar/importar tareas en JSON
 Sincronización multi-dispositivo (IndexedDB + backend opcional)
 Tests unitarios de la lógica de estado con Vitest
👤 Autoría
Desarrollado por [Tu Nombre] · @tu-usuario

Licencia: MIT

Hecho con ❤️, HTML y JavaScript puro
