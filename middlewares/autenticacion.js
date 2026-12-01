const requiereSesion = (req, res, next) => {
    if (!req.session.usuario) {
        return res.redirect('/login');
    }
    next();
};

const requiereAdmin = (req, res, next) => {
    if (!req.session.usuario) {
        return res.redirect('/login');
    }
    if (req.session.usuario.rol != 'admin') {
        return res.status(403).render('error', { titulo: '403 - Acceso denegado', status: 403,
            mensaje: 'No tienes permisos de administrador para acceder a esta función.', usuario: req.session.usuario
         });
    }
    next();
};

const requiereAlumno = (req, res, next) => {
    if (!req.session.usuario) {
        return res.redirect('/login');
    }
    if (req.session.usuario.rol != 'alumno') {
        return res.status(403).render('error', {
            titulo: '403 - Acceso denegado', status: 403,
            mensaje: 'Debes ser alumno para acceder a esta función.', usuario: req.session.usuario
        });
    }
    next();
};

module.exports = { requiereSesion, requiereAdmin, requiereAlumno };