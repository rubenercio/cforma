const pool = require('../config/db');

const nueva = async (id_usuario, id_curso) => {
    const sql = `INSERT INTO matriculas (id_usuario, id_curso, estado)
            VALUES (?, ?, ?);`
    const [resultado] = await pool.execute(sql, [id_usuario, id_curso, 'activa']);
    return resultado.insertId;
}

const cancelar = async (id) => {
    const sql = `UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ?`
    const [resultado] = await pool.execute(sql, [id]);
    return resultado.affectedRows;
}

const reactivar = async (id) => {
    const [resultado] = await pool.execute(`
        UPDATE matriculas SET estado = 'activa', fecha_matricula = current_timestamp() WHERE id_matricula = ?`, [id]);
    return resultado.affectedRows;
}

const listarPorUsuario = async (id_usuario) => {
    const [resultado] = await pool.execute(`SELECT m.*, c.nombre AS nombre_curso FROM matriculas m LEFT JOIN cursos c
        ON m.id_curso = c.id_curso WHERE id_usuario = ?`, [id_usuario]);
    return resultado;
}

module.exports = { nueva, cancelar, reactivar, listarPorUsuario };