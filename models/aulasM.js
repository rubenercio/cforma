const pool = require('../config/db')

const nueva = async (a) => {
    const datos = [ a.nombre, a.edificio, a.planta || null, a.capacidad, a.equipamiento || null, a.estado ];
    const sql = `INSERT INTO aulas (nombre, edificio, planta, capacidad, equipamiento, estado) VALUES (?, ?, ?, ?, ?, ?)`;
    const [resultado] = await pool.execute(sql, datos);
    return resultado.insertId;
}

const editar = async (a) => {
    const datos = [a.nombre, a.edificio || null, a.planta || null, a.capacidad, a.equipamiento || null, a.estado, a.id_aula];
    const sql = `UPDATE aulas SET nombre = ?, edificio = ?, planta = ?, capacidad = ?, equipamiento = ?, estado = ? WHERE id_aula = ?`;
    const [resultado] = await pool.execute(sql, datos);
        return resultado.affectedRows;
}

const buscar = async (id) => {
    const sql = `SELECT * FROM aulas WHERE id_aula = ?`;
    const [resultado] = await pool.execute(sql, [id]);
    return resultado[0];
}

const listar = async () => {
    const sql = `SELECT a.*, c.nombre AS nombre_curso
        FROM aulas a
        LEFT JOIN cursos c ON c.id_aula = a.id_aula
        WHERE a.estado = 'activa'
        ORDER BY a.id_aula, c.nombre`;
    const [filas] = await pool.execute(sql);
    const aulas = new Map();

    for (const { nombre_curso, ...datosAula } of filas) {
        if (!aulas.has(datosAula.id_aula)) {
            aulas.set(datosAula.id_aula, { ...datosAula, cursos_asignados: [] });
        }

        if (nombre_curso !== null) {
            aulas.get(datosAula.id_aula).cursos_asignados.push(nombre_curso);
        }
    }

    return [...aulas.values()];
}

const listarTodas = async () => {
    const sql = `SELECT a.*, GROUP_CONCAT(c.nombre SEPARATOR ', ') AS cursos_asignados
        FROM aulas a
        LEFT JOIN cursos c ON c.id_aula = a.id_aula
        GROUP BY a.id_aula`;
    const [resultado] = await pool.execute(sql);
    return resultado;
}

const eliminar = async (id) => {
    const conexion = await pool.getConnection();
    try {
        await conexion.beginTransaction();
        const [[{ cursos_aula }]] = await conexion.execute(
            `SELECT COUNT(*) AS cursos_aula FROM cursos WHERE id_aula = ? 
            AND estado = 'activo'`, [id]);
        if (Number(cursos_aula) > 0) {
            throw Object.assign(new Error('This classroom has courses assigned to it.'),
                { code: 'CURSOS_ASIGNADOS' });
        }
        const sql = `UPDATE aulas SET estado = 'inactiva' WHERE id_aula = ? AND estado = 'activa'`;
        const [resultado] = await conexion.execute(sql, [id]);
        await conexion.commit();
        return resultado.affectedRows;
    } catch (err) {
        await conexion.rollback();
        throw err;
    } finally {
        conexion.release()
    }

    
};

const reactivar = async (id) => {
    const [res] = await pool.execute(`UPDATE aulas SET estado = 'activa' WHERE id_aula = ? AND estado = 'inactiva'`, [id]);
    return res.affectedRows;
}

module.exports = { nueva, editar, buscar, listar, listarTodas, eliminar, reactivar }