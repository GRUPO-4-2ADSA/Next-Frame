var database = require("../database/config");

var FILTRO_GENERO = `
    FIND_IN_SET(
        LOWER(TRIM(?)),
        REGEXP_REPLACE(
            TRIM(LOWER(genero)),
            '[[:space:]]*,[[:space:]]*',
            ','
        )
    ) > 0
`;

function buscarReceitasDoRecorte(genero, orcamento, orcamentoMinimo = 1) {
    var instrucaoSql = `
        SELECT receita
        FROM filme
        WHERE ${FILTRO_GENERO}
          AND orcamento > 0
          AND orcamento >= ?
          AND orcamento <= ?
          AND receita > 0
        ORDER BY receita ASC;
    `;

    return database.executar(instrucaoSql, [
        genero,
        orcamentoMinimo,
        orcamento
    ]);
}

function buscarDesempenhoFinanceiro(genero, orcamento) {
    var instrucaoSql = `
        SELECT
            SUM(
                CASE
                    WHEN (receita - orcamento) / orcamento < -0.10
                    THEN 1 ELSE 0
                END
            ) AS deficit,

            SUM(
                CASE
                    WHEN (receita - orcamento) / orcamento
                         BETWEEN -0.10 AND 0.10
                    THEN 1 ELSE 0
                END
            ) AS neutro,

            SUM(
                CASE
                    WHEN (receita - orcamento) / orcamento > 0.10
                    THEN 1 ELSE 0
                END
            ) AS superavit

        FROM filme
        WHERE ${FILTRO_GENERO}
          AND orcamento > 0
          AND orcamento <= ?
          AND receita > 0;
    `;

    return database.executar(instrucaoSql, [
        genero,
        orcamento
    ]);
}

module.exports = {
    buscarReceitasDoRecorte,
    buscarDesempenhoFinanceiro
};
