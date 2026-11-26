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
    }
}

module.exports = cursosC;