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
            return res.redirect('/admin?tab=cursos');
        } catch (err) {
            res.status(500).render('error', {
                titulo: '500 - Error del servidor', status: 500,
                mensaje: 'No se pudo dar de baja el curso', usuario: req.session.usuario || null
            });
        }
    }
}

module.exports = cursosC;