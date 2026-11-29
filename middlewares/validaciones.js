const { body } = require('express-validator');
const docentesM = require('../models/docentesM');
const aulasM = require('../models/aulasM');
const usuariosM = require('../models/usuariosM');

// ==========================================
// 1. CURSOS
// ==========================================
const reglasCurso = [
    body('nombre')
        .trim()
        .notEmpty().withMessage('El nombre del curso es obligatorio.')
        .isLength({ max: 100 }).withMessage('El nombre no puede superar los 100 caracteres.'),

    body('horario')
        .trim()
        .notEmpty().withMessage('El horario es obligatorio.'),

    body('fecha_inicio')
        .isISO8601().withMessage('La fecha de inicio es obligatoria y debe ser válida.'),

    body('fecha_fin')
        .isISO8601().withMessage('La fecha de finalización es obligatoria y debe ser válida.')
        .custom((fechaFin, { req }) => {
            if (req.body.fecha_inicio && fechaFin < req.body.fecha_inicio) {
                throw new Error('La fecha de finalización no puede ser anterior a la de inicio.');
            }
            return true;
        }),

    body('plazas')
        .isInt({ min: 1 }).withMessage('Las plazas deben ser un número entero positivo.')
        .toInt(),

    body('estado')
        .isIn(['activo', 'inactivo']).withMessage('El estado seleccionado no es válido.'),

    body('id_docente')
        .isInt({ min: 1 }).withMessage('Debes seleccionar un docente válido.')
        .toInt()
        .bail(),

    body('id_aula')
        .isInt({ min: 1 }).withMessage('Debes seleccionar un aula válida.')
        .toInt()
        .bail()
        .custom(async (idAula, { req }) => {
            const aula = await aulasM.buscar(idAula);
            if (req.body.plazas && Number(req.body.plazas) > Number(aula.capacidad)) {
                throw new Error(`Las plazas (${req.body.plazas}) superan la capacidad del aula (${aula.capacidad}).`);
            }
        })
];

// ==========================================
// 2. DOCENTES
// ==========================================
const reglasDocente = [
    body('nombre')
        .trim()
        .notEmpty().withMessage('El nombre del docente es obligatorio.')
        .isLength({ max: 100 }).withMessage('El nombre no puede superar los 100 caracteres.'),
    body('especialidad')
        .trim()
        .notEmpty().withMessage('La especialidad es obligatoria.')
        .isLength({ max: 100 }).withMessage('La especialidad no puede superar los 100 caracteres.'),
    body('activo')
        .customSanitizer((valor) => (valor ? 1 : 0))
];

// ==========================================
// 3. AULAS
// ==========================================
const reglasAula = [
    body('nombre')
        .trim()
        .notEmpty().withMessage('El nombre del aula es obligatorio.')
        .isLength({ max: 100 }).withMessage('El nombre no puede superar los 100 caracteres.'),

    body('capacidad')
        .isInt({ min: 1 }).withMessage('La capacidad debe ser un número entero positivo.')
        .toInt(),

    body('estado')
        .isIn(['activa', 'inactiva']).withMessage('El estado del aula no es válido.')
];

// ==========================================
// 4. USUARIOS
// ==========================================
const reglasUsuarioBase = [
    body('nombre')
        .trim()
        .notEmpty().withMessage('El nombre del usuario es obligatorio.')
        .isLength({ max: 100 }).withMessage('El nombre no puede superar los 100 caracteres.'),

    body('email')
        .trim()
        .notEmpty().withMessage('El correo electrónico es obligatorio.')
        .isEmail().withMessage('El formato del correo electrónico no es válido.')
        .normalizeEmail()
        .bail()
        .custom(async (email, { req }) => {
            const existente = await usuariosM.buscarPorEmail(email);
            const idEditado = req.params.id ? Number(req.params.id) : null;

            if (existente && existente.id_usuario !== idEditado) {
                throw new Error('Ya existe un usuario registrado con ese correo.');
            }
        }),

    body('rol')
        .isIn(['usuario', 'admin']).withMessage('El rol seleccionado no es válido.'),

    body('activo')
        .customSanitizer((valor) => (valor ? 1 : 0))
];

const reglasUsuarioCrear = [
    ...reglasUsuarioBase,
    body('password')
        .notEmpty().withMessage('La contraseña es obligatoria.')
        .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres.')
];

const reglasUsuarioEditar = [
    ...reglasUsuarioBase,
    body('password')
        .optional({ values: 'falsy' })
        .isLength({ min: 6 }).withMessage('La nueva contraseña debe tener al menos 6 caracteres.')
];

module.exports = {
    reglasCurso,
    reglasDocente,
    reglasAula,
    reglasUsuarioCrear,
    reglasUsuarioEditar
};