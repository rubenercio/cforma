const requiereSesion = (req, res, next) => {
    if (!req.session.usuario) {
        return res.redirect('/autenticacion/login');
    }
    next();
};

const requiereAdmin = (req, res, next) => {

};

module.exports = { requiereSesion, requiereAdmin };