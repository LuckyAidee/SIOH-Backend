const { initDb, exec, run, getDb } = require('./connection');
const initDatabase = require('./init');
const fs = require('fs');
const path = require('path');

// Carreras
const CARRERAS = [
  { id: 'biotecnologia', nombre: 'Ingeniería Biotecnológica', abreviatura: 'IBT' },
  { id: 'ciencia_de_datos', nombre: 'Licenciatura en Ciencia de Datos', abreviatura: 'LCD' },
  { id: 'inteligencia_artificial', nombre: 'Ingeniería en Inteligencia Artificial', abreviatura: 'IIA' },
  { id: 'sistemas_automotrices', nombre: 'Ingeniería en Sistemas Automotrices', abreviatura: 'ISA' },
  { id: 'ingenieria_transporte', nombre: 'Ingeniería en Transporte', abreviatura: 'IT' },
  { id: 'ingenieria_industrial', nombre: 'Ingeniería Industrial', abreviatura: 'II' },
];

const seedDatabase = async () => {
  console.log('🌱 Poblando base de datos...');

  // Inicializar tablas
  await initDatabase();

  const db = getDb();

  // Limpiar datos existentes
  exec('DELETE FROM sesiones');
  exec('DELETE FROM grupos');
  exec('DELETE FROM materias');
  exec('DELETE FROM carreras');

  // Insertar carreras
  CARRERAS.forEach(c => {
    run('INSERT OR REPLACE INTO carreras (id, nombre, abreviatura) VALUES (?, ?, ?)', [c.id, c.nombre, c.abreviatura]);
  });
  console.log(`✅ ${CARRERAS.length} carreras insertadas`);

  // Leer JSON de horarios
  const horariosPath = path.join(__dirname, '../../../sioh-app/src/data/horarios.json');
  
  if (!fs.existsSync(horariosPath)) {
    console.error('❌ No se encontró el archivo horarios.json');
    console.log('   Buscando en:', horariosPath);
    return;
  }

  const data = JSON.parse(fs.readFileSync(horariosPath, 'utf-8'));
  const horarios = data.horarios;

  let materiasCount = 0;
  let gruposCount = 0;
  let sesionesCount = 0;
  const materiasSet = new Set();

  // Procesar cada carrera
  for (const [carreraId, semestres] of Object.entries(horarios)) {
    // Procesar cada clave de semestre/turno
    for (const [semTurnoKey, grupos] of Object.entries(semestres)) {
      // Parsear clave: "turno_matutino_semestre_1" -> turno: matutino, semestre: 1
      const match = semTurnoKey.match(/turno_(\w+)_semestre_(\d+)/);
      if (!match) continue;

      const turno = match[1]; // matutino o vespertino
      const semestre = parseInt(match[2]);

      // Procesar cada grupo
      for (const grupo of grupos) {
        const asignatura = grupo.asignatura;
        const materiaId = `${carreraId}_${turno}_${semestre}_${asignatura.replace(/\s+/g, '_').toLowerCase()}`;
        
        // Insertar materia si no existe
        if (!materiasSet.has(materiaId)) {
          const codigo = asignatura.substring(0, 3).toUpperCase() + semestre;
          run('INSERT OR REPLACE INTO materias (id, nombre, codigo, carrera_id, semestre, turno) VALUES (?, ?, ?, ?, ?, ?)',
            [materiaId, asignatura, codigo, carreraId, semestre, turno]);
          materiasSet.add(materiaId);
          materiasCount++;
        }

        // Insertar grupo
        const grupoNumero = parseInt(grupo.grupo.match(/\d+/)?.[0] || '1');
        const grupoId = `${materiaId}_${grupo.grupo}`;
        run('INSERT OR REPLACE INTO grupos (id, numero, materia_id, profesor) VALUES (?, ?, ?, ?)',
          [grupoId, grupoNumero, materiaId, grupo.profesor]);
        gruposCount++;

        // Insertar sesiones
        const diasMap = {
          'lun': 'Lunes',
          'mar': 'Martes', 
          'mie': 'Miércoles',
          'jue': 'Jueves',
          'vie': 'Viernes'
        };

        for (const [diaAbrev, horario] of Object.entries(grupo.horarios)) {
          const [horaInicio, horaFin] = horario.split('-');
          const sesionId = `${grupoId}_${diaAbrev}`;
          run('INSERT OR REPLACE INTO sesiones (id, grupo_id, dia, hora_inicio, hora_fin, salon, edificio) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [sesionId, grupoId, diasMap[diaAbrev] || diaAbrev, horaInicio, horaFin, grupo.salon, grupo.edificio]);
          sesionesCount++;
        }
      }
    }
  }

  console.log(`✅ ${materiasCount} materias insertadas`);
  console.log(`✅ ${gruposCount} grupos insertados`);
  console.log(`✅ ${sesionesCount} sesiones insertadas`);
  console.log('🎉 Base de datos poblada correctamente');
};

// Ejecutar si se llama directamente
if (require.main === module) {
  seedDatabase().catch(console.error);
}

module.exports = seedDatabase;
