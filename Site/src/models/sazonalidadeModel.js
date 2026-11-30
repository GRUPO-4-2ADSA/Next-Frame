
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

module.exports = {
    buscarMaiorSazonalidade
};