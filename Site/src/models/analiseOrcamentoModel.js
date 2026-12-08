
var database = require("../database/config");

function buscarPerfilRisco(idUsuario) {
    var instrucaoSql = `
        SELECT
            e.perfil_risco
        FROM usuario u
        INNER JOIN empresa e
            ON u.id_empresa = e.id_empresa
        WHERE u.id_usuario = ${idUsuario}
        LIMIT 1;
    `;

    return database.executar(instrucaoSql);
}

function buscarFilmesPorOrcamento(orcamento, genero) {
    var instrucaoSql = `
        SELECT
            cenarios.nome,
            cenarios.orcamento,

            COUNT(f.id_filme) AS quantidadeFilmes,

            SUM(CASE
                WHEN f.receita > f.orcamento * 1.20 THEN 1
                ELSE 0
            END) AS quantidadeSuperavit,

            SUM(CASE
                WHEN f.receita < f.orcamento THEN 1
                ELSE 0
            END) AS quantidadeDeficit,

            SUM(CASE
                WHEN f.receita BETWEEN f.orcamento AND f.orcamento * 1.20 THEN 1
                ELSE 0
            END) AS quantidadeNeutro

        FROM (
            SELECT 'menos40' AS nome, ${orcamento * 0.6} AS orcamento
            UNION ALL
            SELECT 'menos20', ${orcamento * 0.8}
            UNION ALL
            SELECT 'padrao', ${orcamento}
            UNION ALL
            SELECT 'mais20', ${orcamento * 1.2}
            UNION ALL
            SELECT 'mais40', ${orcamento * 1.4}
        ) AS cenarios

        LEFT JOIN filme f
            ON f.orcamento BETWEEN
                CASE WHEN cenarios.nome = 'menos40' THEN cenarios.orcamento
                     ELSE cenarios.orcamento * 0.9 END
                AND CASE WHEN cenarios.nome = 'menos40' THEN ?
                         ELSE cenarios.orcamento END
            AND LOWER(f.genero) LIKE '%${genero}%'
            AND f.orcamento IS NOT NULL
            AND f.receita IS NOT NULL

        GROUP BY cenarios.nome, cenarios.orcamento

        ORDER BY FIELD(
            cenarios.nome,
            'menos40',
            'menos20',
            'padrao',
            'mais20',
            'mais40'
        );
    `;

    return database.executar(instrucaoSql, [orcamento * 0.7]);
}

function buscarFilmesSemelhantesMelhorCenario(orcamento, genero) {
    var instrucaoSql = `
        SELECT
            f.id_filme,
            f.orcamento,
            f.receita
        FROM filme f
        WHERE LOWER(f.genero) LIKE '%${genero}%'
            AND f.orcamento BETWEEN
                ${orcamento * 0.8}
                AND ${orcamento * 1.2}
            AND f.orcamento > 0
            AND f.receita IS NOT NULL
            AND f.receita >= 0;
    `;

    return database.executar(instrucaoSql);
}

function buscarFilmesPorGenero(genero) {
    var instrucaoSql = `
        SELECT
            f.orcamento,
            f.receita
        FROM filme f
        WHERE LOWER(f.genero) LIKE '%${genero}%'
            AND f.orcamento IS NOT NULL
            AND f.orcamento > 0
            AND f.receita IS NOT NULL
            AND f.receita >= 0;
    `;

    return database.executar(instrucaoSql);
}

function buscarDistribuicaoRoi(orcamento, genero) {
    var instrucaoSql = `
        SELECT
            COUNT(*) AS quantidadeTotal,

            SUM(
                CASE
                    WHEN f.receita / f.orcamento < 1 THEN 1
                    ELSE 0
                END
            ) AS quantidadeRoiMenorUm,

            SUM(
                CASE
                    WHEN f.receita / f.orcamento >= 1
                    AND f.receita / f.orcamento <= 1.5 THEN 1
                    ELSE 0
                END
            ) AS quantidadeRoiAteUmMeio,

            SUM(
                CASE
                    WHEN f.receita / f.orcamento > 1.5
                    AND f.receita / f.orcamento <= 2 THEN 1
                    ELSE 0
                END
            ) AS quantidadeRoiAteDois,

            SUM(
                CASE
                    WHEN f.receita / f.orcamento > 2 THEN 1
                    ELSE 0
                END
            ) AS quantidadeRoiAcimaDois

        FROM filme f

        WHERE FIND_IN_SET(
                LOWER(TRIM(?)),
                REGEXP_REPLACE(TRIM(LOWER(f.genero)), '[[:space:]]*,[[:space:]]*', ',')
            ) > 0
            AND f.orcamento > 0
            AND f.orcamento <= ?
            AND f.receita > 0
            AND (f.data_lanc IS NULL OR f.data_lanc <= CURRENT_DATE());
    `;

    return database.executar(instrucaoSql, [genero, orcamento]);
}

module.exports = {
    buscarPerfilRisco,
    buscarFilmesPorOrcamento,
    buscarFilmesSemelhantesMelhorCenario,
    buscarFilmesPorGenero,
    buscarDistribuicaoRoi
};
