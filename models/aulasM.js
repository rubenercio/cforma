const pool = require('../config/db')

const listar = async () => {
    const sql = 'SELECT * FROM aulas';
    const [resultado] = await pool.execute(sql);
    return resultado;
}

module.exports = { listar }