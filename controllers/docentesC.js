const docentesM = require('../models/docentesM');
const { validationResult } = require('express-validator');

async function mostrarErrorFormulario(req, res, next, modo, status, errores) {
    try {
        const id = modo === 'editar' ? req.params.id : null;
        const datos = { ...req.body };
        return res.status(status).render('formulario', {
            usuario: req.session.usuario, titulo: modo === 'editar' ? 'Edit Instructor' : 'New Instructor',
            entidad: 'docentes', modo, id, datos, errores
        });
    } catch (error) {
        return next(error);
    }
}

const docentesC = {
    async mostrarNuevoDocente(req, res, next) {
        try {
            return res.render('formulario', { usuario: req.session.usuario, titulo: 'New Instructor', entidad: 'docentes',
                 modo: 'crear', id: null, datos: {}, errores: {} });
        } catch (err) {
            next(err);
        }
    },

    async nuevoDocente(req, res, next) {
        try {
            if (req.errorImagen) {
                const { status, mensaje } = req.errorImagen;
                return mostrarErrorFormulario(req, res, next, 'crear', status, [mensaje]);
            }

            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                const errores = resultado.array().map(error => error.msg);
                return mostrarErrorFormulario(req, res, next, 'crear', 400, errores);
            }

            const datos = { ...req.body };
            datos.foto = req.file ? `imagenes/${req.file.filename}` : null;
            await docentesM.nuevo(datos);
            return res.redirect('/admin?tab=docentes');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return mostrarErrorFormulario(req, res, next, 'crear', 409, ['This email is already assigned to another instructor.']);
            }
            console.error('Could not save instructors:', error.code);
            return mostrarErrorFormulario(req, res, next, 'crear', 500, ['Could not save your changes. Please try again.']);
        }
    },

    async mostrarEditarDocente(req, res, next) {
        try {
            const datos = await docentesM.buscar(req.params.id);
            return res.render('formulario', {
                usuario: req.session.usuario, titulo: 'Edit Instructor', entidad: 'docentes',
                modo: 'editar', id: req.params.id, datos, errores: {}
            });
        } catch (err) {
            next(err);
        }
    },

    async editarDocente(req, res, next) {
        try {
            if (req.errorImagen) {
                const { status, mensaje } = req.errorImagen;
                return mostrarErrorFormulario(req, res, next, 'editar', status, [mensaje]);
            }

            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                const errores = resultado.array().map(error => error.msg);
                return mostrarErrorFormulario(req, res, next, 'editar', 400, errores);
            }

            const datos = { ...req.body, id_docente: req.params.id };
            datos.foto = req.file ? `imagenes/${req.file.filename}` : null;
            if ((await docentesM.editar(datos)) === 0) {
                throw Object.assign(new Error('The instructor does not exist.'), { status: 404 });
            }
            return res.redirect('/admin?tab=docentes');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return mostrarErrorFormulario(req, res, next, 'editar', 409, ['This email is already assigned to another instructor.']);
            }
            if (error.status === 404) {
                return mostrarErrorFormulario(req, res, next, 'editar', 404, [error.message]);
            }
            console.error('Could not save instructors:', error.code);
            return mostrarErrorFormulario(req, res, next, 'editar', 500, ['Could not save your changes. Please try again.']);
        }
    },

    async listarDocentes(req, res) {
        try {
            const docentes = await docentesM.listar();
            return res.render('docentes', { usuario: req.session.usuario || null, docentes });

        } catch (err) {
            res.status(500).render('error', { titulo: '500 - Server error', status: 500,
                mensaje: 'Could not load the instructors', usuario: req.session.usuario || null });
        }
    },

    async eliminarDocente(req, res) {
        try {
            const { id }= req.params;
            const filas = await docentesM.eliminar(id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'The record does not exist or cannot be deactivated in its current state.' });
            }
            return res.json({ ok: true, mensaje: 'Instructor deactivated' });
        } catch (err) {
            console.error(err);
            if (err.code == 'CURSOS_ASIGNADOS') {
                return res.status(409).json({ ok: false, error: err.message })
            }
            return res.status(500).json({ ok: false, error: 'Could not deactivate the record' });
        }
    },

    async reactivarDocente(req, res) {
        try {
            const filas = await docentesM.reactivar(req.params.id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'The record does not exist or cannot be reactivated in its current state.' });
            }
            return res.json({ ok: true, mensaje: 'Instructor reactivated' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Could not reactivate the record' });
        }
    }
}

module.exports = docentesC;