const { body } = require('express-validator');
const docentesM = require('../models/docentesM');
const aulasM = require('../models/aulasM');

// 1. COURSES
const reglasCurso = [
    body('nombre')
        .trim()
        .notEmpty().withMessage('The course name is required.')
        .isLength({ max: 100 }).withMessage('The name must be at most 100 characters.'),

    body('horario')
        .trim()
        .notEmpty().withMessage('The schedule is required.')
        .isLength({ max: 100 }).withMessage('The schedule must be at most 100 characters.'),

    body('fecha_inicio')
        .isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('The start date is required and must be valid.'),

    body('fecha_fin')
        .isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('The end date is required and must be valid.')
        .custom((fechaFin, { req }) => {
            if (req.body.fecha_inicio && fechaFin < req.body.fecha_inicio) {
                throw new Error('The end date cannot be before the start date.');
            }
            return true;
        }),

    body('plazas')
        .isInt({ min: 1 }).withMessage('The number of seats must be a positive integer.')
        .toInt(),

    body('estado')
        .isIn(['activo', 'inactivo']).withMessage('The selected status is invalid.'),

    body('id_docente')
        .isInt({ min: 1 }).withMessage('Select a valid instructor.')
        .bail()
        .toInt()
        .custom(async (idDocente) => {
            const docente = await docentesM.buscar(idDocente); 
            if (!docente) {
                throw new Error('The selected instructor does not exist.');
            }
            else if (!docente.activo) {
                throw new Error('The selected instructor is inactive.');
            }
        }),

    body('id_aula')
        .isInt({ min: 1 }).withMessage('Select a valid classroom.')
        .bail()
        .toInt()
        .custom(async (idAula, { req }) => {
            const aula = await aulasM.buscar(idAula);
            if (!aula) {
                throw new Error('The selected classroom does not exist.');
            }
            else if (aula.estado !== 'activa') {
                throw new Error('The selected classroom is inactive.');
            }
            if (req.body.plazas && Number(req.body.plazas) > Number(aula.capacidad)) {
                throw new Error(`The number of seats (${req.body.plazas}) exceeds the classroom capacity (${aula.capacidad}).`);
            }
        })
];

// 2. INSTRUCTORS
const reglasDocente = [
    body('email')
        .trim()
        .isLength({ max: 150 }).withMessage('The email address must be at most 150 characters.')
        .bail()
        .isEmail().withMessage('Enter a valid email address.'),
    body('telefono')
        .isString().withMessage('Enter a valid phone number.')
        .bail()
        .trim()
        .isLength({ min: 1, max: 20 }).withMessage('The phone number must be 1 to 20 characters long.'),
    body('nombre')
        .trim()
        .notEmpty().withMessage('The instructor name is required.')
        .isLength({ max: 100 }).withMessage('The name must be at most 100 characters.'),
    body('especialidad')
        .trim()
        .notEmpty().withMessage('The specialty is required.')
        .isLength({ max: 100 }).withMessage('The specialty must be at most 100 characters.'),
    body('activo')
        .customSanitizer((valor) => (valor ? 1 : 0))
];

// 3. CLASSROOMS
const reglasAula = [
    body('edificio')
        .isString().withMessage('The building is required.')
        .bail()
        .trim()
        .isLength({ min: 1, max: 50 }).withMessage('The building must be 1 to 50 characters long.'),
    body('planta')
        .optional({ values: 'null' })
        .isString().withMessage('Enter a valid floor.')
        .bail()
        .trim()
        .isLength({ max: 20 }).withMessage('The floor must be at most 20 characters.'),
    body('nombre')
        .trim()
        .notEmpty().withMessage('The classroom name is required.')
        .isLength({ max: 50 }).withMessage('The classroom name must be at most 50 characters.'),

    body('capacidad')
        .isInt({ min: 1 }).withMessage('The capacity must be a positive integer.')
        .toInt(),

    body('estado')
        .isIn(['activa', 'inactiva']).withMessage('The classroom status is invalid.')
];

// 4. USERS
const reglasUsuarioBase = [
    body('nombre')
        .trim()
        .notEmpty().withMessage('The user name is required.')
        .isLength({ max: 100 }).withMessage('The name must be at most 100 characters.'),

    body('email')
        .trim()
        .notEmpty().withMessage('The email address is required.')
        .isEmail().withMessage('The email address format is invalid.')
        .isLength({ max: 150 }).withMessage('The email address must be at most 150 characters.')
        .normalizeEmail()
        .bail()
];

const reglasLogin = [
    body('email')
        .isString().withMessage('The email address is required.')
        .bail()
        .trim()
        .notEmpty().withMessage('The email address is required.')
        .bail()
        .isEmail().withMessage('Enter a valid email address.'),
    body('password')
        .isString().withMessage('The password is required.')
        .bail()
        .notEmpty().withMessage('The password is required.')
];

const reglasUsuarioRegistro = [
    ...reglasUsuarioBase,
    body('password')
        .isString().withMessage('The password is required.')
        .bail()
        .notEmpty().withMessage('The password is required.')
        .bail()
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{6,10}$/)
        .withMessage('The password must be 6 to 10 characters long and include an uppercase letter, a lowercase letter, a number, and a symbol.'),
    
    body('repass')
        .isString().withMessage('Confirm your password.')
        .bail()
        .notEmpty().withMessage('Confirm your password.')
        .bail()
        .custom((repass, { req }) => repass === req.body.password)
        .withMessage('The passwords do not match.')
];

const reglasUsuarioEditar = [
    ...reglasUsuarioBase,
    body('password')
        .optional({ values: 'falsy' })
        .isString().withMessage('Enter a valid password.')
        .bail()
        .isLength({ min: 6 }).withMessage('The new password must be at least 6 characters long.'),
    body('rol')
        .custom(rol => rol === 'alumno' || rol === 'admin')
        .withMessage('Select a valid role.'),
    body('activo')
        .custom(activo => activo === undefined || activo === '1' || activo === 1)
        .withMessage('The user status is invalid.')
        .bail()
        .customSanitizer(activo => activo === undefined ? 0 : 1)
];

function validarIdRuta(req, res, next, id) {
    if (/^[1-9][0-9]{0,9}$/.test(id) && Number(id) <= 4294967295) {
        return next();
    }

    const mensaje = 'The ID must be a valid positive integer.';
    res.vary('Accept');
    if (req.accepts(['html', 'json']) === 'json') {
        return res.status(400).json({ ok: false, error: mensaje });
    }
    return res.status(400).render('error', {
        titulo: 'Invalid ID', status: 400, mensaje, usuario: req.session?.usuario
    });
}

module.exports = {
    validarIdRuta,
    reglasCurso,
    reglasDocente,
    reglasAula,
    reglasLogin,
    reglasUsuarioRegistro,
    reglasUsuarioEditar
};