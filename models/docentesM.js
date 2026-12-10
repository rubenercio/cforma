const pool = require('../config/db');

const nuevo = async (d) => {
    const datos = [d.nombre, d.email, d.especialidad, d.telefono, d.foto, d.activo];
    const sql = `INSERT INTO docentes (nombre, email, especialidad, telefono, foto, activo)
            VALUES (?, ?, ?, ?, ?, ?);`
    const [resultado] = await pool.execute(sql, datos);
    return resultado.insertId;
}

const editar = async (d) => {
        const datos = [d.nombre, d.email, d.especialidad, d.telefono, d.foto, d.activo, d.id_docente];
    const sql = `UPDATE docentes SET nombre = ?, email = ?, especialidad = ?, telefono = ?, foto = COALESCE(?, foto), activo = ?
        WHERE id_docente = ?`;
    const [resultado] = await pool.execute(sql, datos);
        return resultado.affectedRows;
}

const buscar = async (id) => {
    const sql = `SELECT * FROM docentes WHERE id_docente = ?`;
    const [resultado] = await pool.execute(sql, [id]);
    return resultado[0];
}

const listar = async () => {
    const sql = `
        SELECT d.*, GROUP_CONCAT(c.nombre SEPARATOR ', ') AS cursos_asignados
        FROM docentes d LEFT JOIN cursos c
        ON d.id_docente = c.id_docente WHERE d.activo = 1
        GROUP BY d.id_docente`;
    const [resultado] = await pool.execute(sql);
    return resultado;
}

const listarTodos = async () => {
    const sql = `
        SELECT d.*, GROUP_CONCAT(c.nombre SEPARATOR ', ') AS cursos_asignados
        FROM docentes d LEFT JOIN cursos c
        ON d.id_docente = c.id_docente 
        GROUP BY d.id_docente`;
    const [resultado] = await pool.execute(sql);
    return resultado;
}

const eliminar = async (id) => {
    const conexion = await pool.getConnection();
    try {
        await conexion.beginTransaction();
        const [[{ cursos_docente }]] = await conexion.execute(
            `SELECT COUNT(*) AS cursos_docente FROM cursos WHERE id_docente = ? 
            AND estado = 'activo'`, [id]);
        if (Number(cursos_docente) > 0) {
            throw Object.assign(new Error('This instructor has courses assigned to them.'),
            { code: 'CURSOS_ASIGNADOS' });
        }
        const sql = `UPDATE docentes SET activo = 0 WHERE id_docente = ? AND activo = 1`;
        const [resultado] = await conexion.execute(sql, [id]);
        await conexion.commit();
        return resultado.affectedRows;
    } catch (err) {
        await conexion.rollback();
        throw err;
    } finally {
        conexion.release()
    }
}

const reactivar = async (id) => {
    const [res] = await pool.execute(`UPDATE docentes SET activo = 1 WHERE id_docente = ? AND activo = 0`, [id]);
    return res.affectedRows;
}

module.exports = { nuevo, editar, buscar, listar, listarTodos, eliminar, reactivar };