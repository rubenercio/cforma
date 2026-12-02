const pool = require('../config/db');

const crear = async ({ nombre, email, passwordHash }) => {
    const sql = 'INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)';
    const [resultado] = await pool.execute(sql, [nombre, email, passwordHash]);
    return resultado.insertId;
}

const editar = async ({ nombre, email, password, rol, activo, id }) => {
    const sql = 'UPDATE usuarios SET nombre = ?, email = ?, password = COALESCE(?, password), rol = ?, activo = ? WHERE id_usuario = ?';
    const [resultado] = await pool.execute(sql, [nombre, email, password, rol, activo, id]);
    return resultado.affectedRows;
}

const buscarPorId = async (id) => {
    const [resultado] = await pool.execute(`SELECT * FROM usuarios WHERE id_usuario = ?`, [id]);
    return resultado[0];
}

const buscarPorCorreo = async (correo) => {
    const sql = 'SELECT * FROM usuarios WHERE email = ? LIMIT 1';
    const [resultado] = await pool.execute(sql, [correo]);
    return resultado[0];
}

const listar = async () => {
    const sql = `SELECT id_usuario, nombre, email, rol, fecha_registro, activo FROM usuarios`;
    const [resultado] = await pool.execute(sql);
    return resultado;
}

const eliminar = async (id) => {
    const [resultado] = await pool.execute(`UPDATE usuarios SET activo = 0 WHERE id_usuario = ? AND activo = 1`, [id]);
    return resultado.affectedRows;
}

const reactivar = async (id) => {
    const [res] = await pool.execute(`UPDATE usuarios SET activo = 1 WHERE id_usuario = ? AND activo = 0`, [id]);
    return res.affectedRows;
}

module.exports = { crear, editar, buscarPorId, buscarPorCorreo, listar, eliminar, reactivar };