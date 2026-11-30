
const sazonalidadeModel = require("../models/sazonalidadeModel");

function buscarMaiorSazonalidade(req, res) {

    const genero = req.params.genero;

    if (!genero) {
        return res.status(400).json({
            erro: true,
            mensagem: "Gênero não informado ou inválido."
        });
    }

    sazonalidadeModel.buscarMaiorSazonalidade(genero)
        .then((resultado) => {

            if (resultado.length === 0) {
                return res.status(404).json({
                    erro: true,
                    mensagem: "Não existem registros de interesse para este gênero nos últimos cinco anos."
                });
            }

            const meses = [
                "JANEIRO",
                "FEVEREIRO",
                "MARÇO",
                "ABRIL",
                "MAIO",
                "JUNHO",
                "JULHO",
                "AGOSTO",
                "SETEMBRO",
                "OUTUBRO",
                "NOVEMBRO",
                "DEZEMBRO"
            ];

            const dados = resultado[0];

            res.status(200).json({
                erro: false,
                mes: dados.mes,
                nomeMes: meses[dados.mes - 1],
                media: Number(dados.media),
                quantidade: dados.quantidade
            });

        })
        .catch((erro) => {
            console.error("Erro ao buscar maior sazonalidade:", erro);

            res.status(500).json({
                erro: true,
                mensagem: "Erro ao calcular a sazonalidade."
            });
        });
}

module.exports = {
    buscarMaiorSazonalidade
};