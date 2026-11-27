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
    },

    async eliminarDocente(req, res) {
        try {
            const { id }= req.params;
            await docentesM.eliminar(id);
            return res.json({ ok: true, mensaje: 'Docente dado de baja correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al dar de baja' });
        }
    },

    async reactivarDocente(req, res) {
        try {
            await docentesM.reactivar(req.params.id);
            return res.json({ ok: true, mensaje: 'Docente dado de alta correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al reactivar' });
        }
    }
}

module.exports = docentesC;