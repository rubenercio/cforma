const pool = require('../config/db');

const nueva = async (m) => {
    const sql = `INSERT INTO matriculas (id_usuario, id_curso, estado)
            VALUES (?, ?, ?);`
    const [resultado] = await pool.execute(sql, [m.id_usuario, m.id_curso, 'activa']);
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
    const [resultado] = await pool.execute(`SELECT * FROM matriculas WHERE id_usuario = ?`, [id_usuario]);
    return resultado;
}

module.exports = { nueva, cancelar, reactivar, listarPorUsuario };