function registrarLog(idUsuario, acao, descricao) {
    fetch("/log-servico/registrar", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            idUsuarioServer: idUsuario,
            acaoServer: acao,
            descricaoServer: descricao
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
