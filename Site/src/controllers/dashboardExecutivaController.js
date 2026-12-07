let dashboardExecutivaModel = require("../models/dashboardExecutivaModel");
let estatistica = require("../utils/estatistica");

let FAIXAS_RISCO = {
    Conservador: { baixo: 80, medio: 60 },
    Moderado: { baixo: 65, medio: 45 },
    Arrojado: { baixo: 50, medio: 30 }
};

function classificarRisco(percentual, faixas) {
    if (percentual >= faixas.baixo) return "BAIXO";
    if (percentual >= faixas.medio) return "MÉDIO";
    return "ALTO";
}

function kpiRisco(req, res) {
    let idUsuario = Number(req.query.idUsuario);
    let genero = req.query.genero;
    let orcamento = Number(req.query.orcamento);

    if (!idUsuario || !genero || !orcamento) {
        return res.status(400).json({ erro: "Informe idUsuario, genero e orcamento." });
    }

    dashboardExecutivaModel.buscarPerfilPorUsuario(idUsuario)
        .then(function (empresas) {
            if (empresas.length === 0) {
                return res.status(404).json({ erro: "Empresa não encontrada." });
            }

            let perfil = empresas[0].perfil_risco;
            let faixas = FAIXAS_RISCO[perfil];

            if (!faixas) {
                return res.status(400).json({ erro: "Empresa sem perfil de risco válido." });
            }

            return dashboardExecutivaModel.contarFilmesRecorte(genero, orcamento)
                .then(function (resultado) {
                    let total = Number(resultado[0].total);
                    let positivos = Number(resultado[0].positivos);
                    let percentual = total ? (positivos / total) * 100 : 0;

                    res.json({
                        nivel: total ? classificarRisco(Math.round(percentual), faixas) : "SEM DADOS",
                        percentual: Math.round(percentual),
                        positivos: positivos,
                        total: total,
                        perfil: perfil,
                        faixas: faixas
                    });
                });
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json({ erro: "Erro ao calcular o risco histórico." });
        });
}

function obterPeriodoLancamento(filmes) {
    let anoInicio = null;
    let anoFim = null;

    for (const filme of filmes) {
        const ano = Number(filme.anoLancamento);
        if (!Number.isInteger(ano) || ano <= 0) continue;
        if (anoInicio === null || ano < anoInicio) anoInicio = ano;
        if (anoFim === null || ano > anoFim) anoFim = ano;
    }

    return { anoInicio, anoFim };
}

function kpiRoiMediano(req, res) {
    let genero = req.query.genero;
    let orcamento = Number(req.query.orcamento);

    if (!genero || !orcamento) {
        return res.status(400).json({ erro: "Informe genero e orcamento." });
    }

    dashboardExecutivaModel.listarRetornosDoGenero(genero)
        .then(function (filmes) {
            let retornosGenero = filmes.map(function (f) { return Number(f.retorno); });
            let filmesRecorte = filmes.filter(function (f) { return Number(f.orcamento) <= orcamento; });
            let retornosRecorte = filmesRecorte.map(function (f) { return Number(f.retorno); });
            let periodo = obterPeriodoLancamento(filmesRecorte);

            if (retornosRecorte.length === 0) {
                return res.json({
                    semDados: true,
                    totalRecorte: 0,
                    periodo,
                    totalGenero: retornosGenero.length
                });
            }

            let medianaRecorte = estatistica.mediana(retornosRecorte);
            let medianaGenero = estatistica.mediana(retornosGenero);
            let diferencaPct = ((medianaRecorte - medianaGenero) / medianaGenero) * 100;

            res.json({
                semDados: false,
                totalRecorte: retornosRecorte.length,
                periodo,
                totalGenero: retornosGenero.length,
                // usados pela financeira (em "X")
                retornoMediano: Number(medianaRecorte.toFixed(2)),
                retornoMedianoGenero: Number(medianaGenero.toFixed(2)),
                diferencaRetorno: Number((medianaRecorte - medianaGenero).toFixed(2)),
                // usados pela executiva (em %)
                roiMedianoPct: Math.round((medianaRecorte - 1) * 100),
                roiMedianoGeneroPct: Math.round((medianaGenero - 1) * 100),
                diferencaPct: Math.round(Math.abs(diferencaPct)),
                diferencaPctPrecisa: Number.isFinite(diferencaPct)
                    ? Number(Math.abs(diferencaPct).toFixed(1))
                    : null,
                posicao: diferencaPct >= 0 ? "ACIMA" : "ABAIXO"
            });
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json({ erro: "Erro ao calcular o ROI mediano." });
        });
}

function classificarCorrelacao(r) {
    if (r === null) return "SEM DADOS";
    let forca = Math.abs(r);
    if (forca >= 0.7) return "FORTE";
    if (forca >= 0.4) return "MODERADA";
    return "FRACA";
}

let FATOR_ORCAMENTO_MIN = 0.6;       // janela: 60% do orçamento...
let FATOR_ORCAMENTO_MAX = 1.4;       // ...até 140% do orçamento
let LIMITE_PONTOS_DESENHADOS = 400;  // teto de filmes normais desenhados

function graficoDispersao(req, res) {
    res.set("Cache-Control", "no-store");

    let genero = req.query.genero;
    let orcamento = Number(req.query.orcamento);
    let receita = Number(req.query.receita) || null;

    if (!genero || !orcamento) {
        return res.status(400).json({ erro: "Informe genero e orcamento." });
    }

    let orcamentoMin = Math.round(orcamento * FATOR_ORCAMENTO_MIN);
    let orcamentoMax = Math.round(orcamento * FATOR_ORCAMENTO_MAX);

    dashboardExecutivaModel.listarFilmesDoRecorte(genero, orcamentoMin, orcamentoMax)
        .then(function (resultado) {
            const periodo = obterPeriodoLancamento(resultado);
            let filmes = resultado.map(function (f) {
                return {
                    titulo: f.titulo,
                    orcamento: Number(f.orcamento),
                    receita: Number(f.receita)
                };
            });

            if (filmes.length === 0) {
                return res.json({ semDados: true, total: 0, periodo });
            }

            let x = filmes.map(function (f) { return f.orcamento; });
            let y = filmes.map(function (f) { return f.receita; });
            let retornos = filmes.map(function (f) { return f.receita / f.orcamento; });

            // estatística sempre com TODOS os filmes da janela
            let limites = estatistica.limitesIQR(retornos);
            let r = estatistica.correlacao(x, y);
            let reta = estatistica.regressao(x, y);

            let pontos = filmes.map(function (f, i) {
                return {
                    titulo: f.titulo,
                    orcamento: f.orcamento,
                    receita: f.receita,
                    outlier: retornos[i] < limites.min || retornos[i] > limites.max
                };
            });

            let outliers = pontos.filter(function (p) { return p.outlier; });
            let normais = pontos.filter(function (p) { return !p.outlier; });

            // só limita o que é DESENHADO (todos os outliers ficam)
            if (normais.length > LIMITE_PONTOS_DESENHADOS) {
                let passo = normais.length / LIMITE_PONTOS_DESENHADOS;
                let amostra = [];
                for (let i = 0; i < LIMITE_PONTOS_DESENHADOS; i++) {
                    amostra.push(normais[Math.floor(i * passo)]);
                }
                normais = amostra;
            }

            let desenhados = normais.concat(outliers);

            let tendencia = null;
            if (reta) {
                let menorX = Math.min(...x);
                let maiorX = Math.max(...x);
                tendencia = {
                    inicio: { x: menorX, y: Math.round(reta.a * menorX + reta.b) },
                    fim: { x: maiorX, y: Math.round(reta.a * maiorX + reta.b) }
                };
            }

            res.json({
                semDados: false,
                total: filmes.length,
                desenhados: desenhados.length,
                periodo,
                correlacao: r === null ? null : Number(r.toFixed(2)),
                forca: classificarCorrelacao(r),
                pontos: desenhados,
                totalOutliers: outliers.length,
                limitesRoi: {
                    min: Number(limites.min.toFixed(2)),
                    max: Number(limites.max.toFixed(2))
                },
                janela: { min: orcamentoMin, max: orcamentoMax },
                tendencia: tendencia,
                seuProjeto: { orcamento: orcamento, receita: receita }
            });
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json({ erro: "Erro ao montar o gráfico de dispersão." });
        });
}

async function roiMedianoPorPeriodo(req, res) {
    var periodo = req.query.periodo ?? "10";
    var genero = req.query.genero;

    if (!["5", "10", "15", "20", "25"].includes(periodo)) {
        return res.status(400).json({ mensagem: "Período inválido. Escolha 5, 10, 15, 20 ou 25 anos." });
    }

    if (typeof genero !== "string" || genero.length > 20 || !/^[a-z]+(?: [a-z]+)*$/i.test(genero)) {
        return res.status(400).json({ mensagem: "Informe um gênero válido para consultar o ROI mediano." });
    }

    // Mantém o último ano do recorte histórico exibido no gráfico de referência.
    var ultimoAno = 2024;
    var quantidadeAnos = Number(periodo);
    var primeiroAno = ultimoAno - quantidadeAnos + 1;

    try {
        var medianas = await dashboardExecutivaModel.roiMedianoPorPeriodo(genero, primeiroAno, ultimoAno);
        var roiPorAno = new Map(medianas.map(({ ano, roi }) => [Number(ano), Number(roi)]));
        var serie = Array.from({ length: quantidadeAnos }, (_, indice) => {
            var ano = primeiroAno + indice;
            return { ano, roi: roiPorAno.get(ano) ?? null };
        });

        return res.json(serie);
    } catch (erro) {
        console.error("Erro ao buscar o ROI mediano por período:", erro);
        return res.status(500).json({ mensagem: "Erro ao buscar o ROI mediano por período." });
    }
}

module.exports = {
    kpiRisco,
    kpiRoiMediano,
    graficoDispersao,
    roiMedianoPorPeriodo
};

