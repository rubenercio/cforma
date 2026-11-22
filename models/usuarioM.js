const pool = require('../config/db');

const crear = async ({ nombre, email, passwordHash }) => {
    const sql = 'INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)';
    const [resultado] = await pool.execute(sql, [nombre, email, passwordHash]);
    return resultado.insertId;
}

module.exports = { crear };