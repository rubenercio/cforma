const docentesM = require('../models/docentesM');

const docentesC = {
    async listarDocentes(req, res) {
        try {
            const docentes = await docentesM.listar();
            return res.render('docentes', { usuario: req.session.usuario || null, docentes });

        } catch { err } {
            res.status(500).render('error', { titulo: '500 - Error del servidor', status: 500, 
                mensaje: 'No se pudieron cargar los docentes', usuario: req.session.usuario || null });
        }
    }
}

module.exports = docentesC;