const express = require('express');
const { queryAll, queryOne } = require('../database/connection');

const router = express.Router();

// GET /api/materias - Obtener materias filtradas
router.get('/', (req, res) => {
  try {
    const { carrera, turno, semestres } = req.query;

    let query = 'SELECT * FROM materias WHERE 1=1';
    const params = [];

    if (carrera) {
      query += ' AND carrera_id = ?';
      params.push(carrera);
    }

    if (turno) {
      query += ' AND turno = ?';
      params.push(turno);
    }

    if (semestres) {
      const semList = semestres.split(',').map(Number);
      query += ` AND semestre IN (${semList.map(() => '?').join(',')})`;
      params.push(...semList);
    }

    query += ' ORDER BY semestre, nombre';

    const materias = queryAll(query, params);
    res.json({ materias });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener materias' });
  }
});

// GET /api/materias/:id - Obtener materia por ID
router.get('/:id', (req, res) => {
  try {
    const materia = queryOne('SELECT * FROM materias WHERE id = ?', [req.params.id]);
    
    if (!materia) {
      return res.status(404).json({ error: 'Materia no encontrada' });
    }

    res.json({ materia });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener materia' });
  }
});

// GET /api/materias/:id/grupos - Obtener grupos de una materia con sus sesiones
router.get('/:id/grupos', (req, res) => {
  try {
    const grupos = queryAll('SELECT * FROM grupos WHERE materia_id = ?', [req.params.id]);

    // Obtener sesiones para cada grupo
    const gruposConSesiones = grupos.map(g => {
      const sesiones = queryAll('SELECT * FROM sesiones WHERE grupo_id = ?', [g.id]);
      return {
        ...g,
        sesiones: sesiones.map(s => ({
          id: s.id,
          dia: s.dia,
          horaInicio: s.hora_inicio,
          horaFin: s.hora_fin,
          salon: s.salon,
          edificio: s.edificio
        }))
      };
    });

    res.json({ grupos: gruposConSesiones });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener grupos' });
  }
});

module.exports = router;
