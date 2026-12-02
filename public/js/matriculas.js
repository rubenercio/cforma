const tablasMatriculas = ['#tabActivas', '#tabCanceladas'];
const selectorMatriculas = tablasMatriculas.flatMap(tabla => [
    `${tabla} tbody`,
    `[data-bs-target="${tabla}"] .badge`
]).join(', ');
let actualizandoMatriculas = false;

async function actualizarMatriculas() {
    const respuesta = await fetch('/matriculas', {
        headers: { Accept: 'text/html' },
        cache: 'no-store'
    });
    if (!respuesta.ok || respuesta.redirected) {
        throw new Error('El cambio se guardó, pero no se pudo actualizar la vista. Recarga la página.');
    }

    const vista = new DOMParser().parseFromString(await respuesta.text(), 'text/html');
    const actuales = document.querySelectorAll(selectorMatriculas);
    const actualizados = vista.querySelectorAll(selectorMatriculas);

    if (actualizados.length !== tablasMatriculas.length * 2 || actualizados.length !== actuales.length) {
        throw new Error('El cambio se guardó, pero no se pudo actualizar la vista. Recarga la página.');
    }

    const focoEnTabla = [...actuales].some(elemento => elemento.contains(document.activeElement));
    actuales.forEach((elemento, indice) => elemento.replaceWith(actualizados[indice]));
    if (focoEnTabla) {
        document.querySelector('[role="tab"][aria-selected="true"]')?.focus();
    }
}

document.addEventListener('click', async event => {
    const boton = event.target.closest('.btn-estado');
    if (!boton || actualizandoMatriculas) return;

    const cancelar = boton.dataset.accion === 'baja';
    const mensaje = cancelar ? '¿Cancelar esta matrícula?' : '¿Reactivar esta matrícula?';
    if (!confirm(mensaje)) return;

    actualizandoMatriculas = true;
    try {
        const respuesta = await fetch(boton.dataset.url, {
            method: 'POST',
            headers: { Accept: 'application/json' }
        });
        const datos = await respuesta.json();
        if (!respuesta.ok || !datos.ok) {
            throw new Error(datos.error || 'No se pudo actualizar la matrícula.');
        }

        await actualizarMatriculas();
    } catch (error) {
        alert(error.message);
    } finally {
        actualizandoMatriculas = false;
    }
});
