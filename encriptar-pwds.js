const bcrypt = require('bcrypt');
const pool = require('./config/db');

const formatoBcrypt = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

async function encriptarPasswords() {
    try {
        const [usuarios] = await pool.execute(
            'SELECT id_usuario, password FROM usuarios'
        );

        let actualizados = 0;

        for (const { id_usuario, password } of usuarios) {
            if (formatoBcrypt.test(password)) continue;

            const hash = await bcrypt.hash(password, 10);
            const [resultado] = await pool.execute(
                'UPDATE usuarios SET password = ? WHERE id_usuario = ?', [hash, id_usuario]
            );
            actualizados += resultado.affectedRows;
        }

        console.log(`Contraseñas migradas: ${actualizados}`);
    } catch (err) {
        console.error('La migración falló. Revisa la conexión y la columna password.');
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

encriptarPasswords();