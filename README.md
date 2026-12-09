# DevHub — Workspace de Productividad del Desarrollador

Un centro de comando y productividad moderno para programadores, estudiantes técnicos y profesionales del desarrollo de software. Usa Supabase para compartir cuentas y datos entre equipos.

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
- **Base de datos y autenticación:** Supabase (Postgres + Auth + Realtime)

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

Configurar GitHub Pages para desplegar mediante **GitHub Actions**. La aplicación se abre en la raíz del sitio (`/dashboard/`); no es necesario agregar `/docs/` a la URL.

## ☁️ Base compartida Supabase

Supabase es necesario para iniciar sesión desde varios equipos y compartir tareas, apuntes, usuarios, áreas y demás datos. El login mantiene el nombre de usuario; internamente se usa una identidad de Supabase sin correo real. Por eso no hay recuperación por email: el administrador restablece contraseñas desde la gestión de usuarios. Todos los usuarios activos comparten el workspace, incluida la bóveda de secretos; el PIN de la bóveda solo bloquea la interfaz y no cifra ni separa los secretos de otros usuarios.

1. Crea un proyecto en Supabase y ejecuta `supabase/migrations/20261209140000_shared_workspace.sql` desde **SQL Editor**.
2. En **Authentication → Users**, crea el primer usuario con el email interno `admin@accounts.devhub.invalid`, confirma el email y define una contraseña segura.
3. En **SQL Editor**, crea su perfil de administrador:

   ```sql
   insert into public.profiles (id, username, full_name, role, area_id)
   select id, 'admin', 'Administrador', 'admin', 'area-general'
   from auth.users
   where email = 'admin@accounts.devhub.invalid'
   on conflict (id) do update
     set username = excluded.username,
         role = 'admin',
         active = true;
   ```

4. Instala y configura [Supabase CLI](https://supabase.com/docs/guides/cli), enlaza el proyecto y publica la función segura de administración:

   ```bash
   supabase login
   supabase link --project-ref TU_PROJECT_REF
   supabase functions deploy manage-users
   ```

   La función usa la clave de servicio desde el entorno protegido de Supabase; nunca la agregues al código ni al frontend.
5. Copia `.env.example` a `.env.local` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los datos de **Project Settings → API**.
6. Agrega esos mismos dos valores como secretos del repositorio de GitHub con los nombres `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. El flujo `Deploy DevHub to GitHub Pages` los utiliza al compilar.
7. Inicia sesión como `admin` en el sitio y crea las demás cuentas desde **Gestión de Usuarios**. Esas cuentas podrán iniciar sesión con su usuario y contraseña en cualquier equipo.

Antes de cambiar a Supabase, exporta un respaldo desde la versión anterior si necesitas conservar sus tareas y apuntes. Luego inicia sesión en la nueva versión e importa el JSON desde **Ajustes**. Por seguridad, los usuarios del respaldo antiguo no se importan: créalos de nuevo para que Supabase administre sus contraseñas.

Si las tareas antiguas siguen guardadas en el navegador de un equipo, inicia sesión en DevHub desde ese equipo y usa **Ajustes → Migrar tareas de este equipo → Importar tareas locales**. Se agregarán las tareas locales que no existan ya en Supabase, sin borrar las tareas compartidas.
