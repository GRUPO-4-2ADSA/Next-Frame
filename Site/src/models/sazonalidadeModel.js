
const database = require("../database/config");

function buscarMaiorSazonalidade(genero) {

    const instrucaoSql = `
        SELECT
            MONTH(i.data_ref) AS mes,
            AVG(i.valor) AS media,
            COUNT(*) AS quantidade
        FROM interesse i
        INNER JOIN pesquisa_mid p
            ON i.fk_genero = p.id
        WHERE p.nome = '${genero}'
          AND i.data_ref >= DATE_SUB(
              (
                  SELECT MAX(i2.data_ref)
                  FROM interesse i2
                  INNER JOIN pesquisa_mid p2
                      ON i2.fk_genero = p2.id
                  WHERE p2.nome = '${genero}'
              ),
              INTERVAL 5 YEAR
          )
          AND i.data_ref <= (
              SELECT MAX(i3.data_ref)
              FROM interesse i3
              INNER JOIN pesquisa_mid p3
                      ON i3.fk_genero = p3.id
              WHERE p3.nome = '${genero}'
          )
        GROUP BY MONTH(i.data_ref)
        ORDER BY media DESC, mes ASC
        LIMIT 1;
    `;

    return database.executar(instrucaoSql);
}

function buscarEstabilidadeInteresse(genero) {

    const instrucaoSql = `
        SELECT
            pico.mes AS mes,
            pico.interessePico AS interessePico,
            mediana.valor_mediana AS mediana,
            pico.interessePico /
                NULLIF(mediana.valor_mediana, 0) AS indiceSazonalidade,
            meses.quantidadeMeses AS quantidadeMeses
        FROM
            (
                SELECT
                    MONTH(i.data_ref) AS mes,
                    AVG(i.valor) AS interessePico,
                    YEAR(i.data_ref) AS ano
                FROM interesse i
                INNER JOIN pesquisa_mid p
                    ON i.fk_genero = p.id
                WHERE p.nome = '${genero}'
                  AND i.geo = 'WW'
                  AND i.data_ref >= (
                      SELECT DATE_SUB(
                          DATE_FORMAT(MAX(i2.data_ref), '%Y-%m-01'),
                          INTERVAL 11 MONTH
                      )
                      FROM interesse i2
                      INNER JOIN pesquisa_mid p2
                          ON i2.fk_genero = p2.id
                      WHERE p2.nome = '${genero}'
                        AND i2.geo = 'WW'
                  )
                  AND i.data_ref < (
                      SELECT DATE_ADD(
                          DATE_FORMAT(MAX(i2.data_ref), '%Y-%m-01'),
                          INTERVAL 1 MONTH
                      )
                      FROM interesse i2
                      INNER JOIN pesquisa_mid p2
                          ON i2.fk_genero = p2.id
                      WHERE p2.nome = '${genero}'
                        AND i2.geo = 'WW'
                  )
                GROUP BY
                    YEAR(i.data_ref),
                    MONTH(i.data_ref)
                ORDER BY
                    interessePico DESC,
                    ano ASC,
                    mes ASC
                LIMIT 1
            ) AS pico

        CROSS JOIN
            (
                SELECT
                    AVG(valores.interesse_medio) AS valor_mediana
                FROM
                    (
                        SELECT
                            AVG(i.valor) AS interesse_medio
                        FROM interesse i
                        INNER JOIN pesquisa_mid p
                            ON i.fk_genero = p.id
                        WHERE p.nome = '${genero}'
                          AND i.geo = 'WW'
                          AND i.data_ref >= (
                              SELECT DATE_SUB(
                                  DATE_FORMAT(MAX(i2.data_ref), '%Y-%m-01'),
                                  INTERVAL 11 MONTH
                              )
                              FROM interesse i2
                              INNER JOIN pesquisa_mid p2
                                  ON i2.fk_genero = p2.id
                              WHERE p2.nome = '${genero}'
                                AND i2.geo = 'WW'
                          )
                          AND i.data_ref < (
                              SELECT DATE_ADD(
                                  DATE_FORMAT(MAX(i2.data_ref), '%Y-%m-01'),
                                  INTERVAL 1 MONTH
                              )
                              FROM interesse i2
                              INNER JOIN pesquisa_mid p2
                                  ON i2.fk_genero = p2.id
                              WHERE p2.nome = '${genero}'
                                AND i2.geo = 'WW'
                          )
                        GROUP BY
                            YEAR(i.data_ref),
                            MONTH(i.data_ref)
                    ) AS valores
            ) AS mediana

        CROSS JOIN
            (
                SELECT COUNT(*) AS quantidadeMeses
                FROM
                    (
                        SELECT
                            YEAR(i.data_ref),
                            MONTH(i.data_ref)
                        FROM interesse i
                        INNER JOIN pesquisa_mid p
                            ON i.fk_genero = p.id
                        WHERE p.nome = '${genero}'
                          AND i.geo = 'WW'
                          AND i.data_ref >= (
                              SELECT DATE_SUB(
                                  DATE_FORMAT(MAX(i2.data_ref), '%Y-%m-01'),
                                  INTERVAL 11 MONTH
                              )
                              FROM interesse i2
                              INNER JOIN pesquisa_mid p2
                                  ON i2.fk_genero = p2.id
                              WHERE p2.nome = '${genero}'
                                AND i2.geo = 'WW'
                          )
                          AND i.data_ref < (
                              SELECT DATE_ADD(
                                  DATE_FORMAT(MAX(i2.data_ref), '%Y-%m-01'),
                                  INTERVAL 1 MONTH
                              )
                              FROM interesse i2
                              INNER JOIN pesquisa_mid p2
                                  ON i2.fk_genero = p2.id
                              WHERE p2.nome = '${genero}'
                                AND i2.geo = 'WW'
                          )
                        GROUP BY
                            YEAR(i.data_ref),
                            MONTH(i.data_ref)
                    ) AS mesesAgrupados
            ) AS meses;
    `;

    return database.executar(instrucaoSql);
}

module.exports = {
    buscarMaiorSazonalidade,
    buscarEstabilidadeInteresse
};
