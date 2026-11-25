const aulasM = require('../models/aulasM');

aulasC = {
    async listarAulas(req, res) {
        try {
            const aulas = await aulasM.listar();
                return res.render('aulas', { usuario: req.session.usuario || null, aulas });
        } catch (err) {
            res.status(500).render('error', { titulo: '500 - Error del servidor', status: 500,
                mensaje: 'No se pudieron cargar las aulas', usuario: req.session.usuario || null
            })
        }
    }
}

module.exports = aulasC;