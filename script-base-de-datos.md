-- =====================================================================
-- AulaTrack - Script SQL reproducible
-- Motor: PostgreSQL (Supabase)
--
-- NOTA SOBRE "LA BASE DE DATOS aulatrack":
--   * En Supabase la base de datos se llama "postgres" y no se crean otras.
--     El proyecto de Supabase se llama "aulatrack" y cumple ese papel.
--   * Si usas PostgreSQL LOCAL, ejecuta primero (fuera de este script,
--     conectado a la base "postgres"):
--         CREATE DATABASE aulatrack;
--     y luego conéctate a "aulatrack" y ejecuta el resto de este archivo.
--
-- ADVERTENCIA: los DROP TABLE borran los datos existentes.
-- =====================================================================

DROP TABLE IF EXISTS estudiantes;
DROP TABLE IF EXISTS usuarios;

-- ---------------------------------------------------------------------
-- Tabla usuarios: cuentas autorizadas para iniciar sesión
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
  id_usuario     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  correo         VARCHAR(150) NOT NULL,
  password_hash  VARCHAR(100) NOT NULL,           -- hash bcrypt (60 caracteres)
  nombre         VARCHAR(100) NOT NULL,
  fecha_registro TIMESTAMPTZ  NOT NULL DEFAULT now(),
  CONSTRAINT uq_usuarios_correo     UNIQUE (correo),
  CONSTRAINT ck_usuarios_correo_min CHECK (correo = lower(correo))
);

-- ---------------------------------------------------------------------
-- Tabla estudiantes: registros administrados mediante el CRUD
-- ---------------------------------------------------------------------
CREATE TABLE estudiantes (
  id_estudiante  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  documento      VARCHAR(30)  NOT NULL,
  nombres        VARCHAR(100) NOT NULL,
  apellidos      VARCHAR(100) NOT NULL,
  correo         VARCHAR(150) NOT NULL,
  fecha_registro TIMESTAMPTZ  NOT NULL DEFAULT now(),
  CONSTRAINT uq_estudiantes_documento UNIQUE (documento),
  CONSTRAINT uq_estudiantes_correo    UNIQUE (correo),
  CONSTRAINT ck_est_documento  CHECK (length(trim(documento)) > 0),
  CONSTRAINT ck_est_nombres    CHECK (length(trim(nombres))   > 0),
  CONSTRAINT ck_est_apellidos  CHECK (length(trim(apellidos)) > 0),
  CONSTRAINT ck_est_correo_fmt CHECK (correo ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  CONSTRAINT ck_est_correo_min CHECK (correo = lower(correo))
);

-- Índices: PostgreSQL crea automáticamente un índice único por cada
-- PRIMARY KEY y UNIQUE (usuarios_pkey, uq_usuarios_correo, estudiantes_pkey,
-- uq_estudiantes_documento, uq_estudiantes_correo). No se definen otros.
-- No hay claves foráneas: las dos tablas son independientes (ver
-- docs/diseno_base_datos.docx).

-- ---------------------------------------------------------------------
-- Seguridad en Supabase: la API automática (Data API) no debe poder leer
-- estas tablas. Con RLS activado y sin políticas no devuelve nada. El
-- backend se conecta con el rol postgres, que no se ve afectado.
-- (En PostgreSQL local esta instrucción es inofensiva.)
-- ---------------------------------------------------------------------
ALTER TABLE usuarios    ENABLE ROW LEVEL SECURITY;
ALTER TABLE estudiantes ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------
-- Datos ficticios de prueba
-- El usuario administrador NO se inserta aquí porque requiere un hash
-- bcrypt. Créalo con:  node backend/src/scripts/crear-usuario.js <correo> <clave> "<nombre>"
-- ---------------------------------------------------------------------
INSERT INTO estudiantes (documento, nombres, apellidos, correo) VALUES
 ('1001001001', 'Laura Camila',  'Gómez Ruiz',   'laura.gomez@ejemplo.com'),
 ('1001001002', 'Andrés Felipe', 'Marín Soto',   'andres.marin@ejemplo.com'),
 ('1001001003', 'Valentina',     'Ortiz Pérez',  'valentina.ortiz@ejemplo.com'),
 ('1001001004', 'Juan David',    'Castro Núñez', 'juan.castro@ejemplo.com');