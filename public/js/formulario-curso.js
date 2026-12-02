const fechaInicio = document.getElementById('curso-inicio');
const fechaFin = document.getElementById('curso-fin');

function validarFechas() {
    const fechasInvertidas = fechaInicio.value && fechaFin.value && fechaFin.value < fechaInicio.value;
    fechaFin.setCustomValidity(fechasInvertidas
        ? 'La fecha de finalización no puede ser anterior a la de inicio.'
        : '');
}

fechaInicio.addEventListener('input', validarFechas);
fechaFin.addEventListener('input', validarFechas);
validarFechas();
