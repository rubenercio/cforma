const form = document.getElementById('formRegistro');

function marcarError(input, mensaje) {
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    input.classList.remove('is-valid');
    input.parentElement.querySelector('.respuesta-invalida').textContent = mensaje;
}

function marcarOk(input) {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    input.classList.add('is-valid');
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    let ok = true;
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const regexPass = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{6,10}$/;

    const { nombre, email, password, repass } = form.elements;

    [nombre].forEach(campo => {
        if (!campo.value.trim()) { marcarError(campo, 'Campo obligatorio'); ok = false; }
        else marcarOk(campo);
    });

    if (!regexEmail.test(email.value)) { marcarError(email, 'Correo electrónico no válido'); ok = false; }
    else marcarOk(email);

    if (!regexPass.test(password.value)) {
        marcarError(password, 'La contraseña no cumple los requisitos'); ok = false;
    } else marcarOk(password);

    if (repass.value !== password.value || !repass.value) {
        marcarError(repass, 'Las contraseñas no coinciden'); ok = false;
    } else marcarOk(repass);

    if (!ok) {
        form.querySelector('[aria-invalid=true]').focus();
        return;
    }

    form.submit();
});