const request = require('supertest');
const app = require('../src/index');

describe('API Health Check', () => {
  test('GET /api/health debería retornar status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('Carreras API', () => {
  test('GET /api/carreras debería retornar lista de carreras', async () => {
    const res = await request(app).get('/api/carreras');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('carreras');
    expect(Array.isArray(res.body.carreras)).toBe(true);
  });
});

describe('Materias API', () => {
  test('GET /api/materias debería retornar materias', async () => {
    const res = await request(app).get('/api/materias');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('materias');
  });

  test('GET /api/materias con filtros debería filtrar correctamente', async () => {
    const res = await request(app)
      .get('/api/materias')
      .query({ carrera: 'ciencia_de_datos', turno: 'matutino', semestres: '1' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('materias');
  });
});

describe('Auth API', () => {
  const testUser = {
    email: `test${Date.now()}@test.com`,
    password: 'password123',
    nombre: 'Usuario Test',
    carrera: 'ciencia_de_datos'
  };

  test('POST /api/auth/register debería registrar usuario', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('user');
  });

  test('POST /api/auth/login debería autenticar usuario', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: testUser.password });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  test('POST /api/auth/login con credenciales inválidas debería fallar', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'noexiste@test.com', password: 'wrong' });
    expect(res.statusCode).toBe(401);
  });
});

describe('Horarios API', () => {
  test('GET /api/horarios/datos debería retornar datos de horarios', async () => {
    const res = await request(app)
      .get('/api/horarios/datos')
      .query({ carrera: 'ciencia_de_datos', turno: 'matutino', semestres: '1' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('materias');
    expect(res.body).toHaveProperty('grupos');
    expect(res.body).toHaveProperty('sesiones');
  });
});
