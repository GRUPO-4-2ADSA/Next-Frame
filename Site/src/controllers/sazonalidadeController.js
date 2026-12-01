
const sazonalidadeModel = require("../models/sazonalidadeModel");

function buscarMaiorSazonalidade(req, res) {

    const genero = typeof req.params.genero === "string"
        ? req.params.genero.trim()
        : "";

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

            return res.status(200).json({
                erro: false,
                mes: dados.mes,
                nomeMes: meses[Number(dados.mes) - 1],
                media: Number(dados.media),
                quantidade: dados.quantidade
            });

        })
        .catch((erro) => {
            console.error("Erro ao buscar maior sazonalidade:", erro);

            return res.status(500).json({
                erro: true,
                mensagem: "Erro ao calcular a sazonalidade."
            });
        });
}

function buscarEstabilidadeInteresse(req, res) {

    const genero = req.params.genero;

    if (!genero) {
        return res.status(400).json({
            erro: true,
            mensagem: "Gênero não informado ou inválido."
        });
    }

    if (!genero) {
        return res.status(400).json({
            erro: true,
            mensagem: "Gênero não informado ou inválido."
        });
    }

    sazonalidadeModel.buscarEstabilidadeInteresse(genero)
        .then((resultado) => {

            if (resultado.length === 0) {
                return res.status(404).json({
                    erro: true,
                    mensagem: "Não existem dados suficientes para calcular a estabilidade."
                });
            }

            const dados = resultado[0];

            const quantidadeMeses = Number(dados.quantidadeMeses);
            const interessePico = Number(dados.interessePico);
            const mediana = Number(dados.mediana);

            if (
                quantidadeMeses !== 12 ||
                !Number.isFinite(interessePico) ||
                !Number.isFinite(mediana)
            ) {
                return res.status(404).json({
                    erro: true,
                    mensagem: "São necessários 12 meses de dados válidos para calcular a estabilidade."
                });
            }

            if (mediana <= 0) {
                return res.status(422).json({
                    erro: true,
                    mensagem: "Não é possível calcular a estabilidade porque a mediana é zero ou inválida."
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

            const indiceSazonalidade = interessePico / mediana;

            let classificacao;

            if (indiceSazonalidade <= 1.3) {
                classificacao = "ALTA";
            } else if (indiceSazonalidade <= 1.6) {
                classificacao = "MÉDIA";
            } else {
                classificacao = "BAIXA";
            }

            const percentualAcimaMediana =
                (indiceSazonalidade - 1) * 100;

            return res.status(200).json({
                erro: false,
                mes: dados.mes,
                nomeMes: meses[Number(dados.mes) - 1],
                interessePico: interessePico,
                mediana: mediana,
                indiceSazonalidade: indiceSazonalidade,
                percentualAcimaMediana: percentualAcimaMediana,
                classificacao: classificacao,
                quantidadeMeses: quantidadeMeses
            });

        })
        .catch((erro) => {

            console.error("Erro ao buscar estabilidade do interesse:", erro);

            return res.status(500).json({
                erro: true,
                mensagem: "Erro ao calcular a estabilidade do interesse."
            });
        });
}

module.exports = {
    buscarMaiorSazonalidade,
    buscarEstabilidadeInteresse
};
