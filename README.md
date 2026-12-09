# DevHub — Workspace de Productividad del Desarrollador

Un centro de comando y productividad local, moderno y offline-first diseñado específicamente para programadores, estudiantes técnicos y profesionales del desarrollo de software.

Desarrollado con **React 19**, **TypeScript**, **Vite** y **Tailwind CSS v4**.

---

## 🎯 Cobertura de Requerimientos (Épicas y HU)

### Épica 1: Gestión de Labores Diarias (Kanban y Captura Rápida)
- **HU-01: Captura Rápida (Inbox)**
  - Cuadro de texto de acceso permanente en la cabecera que guarda notas e ideas al presionar `Enter`.
  - Bandeja de entrada sin fricción ni categorías obligatorias.
  - Conversión en 1 clic a **Tarea Kanban** o **Apunte Técnico**.
- **HU-02: Tablero Kanban de Tareas**
  - Columnas de estado: *Por hacer*, *En progreso* y *Terminado*.
  - Creación con título, descripción, prioridad (*Alta, Media, Baja*) y etiquetas personalizadas (*#Bug, #Feature, #Estudio*).
  - Movimiento dual: **Drag & Drop** interactivo y selector de estado directo en cada tarjeta.
  - Trazabilidad de fechas de creación y finalización con animación de confeti al terminar 🎉.
- **HU-03: Vinculación Cruzada**
  - Buscador integrado en el modal de tarea para enlazar apuntes o queries ya creados.
  - Acceso directo con 1 clic al recurso enlazado en su vista correspondiente.

### Épica 2: Base de Conocimiento (Apuntes y Errores)
- **HU-04: Creación de Apuntes con Soporte Markdown**
  - Renderizado en tiempo real con sintaxis Markdown completa y resaltado de código en múltiples lenguajes (`js`, `ts`, `sql`, `python`, `bash`, `json`).
  - Barra de herramientas rápida para títulos, negritas, listas y snippets.
  - Autoguardado debounced en tiempo real + botón manual de guardado con confirmación visual (Toast).
- **HU-05: Bitácora de Errores (Mi StackOverflow)**
  - Formulario estructurado con 3 campos clave: *Mensaje de error exacto*, *Causa del problema* y *Solución aplicada*.
  - Sincronización automática a Markdown y asignación de etiqueta `#Error`.
- **HU-06: Buscador Global Instantáneo (Ctrl + K)**
  - Command palette accesible con `Ctrl + K` o `Cmd + K`.
  - Búsqueda reactiva en tiempo real sobre tareas, apuntes, errores y queries.
  - Navegación ágil por teclado (`↑`, `↓`, `Enter`, `Esc`).

### Épica 3: Herramientas Técnicas (Queries, Servicios y Secretos)
- **HU-07: Biblioteca de Queries SQL y Comandos**
  - Tarjetas clasificadas por motor/herramienta (*PostgreSQL, MySQL, SQLite, Git, Docker, Linux, MongoDB*).
  - Botón de un clic para **Copiar al portapapeles** con aviso visual *"¡Copiado!"*.
  - Filtrado por motor y buscador por texto.
- **HU-08: Catálogo y Monitor de Servicios (Endpoints)**
  - Registro de APIs con método HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), URL, cabeceras personalizadas y cuerpo JSON.
  - Botón **Probar** que ejecuta la petición HTTP en vivo, mide la latencia en milisegundos y muestra el código de estado HTTP y la respuesta formateada con resaltado.
- **HU-09: Bóveda de Variables de Entorno (.env)**
  - Credenciales protegidas por PIN maestro de sesión (por defecto `1234`).
  - Valores enmascarados por defecto (`••••••••`).
  - Revelación individual, copia con 1 clic y exportador a archivo `.env`.

### Épica 4: Métricas, Hábitos y Progreso Diario
- **HU-10: Temporizador de Enfoque (Pomodoro)**
  - Modos preconfigurados: 25 min trabajo, 5 min descanso corto, 15 min descanso largo.
  - Vinculación opcional con la tarea activa.
  - Suma automática de minutos a las métricas del día al completar cada ciclo.
- **HU-11: Registro de Cierre Diario (Daily Standup)**
  - Formulario con 3 preguntas de reflexión: *¿Qué logré hoy?*, *¿Qué aprendí nuevo?* y *¿Qué me bloqueó?*.
  - Selector de fecha con historial retrospectivo.
- **HU-12: Dashboard de Métricas y Racha**
  - Contador de **Racha actual** de días consecutivos con actividad.
  - Gráfico de barras interactivo con tareas finalizadas en los últimos 7 días.
  - Contador de horas y minutos de estudio/programación acumuladas en la semana.

### Épica 5: Sistema y Respaldo
- **HU-13: Exportación e Importación de Respaldo**
  - Descarga de respaldo completo en archivo `.json` con timestamp.
  - Restauración de copias de seguridad desde archivo local.
  - Resumen detallado de elementos almacenados y opción de restablecimiento.

---

## 🛠️ Tecnologías Utilizadas

- **Framework:** React 19 + TypeScript
- **Bundler & Dev Server:** Vite
- **Estilos:** Tailwind CSS v4 + `@tailwindcss/vite`
- **Iconografía:** Lucide React
- **Markdown & Sintaxis:** `react-markdown`, `remark-gfm`, `rehype-highlight`, `highlight.js` (tema Atom One Dark)
- **Efectos:** `canvas-confetti`
- **Almacenamiento:** LocalStorage con arquitectura extensible para IndexedDB

---

## 💻 Puesta en Marcha

1. Clonar el repositorio o ingresar a la carpeta:
```bash
cd proyecto
```

2. Instalar dependencias:
```bash
npm install
```

3. Iniciar el servidor de desarrollo:
```bash
npm run dev
```

4. Abrir en el navegador:
```
http://localhost:5173/
```

## 🚀 Publicación en GitHub Pages

Generar la versión estática con:

```bash
npm run build:docs
```

Configurar GitHub Pages para publicar desde la carpeta `/docs` de la rama. Si Pages sirve la raíz del repositorio, `.nojekyll` permite publicar también los archivos de `docs/` e `index.html` redirige al build cuando la app fuente no puede montarse.
