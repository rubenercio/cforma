const pool = require('../config/db');

const cancelar = async (id_usuario, id_curso) => {
    const sql = `UPDATE matriculas SET estado = 'cancelada' WHERE id_usuario = ? AND id_curso = ?`
    const [resultado] = await pool.execute(sql, [id_usuario, id_curso]);
    return resultado.affectedRows;
}

const listar = async () => {
    const [resultado] = await pool.execute(`SELECT m.*, c.nombre AS nombre_curso, u.nombre AS nombre_alumno FROM matriculas m 
        LEFT JOIN cursos c ON m.id_curso = c.id_curso LEFT JOIN usuarios u ON m.id_usuario = u.id_usuario`);
    return resultado;
}

const listarPorUsuario = async (id_usuario) => {
    const [resultado] = await pool.execute(`SELECT m.*, c.nombre AS nombre_curso FROM matriculas m LEFT JOIN cursos c
        ON m.id_curso = c.id_curso WHERE id_usuario = ?`, [id_usuario]);
    return resultado;
}

const matricular = async (id_usuario, id_curso) => {
    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        const [cursos] = await conexion.execute(
            `SELECT estado, plazas FROM cursos WHERE id_curso = ? FOR UPDATE`, [id_curso]
        );

        const curso = cursos[0];

        if (!curso) {
            throw Object.assign(new Error('El curso no existe.'), {
                code: 'CURSO_NO_ENCONTRADO'
            });
        }

        if (curso.estado !== 'activo') {
            throw Object.assign(new Error('El curso está inactivo.'), {
                code: 'CURSO_INACTIVO'
            });
        }

        const [matriculas] = await conexion.execute(
            `SELECT id_matricula, estado
             FROM matriculas
             WHERE id_usuario = ? AND id_curso = ?`,
            [id_usuario, id_curso]
        );

        const matricula = matriculas[0];

        if (matricula?.estado === 'activa') {
            throw Object.assign(new Error('Ya estás matriculado en este curso.'), {
                code: 'MATRICULA_ACTIVA'
            });
        }

        const [[{ ocupadas }]] = await conexion.execute(
            `SELECT COUNT(*) AS ocupadas
             FROM matriculas
             WHERE id_curso = ? AND estado = 'activa'`,
            [id_curso]
        );

        if (Number(ocupadas) >= Number(curso.plazas)) {
            throw Object.assign(new Error('No quedan plazas disponibles.'), {
                code: 'CURSO_COMPLETO'
            });
        }

        let id_matricula;

        if (matricula) {
            await conexion.execute(
                `UPDATE matriculas
                 SET estado = 'activa', fecha_matricula = CURRENT_TIMESTAMP
                 WHERE id_matricula = ?`,
                [matricula.id_matricula]
            );
            id_matricula = matricula.id_matricula;
        } else {
            const [resultado] = await conexion.execute(
                `INSERT INTO matriculas
                    (id_usuario, id_curso, estado, fecha_matricula)
                 VALUES (?, ?, 'activa', CURRENT_TIMESTAMP)`,
                [id_usuario, id_curso]
            );
            id_matricula = resultado.insertId;
        }

        await conexion.commit();
        return id_matricula;
    } catch (err) {
        await conexion.rollback();
        throw err;
    } finally {
        conexion.release();
    }
};

module.exports = { matricular, cancelar, listar, listarPorUsuario };