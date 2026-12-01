const matriculasM = require('../models/matriculasM');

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
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(500).render('cursos', {
                    usuario: req.session.usuario || null, cursos: {},
                    error: 'Ya estás matriculado en este curso'
                });
            }
            next(err);
        }
    },

    async eliminarMatricula(req, res) {
        try {
            const id = req.params.id;
            await matriculasM.cancelar(id);
            console.log(`Matricula eliminada`);
            return res.json({ ok: true });
        } catch (err) {
            return res.status(500).json({ ok: false, error: 'Error al dar de baja la matrícula'});
        }
    },

    async reactivarMatricula(req, res) {
        try {
            const id_curso = req.params.id;
            const id_usuario = req.session.usuario.id;            
            await matriculasM.matricular(id_usuario, id_curso);
            console.log(`Matricula reactivada`);
            return res.json({ ok: true });
        } catch (err) {
            return res.status(500).json({ ok: false, error: 'Error al reactivar la matrícula' });
        }
    }
}

module.exports = matriculasC;