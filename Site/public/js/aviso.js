const mostrarAviso = (() => {
    let fila = Promise.resolve();

    return function (mensagem) {
        fila = fila.then(() => new Promise(resolve => {
            const aviso = document.createElement('dialog');
            aviso.className = 'aviso-nextframe';
            aviso.setAttribute('aria-labelledby', 'titulo-aviso-nextframe');
            aviso.setAttribute('aria-describedby', 'mensagem-aviso-nextframe');
            aviso.innerHTML = `
                <h2 id="titulo-aviso-nextframe">Aviso</h2>
                <p id="mensagem-aviso-nextframe"></p>
                <form method="dialog">
                    <button type="submit" autofocus>OK</button>
                </form>
            `;
            aviso.querySelector('p').textContent = String(mensagem);
            aviso.addEventListener('close', () => {
                aviso.remove();
                resolve();
            }, { once: true });
            document.body.appendChild(aviso);
            aviso.showModal();
        }));
        return fila;
    };
})();
