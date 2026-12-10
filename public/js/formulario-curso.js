const fechaInicio = document.getElementById('curso-inicio');
const fechaFin = document.getElementById('curso-fin');

function validarFechas() {
    const fechasInvertidas = fechaInicio.value && fechaFin.value && fechaFin.value < fechaInicio.value;
    fechaFin.setCustomValidity(fechasInvertidas
        ? 'The end date cannot be before the start date.'
        : '');
}

fechaInicio.addEventListener('input', validarFechas);
fechaFin.addEventListener('input', validarFechas);
validarFechas();
