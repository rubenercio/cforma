const { body } = require('express-validator');
const docentesM = require('../models/docentesM');
const aulasM = require('../models/aulasM');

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
        .isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('La fecha de inicio es obligatoria y debe ser válida.'),

    body('fecha_fin')
        .isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('La fecha de finalización es obligatoria y debe ser válida.')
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
        .bail()
        .toInt()
        .custom(async (idDocente) => {
            if (!(await docentesM.buscar(idDocente))) {
                throw new Error('El docente seleccionado no existe.');
            }
        }),

    body('id_aula')
        .isInt({ min: 1 }).withMessage('Debes seleccionar un aula válida.')
        .bail()
        .toInt()
        .custom(async (idAula, { req }) => {
            const aula = await aulasM.buscar(idAula);
            if (!aula) {
                throw new Error('El aula seleccionada no existe.');
            }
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
        .bail(),
    
    body('activo')
        .customSanitizer((valor) => (valor ? 1 : 0))
];

const reglasLogin = [
    body('email')
        .isString().withMessage('El correo electrónico es obligatorio.')
        .bail()
        .trim()
        .notEmpty().withMessage('El correo electrónico es obligatorio.')
        .bail()
        .isEmail().withMessage('Introduce un correo electrónico válido.'),
    body('password')
        .isString().withMessage('La contraseña es obligatoria.')
        .bail()
        .notEmpty().withMessage('La contraseña es obligatoria.')
];

const reglasUsuarioRegistro = [
    ...reglasUsuarioBase,
    body('password')
        .isString().withMessage('La contraseña es obligatoria.')
        .bail()
        .notEmpty().withMessage('La contraseña es obligatoria.')
        .bail()
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{6,10}$/)
        .withMessage('La contraseña debe tener entre 6 y 10 caracteres e incluir mayúscula, minúscula, número y s\u00edmbolo.'),
    
    body('repass')
        .isString().withMessage('Repite la contraseña.')
        .bail()
        .notEmpty().withMessage('Repite la contraseña.')
        .bail()
        .custom((repass, { req }) => repass === req.body.password)
        .withMessage('Las contraseñas no coinciden.')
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
    reglasLogin,
    reglasUsuarioRegistro,
    reglasUsuarioEditar
};