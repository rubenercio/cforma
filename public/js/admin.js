document.addEventListener('click', async (e) => {
    const btn = e.target.closest('.btn-estado');
    if (!btn) return;

    const esBaja = btn.dataset.accion === 'baja';
    const textoConfirm = esBaja
        ? '¿Seguro que deseas dar de baja este registro?'
        : '¿Seguro que deseas reactivar este registro?';

    if (!confirm(textoConfirm)) return;
    btn.disabled = true;

    try {
        const resp = await fetch(btn.dataset.url, {
            method: 'POST',
            headers: { Accept: 'application/json' }
        });
        const datos = await resp.json();
        if (!resp.ok || !datos.ok) throw new Error(datos.error || 'Error en el servidor');

        const fila = btn.closest('tr');
        const badge = fila.querySelector('.badge-estado');

        if (esBaja) {
            badge.classList.replace('bg-success', 'bg-secondary');
            badge.textContent = 'Inactivo';
            
            btn.classList.replace('btn-outline-danger', 'btn-outline-success');
            btn.textContent = 'Reactivar';
            btn.title = 'Reactivar';
            btn.dataset.accion = 'reactivar';
            btn.dataset.url = btn.dataset.url.replace('/eliminar/', '/reactivar/');
        } else {
            badge.classList.replace('bg-secondary', 'bg-success');
            badge.textContent = 'Activo';
            
            btn.classList.replace('btn-outline-success', 'btn-outline-danger');
            btn.textContent = 'Dar de baja';
            btn.title = 'Dar de baja';
            btn.dataset.accion = 'baja';
            btn.dataset.url = btn.dataset.url.replace('/reactivar/', '/eliminar/');
        }

        const tabActivas = document.querySelector('#tabActivas');
        const tabCanceladas = document.querySelector('#tabCanceladas');

        if (tabActivas && tabCanceladas) {
            const tabDestino = esBaja ? tabCanceladas : tabActivas;
            const tbodyDestino = tabDestino.querySelector('tbody');

            if (!tbodyDestino) {
                // Si la pestaña destino estaba vacía y tabla.ejs no pintó <table>, recargamos
                location.reload();
                return;
            }

            const filaVacia = tbodyDestino.querySelector('tr td[colspan]')?.closest('tr');
            if (filaVacia) filaVacia.remove();

            tbodyDestino.appendChild(fila);

            const badgeActivas = document.querySelector('[data-bs-target="#tabActivas"] .badge');
            const badgeCanceladas = document.querySelector('[data-bs-target="#tabCanceladas"] .badge');

            if (badgeActivas && badgeCanceladas) {
                const delta = esBaja ? -1 : 1;
                badgeActivas.textContent = Number(badgeActivas.textContent) + delta;
                badgeCanceladas.textContent = Number(badgeCanceladas.textContent) - delta;
            }
        }
    } catch (err) {
        console.error(err);
        alert(err.message);
    } finally {
        btn.disabled = false;
    }
});