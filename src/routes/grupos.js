const express = require('express');
const { queryAll, queryOne } = require('../database/connection');

const router = express.Router();

// GET /api/grupos - Obtener todos los grupos con filtros
router.get('/', (req, res) => {
  try {
    const { carrera, turno, semestres } = req.query;

    let query = `
      SELECT g.*, m.nombre as materia_nombre, m.semestre, m.turno, m.carrera_id
      FROM grupos g
      JOIN materias m ON g.materia_id = m.id
      WHERE 1=1
    `;
    const params = [];

    if (carrera) {
      query += ' AND m.carrera_id = ?';
      params.push(carrera);
    }

    if (turno) {
      query += ' AND m.turno = ?';
      params.push(turno);
    }

    if (semestres) {
      const semList = semestres.split(',').map(Number);
      query += ` AND m.semestre IN (${semList.map(() => '?').join(',')})`;
      params.push(...semList);
    }

    query += ' ORDER BY m.semestre, m.nombre, g.numero';

    const grupos = queryAll(query, params);
    res.json({ grupos });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener grupos' });
  }
});

// GET /api/grupos/:id - Obtener grupo por ID con sus sesiones
router.get('/:id', (req, res) => {
  try {
    const grupo = queryOne(`
      SELECT g.*, m.nombre as materia_nombre, m.semestre, m.turno
      FROM grupos g
      JOIN materias m ON g.materia_id = m.id
      WHERE g.id = ?
    `, [req.params.id]);

    if (!grupo) {
      return res.status(404).json({ error: 'Grupo no encontrado' });
    }

    const sesiones = queryAll('SELECT * FROM sesiones WHERE grupo_id = ?', [req.params.id]);

    res.json({ 
      grupo: {
        ...grupo,
        sesiones
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener grupo' });
  }
});

// GET /api/grupos/:id/sesiones - Obtener sesiones de un grupo
router.get('/:id/sesiones', (req, res) => {
  try {
    const sesiones = queryAll('SELECT * FROM sesiones WHERE grupo_id = ?', [req.params.id]);
    res.json({ sesiones });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener sesiones' });
  }
});

module.exports = router;
