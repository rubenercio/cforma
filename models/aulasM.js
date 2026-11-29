const pool = require('../config/db')

const nueva = async (a) => {
    const datos = [ a.nombre, a.edificio, a.planta, a.capacidad, a.equipamiento, a.estado ];
    const sql = `INSTERT INTO aulas (nombre, edificio, planta, capacidad, equipamiento, estado) VALUES (?, ?, ?, ?, ?, ?)`;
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
    const sql = `SELECT a.*, GROUP_CONCAT(c.nombre SEPARATOR ', ') AS cursos_asignados
        FROM aulas a
        LEFT JOIN cursos c ON c.id_aula = a.id_aula WHERE a.estado = "activa"
        GROUP BY a.id_aula`;
    const [resultado] = await pool.execute(sql);
    return resultado;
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
    const [res] = await pool.execute(`UPDATE aulas SET estado = 'inactiva' WHERE id_aula = ?`, [id]);
    return res.affectedRows;
};

const reactivar = async (id) => {
    const [res] = await pool.execute(`UPDATE aulas SET estado = 'activa' WHERE id_aula = ?`, [id]);
    return res.affectedRows;
}

module.exports = { nueva, editar, buscar, listar, listarTodas, eliminar, reactivar }