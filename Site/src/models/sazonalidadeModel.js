
const database = require("../database/config");

function prepararGenero(genero) {
    if (typeof genero !== "string" || !genero.trim()) {
        throw new Error("Gênero não informado ou inválido.");
    }

    return genero.trim().replace(/'/g, "''");
}

function buscarMaiorSazonalidade(genero) {

    const generoSql = prepararGenero(genero);

    const instrucaoSql = `
        SELECT
            MONTH(i.data_ref) AS mes,
            AVG(i.valor) AS media,
            COUNT(*) AS quantidade
        FROM interesse i
        INNER JOIN pesquisa_mid p
            ON i.fk_genero = p.id
        WHERE p.nome = '${generoSql}'
          AND i.data_ref >= DATE_SUB(
              (
                  SELECT MAX(i2.data_ref)
                  FROM interesse i2
                  INNER JOIN pesquisa_mid p2
                      ON i2.fk_genero = p2.id
                  WHERE p2.nome = '${generoSql}'
              ),
              INTERVAL 5 YEAR
          )
          AND i.data_ref <= (
              SELECT MAX(i3.data_ref)
              FROM interesse i3
              INNER JOIN pesquisa_mid p3
                      ON i3.fk_genero = p3.id
              WHERE p3.nome = '${generoSql}'
          )
        GROUP BY MONTH(i.data_ref)
        ORDER BY media DESC, mes ASC
        LIMIT 1;
    `;

    return database.executar(instrucaoSql);
}

function buscarEstabilidadeInteresse(genero) {

    const generoSql = prepararGenero(genero);

    const instrucaoSql = `
        WITH meses AS (
            SELECT
                YEAR(i.data_ref) AS ano,
                MONTH(i.data_ref) AS mes,
                AVG(i.valor) AS interesse_medio
            FROM interesse i
            INNER JOIN pesquisa_mid p
                ON i.fk_genero = p.id
            WHERE p.nome = '${generoSql}'
              AND i.geo = 'WW'
              AND i.data_ref >= DATE_SUB(
                  DATE_FORMAT(CURRENT_DATE(), '%Y-%m-01'),
                  INTERVAL 12 MONTH
              )
              AND i.data_ref < DATE_FORMAT(
                  CURRENT_DATE(),
                  '%Y-%m-01'
              )
            GROUP BY
                YEAR(i.data_ref),
                MONTH(i.data_ref)
        ),

        meses_ordenados AS (
            SELECT
                ano,
                mes,
                interesse_medio,
                ROW_NUMBER() OVER (
                    ORDER BY interesse_medio ASC, ano ASC, mes ASC
                ) AS posicao,
                COUNT(*) OVER () AS quantidade
            FROM meses
        ),

        mediana AS (
            SELECT
                AVG(interesse_medio) AS valor_mediana
            FROM meses_ordenados
            WHERE posicao IN (
                FLOOR((quantidade + 1) / 2),
                FLOOR((quantidade + 2) / 2)
            )
        ),

        pico AS (
            SELECT
                mes,
                interesse_medio
            FROM meses
            ORDER BY interesse_medio DESC, ano ASC, mes ASC
            LIMIT 1
        )

        SELECT
            pico.mes AS mes,
            pico.interesse_medio AS interessePico,
            mediana.valor_mediana AS mediana,
            pico.interesse_medio /
                NULLIF(mediana.valor_mediana, 0) AS indiceSazonalidade,
            (
                SELECT COUNT(*)
                FROM meses
            ) AS quantidadeMeses
        FROM pico
        CROSS JOIN mediana;
    `;

    return database.executar(instrucaoSql);
}

module.exports = {
    buscarMaiorSazonalidade,
    buscarEstabilidadeInteresse
};
