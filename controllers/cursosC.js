const cursosM = require('../models/cursosM');

const cursosC = {
    async listarCursos(req, res) {
        try {
            const cursos = await cursosM.listar();
            return res.render('cursos', { usuario: req.session.usuario || null, cursos });
        } catch (err) {
            console.log(err);
            return res.status(500).render('cursos', { usuario: req.session.usuario || null, error: 'No se pudieron cargar los cursos'})
        }
    },

    async eliminarCurso(req, res) {
        try {
            const { id } = req.params;
            await cursosM.eliminar(id);
            return res.json({ ok: true });
        } catch (err) {
            res.status(500).json({
                ok: false, error: 'Error al dar de baja'});
        }
    },

    async reactivarCurso(req, res) {
        try {
            await cursosM.reactivar(req.params.id);
            return res.json({ ok: true, mensaje: 'Curso dado de alta correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al reactivar' });
        }
    }
}

module.exports = cursosC;