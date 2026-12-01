const docentesM = require('../models/docentesM');
const { validationResult } = require('express-validator');

const docentesC = {
    async mostrarNuevoDocente(req, res, next) {
        try {
            return res.render('formulario', { usuario: req.session.usuario, titulo: 'Nuevo Docente', entidad: 'docentes',
                 modo: 'crear', id: null, datos: {}, errores: {} });
        } catch (err) {
            next(err);
        }
    },

    async nuevoDocente(req, res, next) {
        try {
            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                const errores = resultado.array().map(err => err.msg);
                return res.status(400).render('formulario', { usuario: req.session.usuario, titulo: 'Nuevo Docente',
                    entidad: 'docentes', modo: 'crear', datos: req.body, errores });
            }
            const datos = req.body;
            datos.activo = req.body.activo ? 1 : 0;
            datos.foto = req.file ? `imagenes/${req.file.filename}` : null;
            const id = await docentesM.nuevo(datos);
            console.log(`Curso creado con id ${id}`);
            return res.redirect('/admin?tab=docentes');
        } catch (err) {
            next(err);
        }
    },

    async mostrarEditarDocente(req, res, next) {
        try {
            const datos = await docentesM.buscar(req.params.id);
            return res.render('formulario', {
                usuario: req.session.usuario, titulo: 'Editar Docente', entidad: 'docentes',
                modo: 'editar', id: req.params.id, datos, errores: {}
            });
        } catch (err) {
            next(err);
        }
    },

    async editarDocente(req, res, next) {
        try {
            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                const errores = resultado.array().map(err => err.msg);
                return res.status(400).render('formulario', {
                    usuario: req.session.usuario, titulo: 'Editar Docente',
                    entidad: 'docentes', id: req.params.id, modo: 'editar', datos: req.body, errores
                });
            }
            const datos = req.body;
            datos.id_docente = req.params.id;
            datos.activo = req.body.activo ? 1 : 0;
            datos.foto = req.file ? `imagenes/${req.file.filename}` : null;

            console.log('REQ.FILE:', req.file);
            console.log('DATOS A INSERTAR:', datos);

            await docentesM.editar(datos);
            console.log(`Docente editado exitosamente`);
            return res.redirect('/admin?tab=docentes');
        } catch (err) {
            next(err);
        }
    },

    async listarDocentes(req, res) {
        try {
            const docentes = await docentesM.listar();
            return res.render('docentes', { usuario: req.session.usuario || null, docentes });

        } catch (err) {
            res.status(500).render('error', { titulo: '500 - Error del servidor', status: 500, 
                mensaje: 'No se pudieron cargar los docentes', usuario: req.session.usuario || null });
        }
    },

    async eliminarDocente(req, res) {
        try {
            const { id }= req.params;
            const filas = await docentesM.eliminar(id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede dar de baja en su estado actual.' });
            }
            return res.json({ ok: true, mensaje: 'Docente dado de baja correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al dar de baja' });
        }
    },

    async reactivarDocente(req, res) {
        try {
            const filas = await docentesM.reactivar(req.params.id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede reactivar en su estado actual.' });
            }
            return res.json({ ok: true, mensaje: 'Docente dado de alta correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al reactivar' });
        }
    }
}

module.exports = docentesC;