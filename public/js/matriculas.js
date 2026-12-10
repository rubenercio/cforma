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
        throw new Error('Your change was saved. Reload the page to see the updated enrollment.');
    }

    const vista = new DOMParser().parseFromString(await respuesta.text(), 'text/html');
    const actuales = document.querySelectorAll(selectorMatriculas);
    const actualizados = vista.querySelectorAll(selectorMatriculas);

    if (actualizados.length !== tablasMatriculas.length * 2 || actualizados.length !== actuales.length) {
        throw new Error('Your change was saved. Reload the page to see the updated enrollment.');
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
    const mensaje = cancelar ? 'Cancel this enrollment?' : 'Reactivate this enrollment?';
    if (!confirm(mensaje)) return;

    actualizandoMatriculas = true;
    try {
        const respuesta = await fetch(boton.dataset.url, {
            method: 'POST',
            headers: { Accept: 'application/json' }
        });
        const datos = await respuesta.json();
        if (!respuesta.ok || !datos.ok) {
            throw new Error(datos.error || 'Could not update the enrollment.');
        }

        await actualizarMatriculas();
    } catch (error) {
        alert(error.message);
    } finally {
        actualizandoMatriculas = false;
    }
});
