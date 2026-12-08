let database = require("../database/config");



let FILTRO_GENERO = `
    FIND_IN_SET(
        LOWER(TRIM(?)),
        REGEXP_REPLACE(
            TRIM(LOWER(genero)),
            '[[:space:]]*,[[:space:]]*',
            ','
        )
    ) > 0
`;


function buscarPerfilPorUsuario(idUsuario) {
    let instrucao = `
        SELECT e.perfil_risco
        FROM usuario u
        JOIN empresa e ON e.id_empresa = u.id_empresa
        WHERE u.id_usuario = ?;
    `;
    return database.executar(instrucao, [idUsuario]);
}


function contarFilmesRecorte(genero, orcamento) {
    let instrucao = `
        SELECT COUNT(*) AS total, COALESCE(SUM(receita > orcamento), 0) AS positivos
        FROM filme
        WHERE ${FILTRO_GENERO}
          AND orcamento > 0 AND receita > 0 AND orcamento BETWEEN ? * 0.60 AND ?;
    `;
    return database.executar(instrucao, [genero, orcamento, orcamento]);
}

function listarRetornosDoGenero(genero) {
    let instrucao = `
        SELECT
            orcamento,
            receita / orcamento AS retorno,
            YEAR(data_lanc) AS anoLancamento
        FROM filme
        WHERE ${FILTRO_GENERO}
          AND orcamento > 0
          AND receita > 0
          AND (data_lanc IS NULL OR data_lanc <= CURRENT_DATE());
    `;
    return database.executar(instrucao, [genero]);
}

function listarFilmesDoRecorte(genero, orcamentoMin, orcamentoMax) {
    let instrucao = `
        SELECT titulo, orcamento, receita, YEAR(data_lanc) AS anoLancamento
        FROM filme
        WHERE FIND_IN_SET(?, REPLACE(genero, ', ', ','))
          AND orcamento > 0
          AND receita > 0
          AND (data_lanc IS NULL OR data_lanc <= CURRENT_DATE())
          AND orcamento BETWEEN ? AND ?;
    `;
    return database.executar(instrucao, [genero, orcamentoMin, orcamentoMax]);
}
function roiMedianoPorPeriodo(genero, primeiroAno, ultimoAno) {
    // O ROI armazenado é percentual. O gráfico exibe receita/orçamento em múltiplos.
    var instrucaoSql = `
        WITH rois_ordenados AS (
            SELECT YEAR(data_lanc) AS ano,
                   roi,
                   ROW_NUMBER() OVER (PARTITION BY YEAR(data_lanc) ORDER BY roi) AS posicao,
                   COUNT(*) OVER (PARTITION BY YEAR(data_lanc)) AS total
            FROM filme
            WHERE data_lanc >= ?
              AND data_lanc < ?
              AND roi IS NOT NULL
              AND FIND_IN_SET(
                  LOWER(?),
                  REGEXP_REPLACE(TRIM(LOWER(genero)), '[[:space:]]*,[[:space:]]*', ',')
              ) > 0
        )
        SELECT ano, 1 + AVG(roi) / 100 AS roi
        FROM rois_ordenados
        WHERE posicao IN ((total + 1) DIV 2, (total + 2) DIV 2)
        GROUP BY ano
        ORDER BY ano;
    `;

    return database.executar(instrucaoSql, [
        primeiroAno + "-01-01",
        (ultimoAno + 1) + "-01-01",
        genero
    ]);
}

module.exports = {
    buscarPerfilPorUsuario,
    contarFilmesRecorte,
    listarRetornosDoGenero,
    listarFilmesDoRecorte,
    roiMedianoPorPeriodo
};
