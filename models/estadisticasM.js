const pool = require('../config/db');

const contarRegistros = async () => {
    const [[totales]] = await pool.execute(`
        SELECT (SELECT COUNT(*) FROM cursos) AS cursos,
               (SELECT COUNT(*) FROM docentes) AS docentes,
               (SELECT COUNT(*) FROM aulas) AS aulas,
               (SELECT COUNT(*) FROM matriculas) AS matriculas,
               (SELECT COUNT(*) FROM usuarios WHERE rol = 'alumno') AS alumnos
    `);
    return totales;
};

module.exports = { contarRegistros };
