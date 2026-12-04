## 1. Validaciones de campos (tres capas)

La misma regla se aplica en tres lugares: Angular mejora la experiencia, el backend es la barrera real (el cliente se puede saltar) y PostgreSQL protege los datos aunque falle el backend.

| Campo | Regla | Angular | Backend | PostgreSQL |
|---|---|---|---|---|
| `documento` | Obligatorio, no vacío tras `trim`, máx. 30, único | `required`, `noVacio`, `maxLength(30)` | `validar()`: vacío / > 30 | `NOT NULL`, `VARCHAR(30)`, `uq_estudiantes_documento`, `ck_est_documento` |
| `nombres` | Obligatorio, no vacío, máx. 100 | `required`, `noVacio`, `maxLength(100)` | `validar()` | `NOT NULL`, `VARCHAR(100)`, `ck_est_nombres` |
| `apellidos` | Obligatorio, no vacío, máx. 100 | igual | `validar()` | `NOT NULL`, `VARCHAR(100)`, `ck_est_apellidos` |
| `correo` | Obligatorio, formato, máx. 150, único, minúsculas | `required`, `pattern(EMAIL_RE)`, `maxLength(150)` | `validar()`: `EMAIL_RE`, `toLowerCase()` | `NOT NULL`, `uq_estudiantes_correo`, `ck_est_correo_fmt`, `ck_est_correo_min` |
| `id` (ruta) | Entero 1 – 2147483647 | n/a | `leerId()` → 400 | `INTEGER` |

**Correo electrónico.** Expresión del frontend y del backend: `^[^\s@]+@[^\s@]+\.[^\s@]+$` (algo, arroba, dominio, punto, extensión; sin espacios). La base de datos usa una regla equivalente en `ck_est_correo_fmt`. Se normaliza a minúsculas para que `A@x.com` y `a@x.com` no cuenten como correos distintos.

**Documento.** Texto libre de hasta 30 caracteres (no se limita a dígitos porque algunos documentos incluyen letras). No puede ser solo espacios.

**Duplicados.** Los garantiza PostgreSQL con `UNIQUE`; el backend no hace un `SELECT` previo (evita condiciones de carrera). Cuando el `INSERT`/`UPDATE` falla con el código `23505`, el manejador de errores revisa el nombre de la restricción (`uq_estudiantes_documento` o `uq_estudiantes_correo`) y responde `409` indicando el campo. Angular muestra ese mensaje bajo el campo.

**Identificadores.** `leerId()` convierte `req.params.id` a número y exige entero entre 1 y 2147483647; si no, responde `400`. Un id válido que no existe responde `404`.

## 2. Autenticación con JWT

- **Emisión:** `POST /api/auth/login` busca al usuario por correo, compara la contraseña con `bcrypt.compare` y, si coincide, firma un token con `jwt.sign`.
- **Contenido del token:** `sub` (id del usuario), `correo`, `iat` y `exp`. No contiene contraseñas.
- **Algoritmo y secreto:** HS256 con `JWT_SECRET` (variable de entorno, largo y aleatorio). El servidor no arranca si falta.
- **Duración:** `JWT_EXPIRES_IN` (por defecto `1h`).
- **Credenciales incorrectas:** siempre `401 { "error": "Credenciales inválidas." }`, sin revelar si falló el correo o la contraseña. Si el correo no existe, se compara contra un hash falso para que el tiempo de respuesta sea similar.
- **Cierre de sesión:** como el servidor no guarda sesiones, el cierre consiste en que Angular borre el token de `localStorage` y redirija al login.

## 3. Middleware de autenticación y protección de rutas

**Backend.** En `app.js`: `app.use('/api/estudiantes', requireAuth, estudiantesRoutes)`. `requireAuth` exige `Authorization: Bearer <token>`, verifica firma y expiración con `jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] })` y deja el payload en `req.user`. Fijar el algoritmo evita aceptar tokens firmados con otro. Cualquier fallo responde `401`. `cors` va antes que `requireAuth` para que la petición preflight `OPTIONS` (que no lleva token) no sea rechazada.

**Frontend.** `authGuard` impide abrir `/`, `/estudiantes`, `/estudiantes/nuevo` y `/estudiantes/:id/editar` sin un token vigente (redirige a `/login`). `authInterceptor` añade el encabezado `Authorization` solo a las peticiones dirigidas a la API propia y, ante un `401` (excepto en el login), cierra la sesión. Los `403` se muestran con un mensaje de permisos. Leer el `exp` del token en Angular solo sirve para no mostrar pantallas con un token vencido; la decisión de seguridad la toma siempre el backend.

## 4. Consultas parametrizadas

Todo valor que viene del usuario se envía como parámetro (`$1`, `$2`, …) en un arreglo separado: PostgreSQL lo trata como dato y nunca como SQL, lo que evita la inyección SQL.

```js
pool.query('SELECT ... FROM usuarios WHERE correo = $1', [correo]);
pool.query('INSERT INTO estudiantes (documento, nombres, apellidos, correo) VALUES ($1,$2,$3,$4) RETURNING ...', [...]);
pool.query('UPDATE estudiantes SET documento=$1, nombres=$2, apellidos=$3, correo=$4 WHERE id_estudiante=$5 RETURNING ...', [...]);
pool.query('DELETE FROM estudiantes WHERE id_estudiante = $1', [id]);
```

La única interpolación en texto SQL es la constante `COLUMNAS` (lista fija de columnas escrita en el código, no un dato del usuario). Regla de revisión: ninguna consulta debe concatenar ni interpolar `req.body`, `req.params` ni `req.query`.

## 5. Contraseñas

Se guardan como hash bcrypt (`bcryptjs`, costo 10) en `password_hash`; nunca en texto plano. El hash incluye la "sal". Para verificar se usa `bcrypt.compare`, no se descifra. El script `crear-usuario.js` es la única vía para crear usuarios.

## 6. Manejo de errores

Un middleware de errores central (al final de `app.js`, con firma de cuatro parámetros) traduce los fallos conocidos: JSON mal formado → `400`; `23505` (UNIQUE) → `409`; `23514` / `23502` (CHECK / NOT NULL) → `400`; cualquier otro → `500` con mensaje genérico y el detalle solo en el log del servidor. Con Express 5 los errores de funciones `async` llegan a este middleware sin `try/catch`. Las respuestas no exponen contraseñas, trazas ni cadenas de conexión.

## 7. Otras medidas

- Secretos y cadena de conexión solo en `.env`, ignorado por Git; `.env.example` no contiene valores reales.
- CORS limitado al origen del frontend (`CORS_ORIGIN`).
- Row Level Security activado en las tablas de Supabase para que su API automática no las exponga.

## 8. Limitaciones de seguridad (declarar en la sustentación)

Token en `localStorage`; `rejectUnauthorized: false` en SSL; sin límite de intentos de login; sin roles (todo usuario autenticado puede ejecutar todo el CRUD).