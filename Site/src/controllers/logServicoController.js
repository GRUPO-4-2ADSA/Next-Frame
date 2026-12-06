var logServicoModel = require("../models/logServicoModel");

function registrar(req, res) {
    var idUsuario = req.body.idUsuarioServer;
    var acao = req.body.acaoServer;
    var descricao = req.body.descricaoServer;

    if (idUsuario == undefined || acao == undefined || descricao == undefined) {
        res.status(400).send("Preencha todos os campos!");
    } else {
        logServicoModel.registrar(idUsuario, acao, descricao)
            .then(function (resultado) {
                res.status(201).json(resultado);
            })
            .catch(function (erro) {
                console.log(erro);
                res.status(500).json(erro);
            });
    }
}

module.exports = {
    registrar
};