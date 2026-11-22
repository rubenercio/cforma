const pool = require('../config/db');

const crear = async ({ nombre, email, passwordHash }) => {
    const sql = 'INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)';
    const [resultado] = await pool.execute(sql, [nombre, email, passwordHash]);
    return resultado.insertId;
}

const buscarPorCorreo = async (correo) => {
    const sql = 'SELECT * FROM usuarios WHERE email = ? LIMIT 1';
    const [resultado] = await pool.execute(sql, [correo]);
    return resultado[0];
}

module.exports = { crear, buscarPorCorreo };