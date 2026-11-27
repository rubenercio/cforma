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
    },

    async eliminarAula(req, res) {
            try {
                const { id } = req.params;
                await aulasM.eliminar(id); 
                return res.json({ ok: true, mensaje: 'Aula dada de baja correctamente' });
            } catch (err) {
                console.error(err);
                return res.status(500).json({ ok: false, error: 'Error al dar de baja' });
            }
        },

    async reactivarAula(req, res) {
        try {
            await aulasM.reactivar(req.params.id);
            return res.json({ ok: true, mensaje: 'Aula dada de alta correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al reactivar' });
        }
    }
}

module.exports = aulasC;