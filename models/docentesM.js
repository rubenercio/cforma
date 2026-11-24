const pool = require('../config/db');

const listar = async () => {
    const sql = 'SELECT * FROM docentes';
    const [resultado] = await pool.execute(sql);
    return resultado;
}

module.exports = { listar };