const { initDb, exec } = require('./connection');

// Crear tablas
const initDatabase = async () => {
  console.log('📦 Inicializando base de datos...');

  await initDb();

  // Tabla de usuarios
  exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      nombre TEXT NOT NULL,
      carrera_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla de carreras
  exec(`
    CREATE TABLE IF NOT EXISTS carreras (
      id TEXT PRIMARY KEY,
      nombre TEXT NOT NULL,
      abreviatura TEXT NOT NULL
    )
  `);

  // Tabla de materias
  exec(`
    CREATE TABLE IF NOT EXISTS materias (
      id TEXT PRIMARY KEY,
      nombre TEXT NOT NULL,
      codigo TEXT NOT NULL,
      carrera_id TEXT NOT NULL,
      semestre INTEGER NOT NULL,
      turno TEXT NOT NULL
    )
  `);

  // Tabla de grupos
  exec(`
    CREATE TABLE IF NOT EXISTS grupos (
      id TEXT PRIMARY KEY,
      numero INTEGER NOT NULL,
      materia_id TEXT NOT NULL,
      profesor TEXT
    )
  `);

  // Tabla de sesiones de clase
  exec(`
    CREATE TABLE IF NOT EXISTS sesiones (
      id TEXT PRIMARY KEY,
      grupo_id TEXT NOT NULL,
      dia TEXT NOT NULL,
      hora_inicio TEXT NOT NULL,
      hora_fin TEXT NOT NULL,
      salon TEXT,
      edificio TEXT
    )
  `);

  // Tabla de horarios guardados por usuario
  exec(`
    CREATE TABLE IF NOT EXISTS horarios_guardados (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      grupos_json TEXT NOT NULL,
      puntuacion INTEGER DEFAULT 0,
      horas_muertas INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla de configuración del usuario
  exec(`
    CREATE TABLE IF NOT EXISTS configuraciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER UNIQUE NOT NULL,
      turno TEXT,
      tipo_estudiante TEXT DEFAULT 'regular',
      semestres_json TEXT,
      permite_ambos_turnos INTEGER DEFAULT 0
    )
  `);

  console.log('✅ Base de datos inicializada correctamente');
};

// Ejecutar si se llama directamente
if (require.main === module) {
  initDatabase().catch(console.error);
}

module.exports = initDatabase;
