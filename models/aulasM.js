const pool = require('../config/db')

const listar = async () => {
    const sql = `SELECT a.*, GROUP_CONCAT(c.nombre SEPARATOR ', ') AS cursos_asignados
        FROM aulas a
        LEFT JOIN cursos c ON c.id_aula = a.id_aula
        GROUP BY a.id_aula`;
    const [resultado] = await pool.execute(sql);
    return resultado;
}

const eliminar = async (id) => {
    const [res] = await pool.execute(`UPDATE aulas SET estado = 'inactiva' WHERE id_aula = ?`, [id]);
    return res.affectedRows;
};

const reactivar = async (id) => {
    const [res] = await pool.execute(`UPDATE aulas SET estado = 'activo' WHERE id_aula = ?`, [id]);
    return res.affectedRows;
}

module.exports = { listar, eliminar, reactivar }