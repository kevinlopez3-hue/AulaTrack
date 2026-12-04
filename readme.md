# AulaTrack — Gestión de estudiantes

Proyecto integrador de **TS5C4 – Programación Web** (Tecnología en Desarrollo de Software, Universidad Tecnológica de Pereira). Docente: Juliana Gómez Osorio.

AulaTrack es una aplicación web individual en la que un usuario autorizado inicia sesión y administra registros de estudiantes. La información se guarda en PostgreSQL (alojado en Supabase), una API REST con Node.js y Express expone las operaciones y Angular ofrece la interfaz.

## Objetivo

Construir una aplicación web con autenticación JWT y operaciones CRUD sobre estudiantes, integrando PostgreSQL, Node.js, Express y Angular, con validaciones, protección de rutas, manejo de errores, pruebas y documentación.

## Funcionalidades

- Inicio y cierre de sesión con correo y contraseña (JWT firmado, contraseñas con hash bcrypt).
- Rutas de la API y de la interfaz protegidas: sin sesión válida no se accede al CRUD.
- CRUD de estudiantes: crear, listar, consultar por id, actualizar y eliminar (con confirmación).
- Validación de campos en Angular, en el backend y en PostgreSQL (obligatoriedad, unicidad y formato de correo).
- Mensajes de carga, éxito, error y listado vacío; diseño adaptable a pantallas estrechas.
- Persistencia real en PostgreSQL (no se usan arreglos locales ni almacenamiento del navegador para los datos).

## Tecnologías

| Capa | Tecnología |
|---|---|
| Base de datos | PostgreSQL gestionado por Supabase (solo como servidor de base de datos) |
| Backend | Node.js, Express, `pg`, `jsonwebtoken`, `bcryptjs`, `dotenv`, `cors`, `nodemon` |
| Frontend | Angular (componentes standalone) + TypeScript, `HttpClient`, formularios reactivos |
| Pruebas | Postman |
| Control de versiones | Git y GitHub |

### Versiones 

| Herramienta | Versión | Cómo obtenerla |
|---|---|---|
| Node.js | `v22.15.0` (reportada en la ejecución del proyecto) | `node -v` |
| npm | _completar_ | `npm -v` |
| Angular CLI / Angular | _completar_ | `ng version` |
| TypeScript | _completar_ | `ng version` |
| Express | _completar (se espera 5.x)_ | `cd backend && npm ls express` |
| pg, bcryptjs, jsonwebtoken, cors, dotenv | _completar_ | `cd backend && npm ls --depth=0` |
| nodemon | `3.1.14` (reportada) | `cd backend && npm ls nodemon` |
| PostgreSQL (Supabase) | _completar_ | `SELECT version();` en el SQL Editor |

> Compatibilidad: antes de instalar Angular, verifica en <https://angular.dev/reference/versions> el rango de Node.js que exige la versión elegida y compáralo con `node -v`.

## Requisitos previos

- Node.js y npm (versión compatible con Angular).
- Git.
- Angular CLI: `npm install -g @angular/cli`.
- Una cuenta gratuita en <https://supabase.com>.
- Postman (para las pruebas de la API) y Visual Studio Code (recomendado).

## Estructura de carpetas

```
AulaTrack/
├── backend/
│   ├── src/
│   │   ├── config/database.js
│   │   ├── controllers/{auth,estudiantes}.controller.js
│   │   ├── middlewares/{auth,error}.middleware.js
│   │   ├── routes/{auth,estudiantes}.routes.js
│   │   ├── scripts/crear-usuario.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   └── src/app/{models,services,interceptors,guards,pages,utils}/
├── database/aulatrack.sql
├── docs/            (diseño de BD, informe técnico, sustentación, endpoints, validaciones, pruebas)
├── evidencias/      (capturas organizadas por tema)
├── .env.example
├── .gitignore
└── README.md
```

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd AulaTrack
```

### 2. Crear la base de datos en Supabase

1. Crea un proyecto llamado **aulatrack** (región cercana; contraseña de base de datos solo con letras y números).
2. En el panel abre **SQL Editor**, pega el contenido de `database/aulatrack.sql` y pulsa **Run**.
3. Verifica en **Table Editor** que existen las tablas `usuarios` y `estudiantes` (esta última con 4 registros de prueba).
4. Pulsa **Connect**, elige **Session pooler** y copia la cadena de conexión.

> En Supabase la base se llama `postgres`; el proyecto `aulatrack` cumple el papel de la base de datos del trabajo. Para PostgreSQL local, ver el encabezado de `database/aulatrack.sql`.

### 3. Configurar variables de entorno

```bash
cd backend
copy .env.example .env        # en macOS/Linux: cp .env.example .env
```

Edita `backend/.env`:

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor (3000 por defecto) |
| `DATABASE_URL` | Cadena del **Session pooler** de Supabase con tu contraseña real |
| `DB_SSL` | `true` para Supabase; `false` para PostgreSQL local |
| `JWT_SECRET` | Secreto largo y aleatorio (ver comando en `.env.example`) |
| `JWT_EXPIRES_IN` | Duración del token, por ejemplo `1h` |
| `CORS_ORIGIN` | URL del frontend, `http://localhost:4200` |

### 4. Instalar dependencias y ejecutar el backend

```bash
cd backend
npm install
node src/scripts/crear-usuario.js admin@aulatrack.com <TU_CLAVE> "Administrador"
npm run dev
```

Debe imprimir `Conectado a Supabase (PostgreSQL)` y `API en http://localhost:3000`. Comprobación rápida: <http://localhost:3000/api/health> devuelve `{"status":"ok",...}`.

### 5. Instalar dependencias y ejecutar el frontend

En otra terminal:

```bash
cd frontend
npm install
ng serve
```

Abre <http://localhost:4200> e inicia sesión con el usuario creado en el paso 4.

### Orden de arranque

1. Proyecto de Supabase activo (no pausado). 2. Backend (`npm run dev`). 3. Frontend (`ng serve`).

## Cómo probar el sistema

1. **Interfaz:** inicia sesión, crea, edita y elimina un estudiante y verifica los cambios en **Table Editor** de Supabase.
2. **API con Postman:** importa la colección exportada en `docs/postman/` (si la incluiste), ejecuta primero *Login* (guarda el token en el entorno) y luego las peticiones de *Estudiantes*.
3. **Matriz de pruebas:** ejecuta los casos de `docs/matriz_pruebas.md` y registra el resultado real de cada uno.
4. **Evidencias:** guarda las capturas siguiendo `evidencias/README.md`.

## Documentación

| Documento | Contenido |
|---|---|
| `docs/diseno_base_datos.docx` | Modelo de datos, tablas, restricciones e índices |
| `docs/informe_tecnico.docx` | Informe técnico completo |
| `docs/sustentacion_aulatrack.docx` | Guion y preguntas para la sustentación |
| `docs/endpoints.md` | Documentación de la API |
| `docs/validaciones_seguridad.md` | Validaciones y medidas de seguridad |
| `docs/matriz_pruebas.md` | Matriz de pruebas |
| `docs/auditoria_requisitos.md` | Lista de verificación frente a la guía |

## Limitaciones conocidas

- El token JWT se guarda en `localStorage` (legible por JavaScript; riesgo ante XSS). Una cookie `HttpOnly` sería más segura pero amplía el alcance.
- La conexión SSL usa `rejectUnauthorized: false` (cifra pero no valida el certificado del servidor).
- No hay límite de intentos de inicio de sesión, roles, paginación ni registro público de usuarios.
- No se incluye el campo opcional `estado` en `estudiantes`.
- En el plan gratuito de Supabase el proyecto se pausa por inactividad; hay que reanudarlo desde el panel.