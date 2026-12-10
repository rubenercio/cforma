const pool = require('../config/db');

const cancelar = async (id_usuario, id_curso) => {
    const sql = `UPDATE matriculas SET estado = 'cancelada' WHERE id_usuario = ? AND id_curso = ? AND estado = 'activa'`
    const [resultado] = await pool.execute(sql, [id_usuario, id_curso]);
    return resultado.affectedRows;
}

const cancelarPorId = async (id) => {
    const [resultado] = await pool.execute(`UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ? AND estado = 'activa'`, [id]);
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

const matricular = async (id_usuario, id_curso, { soloReactivar = false } = {}) => {
    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        const [cursos] = await conexion.execute(
            `SELECT estado, plazas FROM cursos WHERE id_curso = ? FOR UPDATE`, [id_curso]
        );

        const curso = cursos[0];

        if (!curso) {
            throw Object.assign(new Error('The course does not exist.'), {
                code: 'CURSO_NO_ENCONTRADO'
            });
        }

        if (curso.estado !== 'activo') {
            throw Object.assign(new Error('The course is inactive.'), {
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
            throw Object.assign(new Error('You are already enrolled in this course.'), {
                code: 'MATRICULA_ACTIVA'
            });
        }

        if (soloReactivar && matricula?.estado !== 'cancelada') {
            throw Object.assign(new Error('There is no canceled enrollment to reactivate.'), {
                code: 'MATRICULA_NO_CANCELADA'
            });
        }

        const [[{ ocupadas }]] = await conexion.execute(
            `SELECT COUNT(*) AS ocupadas
             FROM matriculas
             WHERE id_curso = ? AND estado = 'activa'`,
            [id_curso]
        );

        if (Number(ocupadas) >= Number(curso.plazas)) {
            throw Object.assign(new Error('There are no seats available.'), {
                code: 'CURSO_COMPLETO'
            });
        }

        let id_matricula;
        let filasReactivadas;

        if (matricula) {
            const [resultado] = await conexion.execute(
                `UPDATE matriculas
                 SET estado = 'activa', fecha_matricula = CURRENT_TIMESTAMP
                 WHERE id_matricula = ? AND estado = 'cancelada'`,
                [matricula.id_matricula]
            );
            filasReactivadas = resultado.affectedRows;
            if (filasReactivadas !== 1) {
                if (!soloReactivar) {
                    throw Object.assign(new Error('Could not reactivate the enrollment.'), {
                        code: 'MATRICULA_NO_CANCELADA'
                    });
                }
                await conexion.rollback();
                return filasReactivadas;
            }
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
        return soloReactivar ? filasReactivadas : id_matricula;
    } catch (err) {
        await conexion.rollback();
        throw err;
    } finally {
        conexion.release();
    }
};

const reactivar = (id_usuario, id_curso) => matricular(id_usuario, id_curso, { soloReactivar: true });

module.exports = { matricular, cancelar, cancelarPorId, reactivar, listar, listarPorUsuario };