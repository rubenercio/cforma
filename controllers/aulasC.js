const aulasM = require('../models/aulasM');
const { validationResult } = require('express-validator');

async function mostrarErrorFormulario(req, res, next, modo, status, errores) {
    try {
        const id = modo === 'editar' ? req.params.id : null;
        const datos = { ...req.body };
        return res.status(status).render('formulario', {
            usuario: req.session.usuario, titulo: modo === 'editar' ? 'Edit Classroom' : 'New Classroom',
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
                usuario: req.session.usuario, titulo: 'New Classroom', entidad: 'aulas', modo: 'crear', id: null,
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
            console.error('Could not save classrooms:', error.code);
            return mostrarErrorFormulario(req, res, next, 'crear', 500, ['Could not save your changes. Please try again.']);
        }
    },

    async mostrarEditarAula(req, res, next) {
        try {
            const datos = await aulasM.buscar(req.params.id);
            return res.render('formulario', {
                usuario: req.session.usuario || null, titulo: 'Edit Classroom', entidad: 'aulas', modo: 'editar', id: datos.id_aula,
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
                return mostrarErrorFormulario(req, res, next, 'editar', 404, ['The classroom does not exist.']);
            }
            return res.redirect('/admin?tab=aulas');
        } catch (error) {
            console.error('Could not save classrooms:', error.code);
            return mostrarErrorFormulario(req, res, next, 'editar', 500, ['Could not save your changes. Please try again.']);
        }
    },

    async listarAulas(req, res) {
        try {
            const aulas = await aulasM.listar();
                return res.render('aulas', { usuario: req.session.usuario || null, aulas });
        } catch (err) {
            res.status(500).render('error', { titulo: '500 - Server error', status: 500,
                mensaje: 'Could not load the classrooms', usuario: req.session.usuario || null
            })
        }
    },

    async eliminarAula(req, res) {
            try {
                const { id } = req.params;
                const filas = await aulasM.eliminar(id);
                if (filas !== 1) {
                    return res.status(409).json({ ok: false, error: 'The record does not exist or cannot be deactivated in its current state.' });
                }
                return res.json({ ok: true, mensaje: 'Classroom deactivated' });
            } catch (err) {
                console.error(err);
                if (err.code == 'CURSOS_ASIGNADOS') {
                    return res.status(409).json({ ok: false, error: err.message })
                }
                return res.status(500).json({ ok: false, error: 'Could not deactivate the record' });
            }
        },

    async reactivarAula(req, res) {
        try {
            const filas = await aulasM.reactivar(req.params.id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'The record does not exist or cannot be reactivated in its current state.' });
            }
            return res.json({ ok: true, mensaje: 'Classroom reactivated' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Could not reactivate the record' });
        }
    }
}

module.exports = aulasC;