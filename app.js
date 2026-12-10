const express = require('express');
const app = express();
const path = require('path');
const fs = require('fs');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const { randomBytes } = require('crypto');

const PORT = 3000;


const pool = require('./config/db');

pool.getConnection()
    .then(() => console.log('Connected to the database ✔'))
    .catch(err => {
        console.error('Could not connect to the database ✘', err);
        process.exit(1);
});

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
    secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
    cookie: { sameSite: 'lax' },
    resave: false,
    saveUninitialized: false
}));

/* ======================
     STATIC FILES
   ====================== */
app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
});

app.use(express.static(path.join(__dirname, 'public')));

/* ======================
     VIEW ENGINE
   ====================== */
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

/* ======================
     ROUTES
   ====================== */
const indexRoutes = require('./routes/indexR');
const cursosRoutes = require('./routes/cursosR');
const aulasRoutes = require('./routes/aulasR');
const docentesRoutes = require('./routes/docentesR');
const matriculasRoutes = require('./routes/matriculasR');
const usuariosRoutes = require('./routes/usuariosR');
const adminRoutes = require('./routes/adminR');
const apiRoutes = require('./routes/api');
const { requiereSesion, requiereAdmin } = require('./middlewares/autenticacion');

app.use('/', indexRoutes);
app.use('/usuarios', usuariosRoutes);
app.use('/cursos', requiereSesion, cursosRoutes);
app.use('/aulas', requiereSesion, aulasRoutes);
app.use('/docentes', requiereSesion, docentesRoutes);
app.use('/matriculas', requiereSesion, matriculasRoutes);   
app.use('/admin', requiereAdmin, adminRoutes);

app.use('/api', apiRoutes);

app.use((req, res, next) => {
    // Return JSON for API requests
    if (req.headers.accept?.includes('application/json') || req.xhr) {
        return res.status(404).json({ error: 'API resource not found' });
    }

    res.status(404).render('error', {
        titulo: '404 - Page not found',
        status: 404,
        mensaje: `The path "${req.originalUrl}" does not exist on this server.`,
        usuario: req.session?.usuario || null
    });
});

app.use((err, req, res, next) => {
    console.error('Server error:', err.code || err.name);

    const status = err.status || 500;

    if (req.originalUrl.startsWith('/api')) {
        return res.status(status).json({ error: status >= 500 ? 'Internal server error' : err.message });
    }

    res.status(status).render('error', {
        titulo: `Error ${status}`,
        status,
        mensaje: status >= 500 ? 'An unexpected error occurred. Please try again later.' : err.message,
        usuario: req.session?.usuario || null
    });
});

app.listen(PORT, () => {
    console.log(`Training center website running at http://localhost:${PORT}`);
});