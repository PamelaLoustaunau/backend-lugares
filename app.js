import express from 'express';
import 'dotenv/config';
import pool from './db/conexion.js';

const app = express();
const PUERTO = Number(process.env.PORT) || 3000;

app.use(express.static('images'));
app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// Obtener todos los lugares disponibles
app.get('/lugares', async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT id, titulo, imagen_src, imagen_alt, lat, lon
       FROM lugares
       ORDER BY id ASC`
    );
    res.status(200).json({ lugares: resultado.rows });
  } catch (error) {
    console.error('Error al obtener lugares:', error);
    res.status(500).json({ mensaje: 'Error al obtener los lugares.' });
  }
});

// Crear un nuevo usuario con nombre único
app.post('/usuarios', async (req, res) => {
  const nombreLimpio =
    typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : '';

  if (!nombreLimpio) {
    return res
      .status(400)
      .json({ mensaje: 'Ingresá un nombre de usuario válido.' });
  }

  try {
    const existente = await pool.query(
      `SELECT id, nombre
       FROM usuarios
       WHERE LOWER(nombre) = LOWER($1)`,
      [nombreLimpio]
    );

    if (existente.rows.length > 0) {
      return res.status(409).json({
        mensaje: 'Nombre de usuario existente, elegí otro.',
      });
    }

    const resultado = await pool.query(
      `INSERT INTO usuarios (nombre)
       VALUES ($1)
       RETURNING id, nombre`,
      [nombreLimpio]
    );

    res.status(201).json({ usuario: resultado.rows[0] });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({ mensaje: 'Error al crear el usuario.' });
  }
});

// Eliminar un usuario (sus favoritos se borran en cascada en PostgreSQL)
app.delete('/usuarios/:usuarioId', async (req, res) => {
  const usuarioId = Number(req.params.usuarioId);

  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    return res.status(400).json({ mensaje: 'ID de usuario inválido.' });
  }

  try {
    const resultado = await pool.query(
      `DELETE FROM usuarios
       WHERE id = $1
       RETURNING id, nombre`,
      [usuarioId]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado.' });
    }

    res.status(200).json({
      mensaje: 'Usuario eliminado correctamente.',
      usuario: resultado.rows[0],
    });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({ mensaje: 'Error al eliminar el usuario.' });
  }
});

// Obtener todos los usuarios
app.get('/usuarios', async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT id, nombre
       FROM usuarios
       ORDER BY id ASC`
    );
    res.status(200).json({ usuarios: resultado.rows });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ mensaje: 'Error al obtener los usuarios.' });
  }
});

// Obtener los lugares favoritos de un usuario
app.get('/usuarios/:usuarioId/favoritos', async (req, res) => {
  const usuarioId = Number(req.params.usuarioId);

  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    return res.status(400).json({ mensaje: 'ID de usuario inválido.' });
  }

  try {
    const resultado = await pool.query(
      `SELECT l.id, l.titulo, l.imagen_src, l.imagen_alt, l.lat, l.lon
       FROM favoritos_usuario f
       INNER JOIN lugares l ON l.id = f.lugar_id
       WHERE f.usuario_id = $1`,
      [usuarioId]
    );
    res.status(200).json({ lugares: resultado.rows });
  } catch (error) {
    console.error('Error al obtener favoritos del usuario:', error);
    res
      .status(500)
      .json({ mensaje: 'Error al obtener los lugares favoritos del usuario.' });
  }
});

// Agregar un lugar a favoritos de un usuario
app.post('/usuarios/:usuarioId/favoritos', async (req, res) => {
  const usuarioId = Number(req.params.usuarioId);
  const { lugarId } = req.body;

  if (!Number.isInteger(usuarioId) || usuarioId <= 0 || !lugarId) {
    return res
      .status(400)
      .json({ mensaje: 'Datos inválidos para agregar a favoritos.' });
  }

  try {
    await pool.query(
      `INSERT INTO favoritos_usuario (usuario_id, lugar_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [usuarioId, lugarId]
    );
    res.status(201).json({ mensaje: 'Lugar agregado a favoritos.' });
  } catch (error) {
    console.error('Error al agregar favorito:', error);
    res
      .status(500)
      .json({ mensaje: 'Error al agregar el lugar a favoritos.' });
  }
});

// Quitar un lugar de favoritos de un usuario
app.delete('/usuarios/:usuarioId/favoritos/:lugarId', async (req, res) => {
  const usuarioId = Number(req.params.usuarioId);
  const { lugarId } = req.params;

  if (!Number.isInteger(usuarioId) || usuarioId <= 0 || !lugarId) {
    return res
      .status(400)
      .json({ mensaje: 'Datos inválidos para quitar de favoritos.' });
  }

  try {
    await pool.query(
      `DELETE FROM favoritos_usuario
       WHERE usuario_id = $1 AND lugar_id = $2`,
      [usuarioId, lugarId]
    );
    res.status(200).json({ mensaje: 'Lugar quitado de favoritos.' });
  } catch (error) {
    console.error('Error al quitar favorito:', error);
    res
      .status(500)
      .json({ mensaje: 'Error al quitar el lugar de favoritos.' });
  }
});

// 404
app.use((req, res) => {
  res.status(404).json({ mensaje: '404 - Recurso no encontrado' });
});

app.listen(PUERTO, () => {
  console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});