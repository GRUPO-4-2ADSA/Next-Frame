var analiseOrcamentoModel = require("../models/analiseOrcamentoModel");
var estatistica = require("../utils/estatistica");

// Define a taxa mínima de risco médio conforme o perfil
function buscarTaxaMinima(perfilRisco) {

    var limitesRisco = {
        Conservador: 60,
        Moderado: 45,
        Arrojado: 30
    };

    return limitesRisco[perfilRisco];
}

// Busca e valida o perfil de risco da empresa
function buscarPerfilRisco(idUsuario) {

    return analiseOrcamentoModel.buscarPerfilRisco(idUsuario)
        .then(function (resultado) {

            if (!resultado[0] || !resultado[0].perfil_risco) {
                return {
                    perfilRisco: null,
                    taxaMinimaRiscoMedio: null
                };
            }

            var perfilRisco = resultado[0].perfil_risco;
            var taxaMinimaRiscoMedio = buscarTaxaMinima(perfilRisco);

            if (taxaMinimaRiscoMedio === undefined) {
                throw {
                    status: 400,
                    mensagem: "Perfil de risco inválido."
                };
            }

            return {
                perfilRisco: perfilRisco,
                taxaMinimaRiscoMedio: taxaMinimaRiscoMedio
            };
        });
}

// Calcula as porcentagens de um cenário
function calcularPorcentagens(filme) {

    var quantidadeFilmes = Number(filme.quantidadeFilmes) || 0;
    var quantidadeSuperavit = Number(filme.quantidadeSuperavit) || 0;
    var quantidadeDeficit = Number(filme.quantidadeDeficit) || 0;
    var quantidadeNeutro = Number(filme.quantidadeNeutro) || 0;

    var porcentagemSuperavit = 0;
    var porcentagemDeficit = 0;
    var porcentagemNeutro = 0;

    if (quantidadeFilmes > 0) {

        porcentagemSuperavit = Number(
            ((quantidadeSuperavit / quantidadeFilmes) * 100).toFixed(2)
        );

        porcentagemDeficit = Number(
            ((quantidadeDeficit / quantidadeFilmes) * 100).toFixed(2)
        );

        porcentagemNeutro = Number(
            ((quantidadeNeutro / quantidadeFilmes) * 100).toFixed(2)
        );
    }

    return {
        orcamento: Number(filme.orcamento),
        porcentagemSuperavit: porcentagemSuperavit,
        porcentagemDeficit: porcentagemDeficit,
        porcentagemNeutro: porcentagemNeutro,
        quantidadeSuperavit: quantidadeSuperavit,
        quantidadeNeutro: quantidadeNeutro,
        quantidadeDeficit: quantidadeDeficit,
        quantidadeFilmes: quantidadeFilmes
    };
}

// Organiza os resultados dos cinco cenários
function montarAnalise(resultadoFilmes, dadosPerfil) {

    var analise = {
        perfilRisco: dadosPerfil.perfilRisco,
        taxaMinimaRiscoMedio: dadosPerfil.taxaMinimaRiscoMedio
    };

    for (var i = 0; i < resultadoFilmes.length; i++) {

        var filme = resultadoFilmes[i];

        analise[filme.nome] = calcularPorcentagens(filme);
    }

    return analise;
}

// Calcula o retorno por dólar e desconsidera registros inválidos
function obterRetornosValidos(resultadoFilmes) {

    var retornosValidos = [];

    for (var i = 0; i < resultadoFilmes.length; i++) {

        var filme = resultadoFilmes[i];

        if (
            filme.orcamento != null &&
            filme.receita != null &&
            filme.orcamento !== "" &&
            filme.receita !== ""
        ) {

            var orcamento = Number(filme.orcamento);
            var receita = Number(filme.receita);

            if (
                Number.isFinite(orcamento) &&
                Number.isFinite(receita) &&
                orcamento > 0 &&
                receita >= 0
            ) {

                var retornoPorDolar = receita / orcamento;

                if (Number.isFinite(retornoPorDolar)) {
                    retornosValidos.push(retornoPorDolar);
                }
            }
        }
    }

    return retornosValidos;
}

// Calcula a mediana dos retornos de todos os filmes do gênero
function calcularMedianaGeral(filmesGenero) {

    var retornos = obterRetornosValidos(filmesGenero);

    if (retornos.length === 0) {
        return null;
    }

    retornos.sort(function (a, b) {
        return a - b;
    });

    var meio = Math.floor(retornos.length / 2);

    var mediana;

    if (retornos.length % 2 === 0) {

        mediana = (
            retornos[meio - 1] +
            retornos[meio]
        ) / 2;

    } else {

        mediana = retornos[meio];
    }

    if (!Number.isFinite(mediana)) {
        return null;
    }

    return mediana;
}

// Calcula a média dos 10% melhores filmes semelhantes
function calcularMediaMelhoresSemelhantes(filmesSemelhantes) {

    var retornos = obterRetornosValidos(filmesSemelhantes);

    if (retornos.length === 0) {
        return null;
    }

    // Ordena do maior retorno para o menor
    retornos.sort(function (a, b) {
        return b - a;
    });

    // Seleciona os 10% melhores, arredondando para cima
    var quantidadeSelecionada = Math.max(
        1,
        Math.ceil(retornos.length * 0.10)
    );

    var somaRetornos = 0;

    for (var i = 0; i < quantidadeSelecionada; i++) {
        somaRetornos += retornos[i];
    }

    var retornoMedio = somaRetornos / quantidadeSelecionada;

    if (!Number.isFinite(retornoMedio)) {
        return null;
    }

    return {
        retornoMedio: retornoMedio,
        quantidadeFilmesValidos: retornos.length,
        quantidadeSelecionada: quantidadeSelecionada
    };
}

function calcularRetornosPioresSemelhantes(filmesSemelhantes) {

    var retornos = obterRetornosValidos(filmesSemelhantes);

    if (retornos.length === 0) {
        return null;
    }

    // Ordena do menor retorno para o maior
    retornos.sort(function (a, b) {
        return a - b;
    });

    // Seleciona os 10% piores, arredondando para cima
    var quantidadeSelecionada = Math.max(
        1,
        Math.ceil(retornos.length * 0.10)
    );

    var somaRetornos = 0;

    for (var i = 0; i < quantidadeSelecionada; i++) {
        somaRetornos += retornos[i];
    }

    var retornoMedio = somaRetornos / quantidadeSelecionada;

    if (!Number.isFinite(retornoMedio)) {
        return null;
    }

    return {
        retornoMedio: retornoMedio,
        retornoMediano: estatistica.mediana(retornos.slice(0, quantidadeSelecionada)),
        quantidadeFilmesValidos: retornos.length,
        quantidadeSelecionada: quantidadeSelecionada
    };
}

// Formata um retorno por dólar
function formatarRetorno(valor) {

    return valor.toFixed(2).replace(".", ",") + "x";
}

// Calcula os dois indicadores e a comparação entre eles
function calcularRoiMelhorCenario(filmesSemelhantes, filmesGenero) {

    var resultadoMelhores = calcularMediaMelhoresSemelhantes(
        filmesSemelhantes
    );

    var medianaGeral = calcularMedianaGeral(filmesGenero);

    if (!resultadoMelhores) {
        return null;
    }

    var retornoMedio = resultadoMelhores.retornoMedio;

    var detalhe = "MEDIANA GERAL DO GÊNERO INDISPONÍVEL";
    var diferenca = null;
    var medianaFormatada = null;
    var medianaArredondada = null;

    if (medianaGeral !== null && medianaGeral > 0) {

        diferenca = retornoMedio - medianaGeral;

        if (diferenca > 0) {

            detalhe =
                formatarRetorno(diferenca) +
                " ACIMA DA MEDIANA GERAL DO GÊNERO (" +
                formatarRetorno(medianaGeral) + ")";

        } else if (diferenca < 0) {

            detalhe =
                formatarRetorno(Math.abs(diferenca)) +
                " ABAIXO DA MEDIANA GERAL DO GÊNERO (" +
                formatarRetorno(medianaGeral) + ")";

        } else {

            detalhe =
                "IGUAL À MEDIANA GERAL DO GÊNERO (" +
                formatarRetorno(medianaGeral) + ")";
        }

        medianaArredondada = Number(medianaGeral.toFixed(4));
        medianaFormatada = formatarRetorno(medianaGeral);
    }

    var diferencaFormatada = null;

    if (diferenca !== null) {
        diferencaFormatada = Number(diferenca.toFixed(4));
    }

    return {
        valor: formatarRetorno(retornoMedio),

        retornoMedio: Number(retornoMedio.toFixed(4)),

        medianaGeral: medianaArredondada,

        medianaFormatada: medianaFormatada,

        diferenca: diferencaFormatada,

        detalhe: detalhe,

        quantidadeFilmesValidos:
            resultadoMelhores.quantidadeFilmesValidos,

        quantidadeSelecionada:
            resultadoMelhores.quantidadeSelecionada
    };
}

// Calcula os indicadores e a comparação do pior cenário
function calcularRoiPiorCenario(filmesSemelhantes, filmesGenero) {

    var resultadoPiores = calcularRetornosPioresSemelhantes(
        filmesSemelhantes
    );

    var medianaGeral = calcularMedianaGeral(filmesGenero);

    if (!resultadoPiores) {
        return null;
    }

    var retornoMediano = resultadoPiores.retornoMediano;

    var detalhe = "MEDIANA GERAL DO GÊNERO INDISPONÍVEL";
    var diferenca = null;
    var medianaFormatada = null;
    var medianaArredondada = null;

    if (medianaGeral !== null) {

        if (retornoMediano < medianaGeral) {

            diferenca = medianaGeral - retornoMediano;

            detalhe =
                formatarRetorno(diferenca) +
                " abaixo da mediana geral do gênero (" +
                formatarRetorno(medianaGeral) + ")";

        } else if (retornoMediano > medianaGeral) {

            diferenca = retornoMediano - medianaGeral;

            detalhe =
                formatarRetorno(diferenca) +
                " acima da mediana geral do gênero (" +
                formatarRetorno(medianaGeral) + ")";

        } else {

            diferenca = 0;

            detalhe =
                "IGUAL À MEDIANA GERAL DO GÊNERO (" +
                formatarRetorno(medianaGeral) + ")";
        }

        medianaArredondada = Number(medianaGeral.toFixed(4));
        medianaFormatada = formatarRetorno(medianaGeral);
    }

    var diferencaFormatada = null;

    if (diferenca !== null) {
        diferencaFormatada = Number(diferenca.toFixed(4));
    }

    return {
        valor: formatarRetorno(retornoMediano),

        retornoMediano: Number(retornoMediano.toFixed(4)),
        retornoMedio: Number(resultadoPiores.retornoMedio.toFixed(4)),

        medianaGeral: medianaArredondada,

        medianaFormatada: medianaFormatada,

        diferenca: diferencaFormatada,

        detalhe: detalhe,

        quantidadeFilmesValidos:
            resultadoPiores.quantidadeFilmesValidos,

        quantidadeSelecionada:
            resultadoPiores.quantidadeSelecionada
    };
}

// Controller principal

function analisarOrcamento(req, res) {

    var orcamento = Number(req.body.orcamentoServer);
    var genero = req.body.generoServer;
    var idUsuario = Number(req.body.idUsuarioServer);

    if (
        req.body.orcamentoServer == null ||
        req.body.orcamentoServer === "" ||
        !Number.isFinite(orcamento) ||
        orcamento <= 0
    ) {
        return res.status(400).json({
            mensagem: "Orçamento inválido."
        });
    }

    if (typeof genero !== "string" || genero.trim() === "") {
        return res.status(400).json({
            mensagem: "Gênero inválido."
        });
    }

    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        return res.status(400).json({
            mensagem: "ID do usuário inválido."
        });
    }

    genero = genero.trim();

    buscarPerfilRisco(idUsuario)

        .then(function (dadosPerfil) {

            return analiseOrcamentoModel.buscarFilmesPorOrcamento(
                orcamento,
                genero
            ).then(function (resultadoFilmes) {

                var analise = montarAnalise(
                    resultadoFilmes,
                    dadosPerfil
                );

                return analiseOrcamentoModel.buscarFilmesSemelhantesMelhorCenario(
                    orcamento,
                    genero
                ).then(function (filmesSemelhantes) {

                    return analiseOrcamentoModel.buscarFilmesPorGenero(
                        genero
                    ).then(function (filmesGenero) {

                        analise.roiMelhorCenario =
                            calcularRoiMelhorCenario(
                                filmesSemelhantes,
                                filmesGenero
                            );

                        analise.roiPiorCenario =
                            calcularRoiPiorCenario(
                                filmesSemelhantes,
                                filmesGenero
                            );

                        return analiseOrcamentoModel.buscarDistribuicaoRoi(
                            orcamento,
                            genero
                        ).then(function (resultadoRoi) {

                            var dadosRoi = {};

                            if (resultadoRoi.length > 0) {
                                dadosRoi = resultadoRoi[0];
                            }

                            var quantidadeTotal = Number(dadosRoi.quantidadeTotal);

                            if (!quantidadeTotal) {
                                quantidadeTotal = 0;
                            }

                            var quantidadeRoiMenorUm = Number(dadosRoi.quantidadeRoiMenorUm);

                            if (!quantidadeRoiMenorUm) {
                                quantidadeRoiMenorUm = 0;
                            }

                            var quantidadeRoiAteUmMeio = Number(dadosRoi.quantidadeRoiAteUmMeio);

                            if (!quantidadeRoiAteUmMeio) {
                                quantidadeRoiAteUmMeio = 0;
                            }

                            var quantidadeRoiAteDois = Number(dadosRoi.quantidadeRoiAteDois);

                            if (!quantidadeRoiAteDois) {
                                quantidadeRoiAteDois = 0;
                            }

                            var quantidadeRoiAcimaDois = Number(dadosRoi.quantidadeRoiAcimaDois);

                            if (!quantidadeRoiAcimaDois) {
                                quantidadeRoiAcimaDois = 0;
                            };

                            var quantidadeRetornoPositivo =
                                quantidadeRoiAteUmMeio +
                                quantidadeRoiAteDois +
                                quantidadeRoiAcimaDois;

                            var porcentagemRetornoPositivo = 0;

                            if (quantidadeTotal > 0) {
                                porcentagemRetornoPositivo = Number(
                                    (
                                        quantidadeRetornoPositivo /
                                        quantidadeTotal * 100
                                    ).toFixed(2)
                                );
                            }

                            analise.distribuicaoRoi = {
                                quantidadeTotal: quantidadeTotal,
                                quantidadeRetornoPositivo: quantidadeRetornoPositivo,
                                porcentagemRetornoPositivo: porcentagemRetornoPositivo,
                                faixas: [
                                    quantidadeRoiMenorUm,
                                    quantidadeRoiAteUmMeio,
                                    quantidadeRoiAteDois,
                                    quantidadeRoiAcimaDois
                                ]
                            };

                            return analise;
                        });
                    });
                });
            });
        })

        .then(function (analise) {

            return res.status(200).json(analise);
        })

        .catch(function (erro) {

            console.log(erro);

            return res.status(erro.status || 500).json({
                mensagem: erro.mensagem ||
                    "Erro ao analisar os filmes por orçamento."
            });
        });
}


module.exports = {
    analisarOrcamento
};
