const matriculasM = require('../models/matriculasM');

const estadosMatricula = {
    CURSO_NO_ENCONTRADO: 404,
    CURSO_INACTIVO: 409,
    MATRICULA_ACTIVA: 409,
    MATRICULA_NO_CANCELADA: 409,
    CURSO_COMPLETO: 409
};

const matriculasC = {
    async cargarMatriculas(req, res, next) {
        try {
            const matriculas = await matriculasM.listarPorUsuario(req.session.usuario.id);
            const { activa: activas = [], cancelada: canceladas = [] } = Object.groupBy(matriculas, m => m.estado);
            console.log(activas);
            console.log(canceladas);
            return res.render('matriculas', { usuario: req.session.usuario, activas, canceladas });
        } catch (err) {
            next(err); 
        }
    },

    async nuevaMatricula(req, res, next) {
        try {
            const id_curso = req.params.id;
            const id_usuario = req.session.usuario.id;
            const id = await matriculasM.matricular(id_usuario, id_curso);
            console.log(`Matricula creada con ID ${id}`);
            res.redirect('/cursos');
        } catch (err) {
            const status = estadosMatricula[err.code];
            if (estadosMatricula[err.code]) {
                return res.status(status).render('error', {
                    titulo: 'No se pudo completar la matrícula',
                    status,
                    mensaje: err.message,
                    usuario: req.session.usuario
                });
            }
            next(err);
        }
    },

    async eliminarMatricula(req, res) {
        try {
            let filas;
            if (req.session.usuario.rol === 'alumno') {
                const id_curso = req.params.id;
                const id_usuario = req.session.usuario.id;
                filas = await matriculasM.cancelar(id_usuario, id_curso);
            } else if (req.session.usuario.rol === 'admin') {
                const id = req.params.id;
                filas = await matriculasM.cancelarPorId(id);
            } else {
                return res.status(403).json({ ok: false, error: 'No tienes permiso para cancelar matrículas.' });
            }
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'No hay una matrícula activa para cancelar.' });
            }
            return res.json({ ok: true });
        } catch (err) {
            return res.status(500).json({ ok: false, error: 'Error al dar de baja la matrícula'});
        }
    },

    async reactivarMatricula(req, res) {
        try {
            const id_curso = req.params.id;
            const id_usuario = req.session.usuario.id;            
            const filas = await matriculasM.reactivar(id_usuario, id_curso);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'No se pudo reactivar la matrícula.' });
            }
            return res.json({ ok: true });
        } catch (err) {
            const status = estadosMatricula[err.code];
            if (!estadosMatricula[err.code]) {
                return res.status(500).json({ ok: false, error: 'Error al reactivar la matrícula' });
            }
            return res.status(status).json({ ok: false, error: err.message });            
        }
    }
}

module.exports = matriculasC;