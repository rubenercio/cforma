const aulasM = require('../models/aulasM');
const { validationResult } = require('express-validator');

aulasC = {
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
                const errores = resultado.array().map(err => err.msg);
                return res.render('formulario', {
                    usuario: req.session.usuario, titulo: 'Nueva Aula', entidad: 'aulas', modo: 'crear', id: null,
                    datos: req.body, errores
                });
            }
            const datos = req.body;
            const id = await aulasM.nueva(datos);
            console.log(`Aula creada con id ${id}`);
            return res.redirect('/admin?tab=aulas');
        } catch (err) {
            return next(err);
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
                const errores = resultado.array().map(err => err.msg);
                return res.status(400).render('formulario', {
                    usuario: req.session.usuario || null, titulo: 'Editar Aula', entidad: 'aulas', modo: 'editar', id: req.params.id,
                    datos: req.body, errores
                });
            }
            const datos = req.body;
            datos.id_aula = req.params.id;
            await aulasM.editar(datos);
            console.log(`Aula editada de forma exitosa`);
            return res.redirect('/admin?tab=aulas');
        } catch (err) {
            return next(err);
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