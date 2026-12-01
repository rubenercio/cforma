const cursosM = require('../models/cursosM');
const docentesM = require('../models/docentesM');
const aulasM = require('../models/aulasM');
const matriculasM = require('../models/matriculasM');
const { validationResult } = require('express-validator');

const cursosC = {
    async mostrarAltaCurso(req, res, next) {
        try {
            const docentes = await docentesM.listar();
            const aulas = await aulasM.listar();            
            return res.render('formulario', { 
                usuario: req.session.usuario || null, titulo: 'Nuevo Curso', entidad: 'cursos', modo: 'crear', id: {},
                datos: {}, docentes, aulas, errores: {} });
        } catch (err) {
            return next(err);
        }
    },
    async nuevoCurso(req, res, next) {
        try {
            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                const docentes = await docentesM.listar();
                const aulas = await aulasM.listar();  
                const errores = resultado.array().map(err => err.msg);
                return res.status(400).render('formulario', {
                    usuario: req.session.usuario || null, titulo: 'Nuevo Curso', entidad: 'cursos', modo: 'crear', id: null,
                    datos: req.body, docentes, aulas, errores });
            }
            const datos = req.body;
            datos.imagen = req.file ? `imagenes/${req.file.filename}` : null;
            const id = await cursosM.nuevo(datos);
            console.log(`Curso creado con id ${id}`);
            return res.redirect('/admin?tab=cursos');
        } catch (err) {
            return next(err);
        }
    },

    async listarCursos(req, res) {
        try {
            const lista = await matriculasM.listarPorUsuario(req.session.usuario.id);
            const matriculados = lista.filter(m => m.estado === 'activa').map(m => m.id_curso);
            console.log(matriculados);
            const cursos = await cursosM.listar();
            return res.render('cursos', { usuario: req.session.usuario || null, cursos, matriculados });
        } catch (err) {
            console.log(err);
            return res.status(500).render('cursos', { usuario: req.session.usuario || null, cursos: {},
                error: 'No se pudieron cargar los cursos'});
        }
    },

    async mostrarEditarCurso(req, res, next) {
        try {
            const docentes = await docentesM.listar();
            const aulas = await aulasM.listar();
            const datos = await cursosM.buscar(req.params.id);
            return res.render('formulario', {
                usuario: req.session.usuario || null, titulo: 'Editar Curso', entidad: 'cursos', modo: 'editar', id: datos.id_curso,
                datos, docentes, aulas, errores: {}
            });
        } catch (err) {
            return next(err);
        }
    },
    async editarCurso(req, res, next) {
        try {
            const resultado = validationResult(req);
            if (!resultado.isEmpty()) {
                const docentes = await docentesM.listar();
                const aulas = await aulasM.listar(); 
                const errores = resultado.array().map(err => err.msg);
                return res.status(400).render('formulario', {
                    usuario: req.session.usuario || null, titulo: 'Editar Curso', entidad: 'cursos', modo: 'editar', id: req.params.id,
                    datos: req.body, docentes, aulas, errores
                });
            }
            const datos = req.body;
            datos.id = req.params.id;
            datos.imagen = req.file ? `imagenes/${req.file.filename}` : null;
            await cursosM.editar(datos);
            console.log(`Curso editado de forma exitosa`);
            return res.redirect('/admin?tab=cursos');
        } catch (err) {
            if (err.code == 'PLAZAS_INSUFICIENTES') {
                return res.status(409).render('error', {
                    titulo: 'No se pudo editar la matrícula',
                    status: 409,
                    mensaje: err.message,
                    usuario: req.session.usuario });
            }
            return next(err);
        }
    },

    async eliminarCurso(req, res) {
        try {
            const { id } = req.params;
            const filas = await cursosM.eliminar(id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede dar de baja en su estado actual.' });
            }
            return res.json({ ok: true });
        } catch (err) {
            res.status(500).json({
                ok: false, error: 'Error al dar de baja'});
        }
    },

    async reactivarCurso(req, res) {
        try {
            const filas = await cursosM.reactivar(req.params.id);
            if (filas !== 1) {
                return res.status(409).json({ ok: false, error: 'El registro no existe o no se puede reactivar en su estado actual.' });
            }
            return res.json({ ok: true, mensaje: 'Curso dado de alta correctamente' });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ ok: false, error: 'Error al reactivar' });
        }
    }
}

module.exports = cursosC;