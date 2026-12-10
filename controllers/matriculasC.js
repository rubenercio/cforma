const matriculasM = require('../models/matriculasM');

const estadosMatricula = {
    CURSO_NO_ENCONTRADO: 404,
    CURSO_INACTIVO: 409,
    MATRICULA_ACTIVA: 409,
    MATRICULA_NO_CANCELADA: 409,
    CURSO_COMPLETO: 409
};

async function cancelarMatricula(res, cancelar) {
    try {
        const filas = await cancelar();
        if (filas !== 1) {
            return res.status(409).json({ ok: false, error: 'There is no active enrollment to cancel.' });
        }
        return res.json({ ok: true });
    } catch (error) {
        return res.status(500).json({ ok: false, error: 'Could not cancel the enrollment' });
    }
}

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
            console.log(`Enrollment created with ID ${id}`);
            res.redirect('/cursos');
        } catch (err) {
            const status = estadosMatricula[err.code];
            if (estadosMatricula[err.code]) {
                return res.status(status).render('error', {
                    titulo: 'Could not complete the enrollment',
                    status,
                    mensaje: err.message,
                    usuario: req.session.usuario
                });
            }
            next(err);
        }
    },

    async eliminarMatricula(req, res) {
        return cancelarMatricula(res, () => matriculasM.cancelar(req.session.usuario.id, req.params.id));
    },

    async eliminarMatriculaAdmin(req, res) {
        return cancelarMatricula(res, () => matriculasM.cancelarPorId(req.params.id));
    },

    async reactivarMatricula(req, res) {
        try {
            const id_curso = req.params.id;
            const id_usuario = req.session.usuario.id;            
            const filas = await matriculasM.reactivar(id_usuario, id_curso);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'Could not reactivate the enrollment.' });
            }
            return res.json({ ok: true });
        } catch (err) {
            const status = estadosMatricula[err.code];
            if (!estadosMatricula[err.code]) {
                return res.status(500).json({ ok: false, error: 'Could not reactivate the enrollment' });
            }
            return res.status(status).json({ ok: false, error: err.message });            
        }
    }
}

module.exports = matriculasC;