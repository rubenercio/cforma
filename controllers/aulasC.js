const aulasM = require('../models/aulasM');
const { validationResult } = require('express-validator');

async function mostrarErrorFormulario(req, res, next, modo, status, errores) {
    try {
        const id = modo === 'editar' ? req.params.id : null;
        const datos = { ...req.body };
        return res.status(status).render('formulario', {
            usuario: req.session.usuario, titulo: modo === 'editar' ? 'Editar Aula' : 'Nueva Aula',
            entidad: 'aulas', modo, id, datos, errores
        });
    } catch (error) {
        return next(error);
    }
}

const aulasC = {
    async mostrarNuevaAula(req, res, next) {
        try {            
            return res.render('formulario', { 
                usuario: req.session.usuario, titulo: 'Nueva Aula', entidad: 'aulas', modo: 'crear', id: null,
                datos: {}, errores: {} });
        } catch (err) {
            return next(err);
        }
    },

    async nuevaAula(req, res, next) {
        try {
            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                const errores = resultado.array().map(error => error.msg);
                return mostrarErrorFormulario(req, res, next, 'crear', 400, errores);
            }

            const datos = { ...req.body };
            await aulasM.nueva(datos);
            return res.redirect('/admin?tab=aulas');
        } catch (error) {
            console.error('Error al guardar aulas:', error.code);
            return mostrarErrorFormulario(req, res, next, 'crear', 500, ['No se pudieron guardar los cambios. Inténtalo de nuevo.']);
        }
    },

    async mostrarEditarAula(req, res, next) {
        try {
            const datos = await aulasM.buscar(req.params.id);
            return res.render('formulario', {
                usuario: req.session.usuario || null, titulo: 'Editar Aula', entidad: 'aulas', modo: 'editar', id: datos.id_aula,
                datos, errores: {}
            });
        } catch (err) {
            return next(err);
        }
    },

    async editarAula(req, res, next) {
        try {
            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                const errores = resultado.array().map(error => error.msg);
                return mostrarErrorFormulario(req, res, next, 'editar', 400, errores);
            }

            const datos = { ...req.body, id_aula: req.params.id };
            const filas = await aulasM.editar(datos);
            if (filas === 0) {
                return mostrarErrorFormulario(req, res, next, 'editar', 404, ['El aula no existe.']);
            }
            return res.redirect('/admin?tab=aulas');
        } catch (error) {
            console.error('Error al guardar aulas:', error.code);
            return mostrarErrorFormulario(req, res, next, 'editar', 500, ['No se pudieron guardar los cambios. Inténtalo de nuevo.']);
        }
    },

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
                const filas = await aulasM.eliminar(id);
                if (filas !== 1) {
                    return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede dar de baja en su estado actual.' });
                }
                return res.json({ ok: true, mensaje: 'Aula dada de baja correctamente' });
            } catch (err) {
                console.error(err);
                if (err.code == 'CURSOS_ASIGNADOS') {
                    return res.status(409).json({ ok: false, error: err.message })
                }
                return res.status(500).json({ ok: false, error: 'Error al dar de baja' });
            }
        },

    async reactivarAula(req, res) {
        try {
            const filas = await aulasM.reactivar(req.params.id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede reactivar en su estado actual.' });
            }
            return res.json({ ok: true, mensaje: 'Aula dada de alta correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al reactivar' });
        }
    }
}

module.exports = aulasC;