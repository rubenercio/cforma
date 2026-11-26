const pool = require('../config/db');

const listar = async () => {
    const sql = `
        SELECT d.*, GROUP_CONCAT(c.nombre SEPARATOR ', ') AS cursos_asignados
        FROM docentes d LEFT JOIN cursos c
        ON d.id_docente = c.id_docente 
        GROUP BY d.id_docente`;
    const [resultado] = await pool.execute(sql);
    return resultado;
}

module.exports = { listar };