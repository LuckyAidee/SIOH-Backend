const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'sioh.db');

let db = null;

// Inicializar base de datos
const initDb = async () => {
  if (db) return db;
  
  const SQL = await initSqlJs();
  
  // Cargar BD existente o crear nueva
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }
  
  return db;
};

// Guardar BD a disco
const saveDb = () => {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
};

// Obtener instancia de BD
const getDb = () => {
  if (!db) throw new Error('Base de datos no inicializada. Llama initDb() primero.');
  return db;
};

// Helper para ejecutar query y obtener resultados como objetos
const queryAll = (sql, params = []) => {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
};

// Helper para obtener un solo resultado
const queryOne = (sql, params = []) => {
  const results = queryAll(sql, params);
  return results[0] || null;
};

// Helper para ejecutar INSERT/UPDATE/DELETE
const run = (sql, params = []) => {
  db.run(sql, params);
  saveDb();
  return { lastInsertRowid: db.exec("SELECT last_insert_rowid()")[0]?.values[0][0] || 0 };
};

// Helper para ejecutar múltiples statements
const exec = (sql) => {
  db.exec(sql);
  saveDb();
};

module.exports = {
  initDb,
  getDb,
  saveDb,
  queryAll,
  queryOne,
  run,
  exec
};
