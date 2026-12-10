const path = require('path');
const multer = require('multer');

const extensiones = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const upload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, 'public/imagenes'),
        filename: (req, file, cb) => cb(null, file.originalname)
    }),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter(req, file, cb) {
        const extension = path.extname(file.originalname).toLowerCase();
        if (!extensiones.has(extension)) {
            const error = new Error('Select a JPG, JPEG, PNG, or WebP image.');
            error.status = 400;
            return cb(error);
        }
        cb(null, true);
    }
});

const subirImagen = (campo) => {
    const procesar = upload.single(campo);

    return (req, res, next) => procesar(req, res, (error) => {
        if (error?.code === 'LIMIT_FILE_SIZE') {
            error.status = 413;
            error.message = 'The image must be 2 MB or smaller.';
        }
        if (error) {
            req.errorImagen = {
                status: error.status || 400,
                mensaje: error.status ? error.message : 'Could not process the image upload.'
            };
            req.body ??= {};
        }
        next();
    });
};

module.exports = subirImagen;
