const pool = require('../config/db')

const listar = async () => {
    const sql = `SELECT a.*, GROUP_CONCAT(c.nombre SEPARATOR ', ') AS cursos_asignados
        FROM aulas a
        LEFT JOIN cursos c ON c.id_aula = a.id_aula
        GROUP BY a.id_aula`;
    const [resultado] = await pool.execute(sql);
    return resultado;
}

module.exports = { listar }