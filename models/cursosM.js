const pool = require('../config/db');

const nuevo = async (c) => {
    const datos = [ c.id_docente, c.id_aula, c.nombre, c.descripcion || '', c.fecha_inicio, c.fecha_fin, c.horario, c.plazas, c.imagen, c.estado ];
    const sql = `INSERT INTO cursos (id_docente, id_aula, nombre, descripcion, fecha_inicio, fecha_fin, horario, plazas, imagen, estado)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`
    const [resultado] = await pool.execute(sql, datos);
    return resultado.insertId;
}

function comprobarBaja(ocupadas) {
    if (ocupadas > 0) {
        throw Object.assign(new Error('A course with active enrollments cannot be deactivated.'), {
            code: 'CURSO_CON_MATRICULAS'
        });
    }
}

async function contarMatriculasActivas(conexion, id) {
    const [[{ ocupadas }]] = await conexion.execute(
        "SELECT COUNT(*) AS ocupadas FROM matriculas WHERE id_curso = ? AND estado = 'activa'", [id]
    );
    return Number(ocupadas);
}

const editar = async (c) => {
    const conexion = await pool.getConnection();
    try {
        await conexion.beginTransaction();
        const [cursos] = await conexion.execute(
            `SELECT estado FROM cursos WHERE id_curso = ? FOR UPDATE`, [c.id]
        );
        if (cursos.length === 0) {
            throw Object.assign(new Error('The course does not exist.'), { status: 404 });
        }

        const ocupadas = await contarMatriculasActivas(conexion, c.id);
        if (cursos[0].estado === 'activo' && c.estado === 'inactivo') {
            comprobarBaja(ocupadas);
        }
        if (ocupadas > Number(c.plazas)) {
            throw Object.assign(new Error(`This course has ${ocupadas} active enrollments and must retain at least ${ocupadas} seats.`), {
                code: 'PLAZAS_INSUFICIENTES'
            });
        }
        const datos = [c.id_docente, c.id_aula, c.nombre, c.descripcion || '', c.fecha_inicio, c.fecha_fin, c.horario, c.plazas, c.imagen, c.estado, c.id];
        const sql = `UPDATE cursos SET id_docente = ?, id_aula = ?, nombre = ?, descripcion = ?, fecha_inicio = ?, fecha_fin = ?,
        horario = ?, plazas = ?, imagen = COALESCE(?, imagen), estado = ? WHERE id_curso = ?`;
        const [resultado] = await conexion.execute(sql, datos);
        await conexion.commit();
        return resultado.affectedRows;
    } catch (err) {
        await conexion.rollback();
        throw err;
    } finally {
        conexion.release();
    }
}

const buscar = async (id) => {
    const sql = `SELECT * FROM cursos WHERE id_curso = ?`;
    const [resultado] = await pool.execute(sql, [id]);
    return resultado[0];
}

const listar = async () => {
    const sql = `
        SELECT c.*,
               d.nombre AS docente,
               a.nombre AS aula,
               COALESCE(o.ocupadas, 0)             AS ocupadas,
               c.plazas - COALESCE(o.ocupadas, 0)  AS disponibles
        FROM cursos c
        LEFT JOIN docentes d ON d.id_docente = c.id_docente
        LEFT JOIN aulas a    ON a.id_aula    = c.id_aula
        LEFT JOIN (
            SELECT id_curso, COUNT(*) AS ocupadas
            FROM matriculas
            WHERE estado = 'activa'
            GROUP BY id_curso
        ) o ON o.id_curso = c.id_curso WHERE c.estado = "activo"
    `;
    const [resultado] = await pool.execute(sql);
    return resultado;
}

const listarTodos = async () => {
    const sql = `SELECT c.*, d.nombre AS docente, a.nombre AS aula,
        (SELECT COUNT(*) FROM matriculas m WHERE m.id_curso = c.id_curso AND m.estado = 'activa') AS ocupadas
        FROM cursos c LEFT JOIN docentes d ON c.id_docente = d.id_docente
        LEFT JOIN aulas a ON c.id_aula = a.id_aula
    `;
    const [resultado] = await pool.execute(sql);
    return resultado;
}

const eliminar = async (id) => {
    const conexion = await pool.getConnection();
    try {
        await conexion.beginTransaction();
        const [cursos] = await conexion.execute(
            "SELECT id_curso FROM cursos WHERE id_curso = ? AND estado = 'activo' FOR UPDATE", [id]
        );
        if (cursos.length === 0) {
            await conexion.commit();
            return 0;
        }

        comprobarBaja(await contarMatriculasActivas(conexion, id));
        const [resultado] = await conexion.execute(
            "UPDATE cursos SET estado = 'inactivo' WHERE id_curso = ?", [id]
        );
        await conexion.commit();
        return resultado.affectedRows;
    } catch (error) {
        await conexion.rollback();
        throw error;
    } finally {
        conexion.release();
    }
};

const reactivar = async (id) => {
    const [res] = await pool.execute(`UPDATE cursos SET estado = 'activo' WHERE id_curso = ? AND estado = 'inactivo'`, [id]);
    return res.affectedRows;
}

module.exports = { nuevo, editar, buscar, listar, listarTodos, eliminar, reactivar };