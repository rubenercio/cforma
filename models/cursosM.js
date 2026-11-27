const pool = require('../config/db');

const listar = async () => {
    const sql = `SELECT c.*, d.nombre AS docente, a.nombre AS aula
        FROM cursos c LEFT JOIN docentes d ON c.id_docente = d.id_docente
        LEFT JOIN aulas a ON c.id_aula = a.id_aula
    `;
    const [resultado] = await pool.execute(sql);
    return resultado;
}

const eliminar = async (id) => {
    const [res] = await pool.execute(`UPDATE cursos SET estado = 'inactivo' WHERE id_curso = ?`, [id]);
    return res.affectedRows;
};

const reactivar = async (id) => {
    const [res] = await pool.execute(`UPDATE cursos SET estado = 'activo' WHERE id_curso = ?`, [id]);
    return res.affectedRows;
}

module.exports = { listar, eliminar, reactivar };