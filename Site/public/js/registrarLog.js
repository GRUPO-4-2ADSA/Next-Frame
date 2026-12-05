function registrarLog(idUsuario, acao) {
    fetch("/log-servico/registrar", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            idUsuarioServer: idUsuario,
            acaoServer: acao
        })
    })
    .then(function (resposta) {
        if (!resposta.ok) {
            throw new Error("Erro ao registrar log.");
        }

        return resposta.json();
    })
    .catch(function (erro) {
        console.log(erro);
    });
}
