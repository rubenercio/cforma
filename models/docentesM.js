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

const eliminar = async (id) => {
    const sql = `UPDATE docentes SET activo = 0 WHERE id_docente = ?`
    const [resultado] = await pool.execute(sql, [id]);
    return resultado.affectedRows;
}

const reactivar = async (id) => {
    const [res] = await pool.execute(`UPDATE docentes SET activo = 1 WHERE id_docente = ?`, [id]);
    return res.affectedRows;
}

module.exports = { listar, eliminar, reactivar };