
var database = require("../database/config");

var filtroGenero = `
    FIND_IN_SET(
        LOWER(TRIM(?)),
        REGEXP_REPLACE(TRIM(LOWER(f.generos)), '[[:space:]]*,[[:space:]]*', ',')
    ) > 0
`;

function buscarPerfilRisco(idUsuario) {
    var instrucaoSql = `
        SELECT
            e.perfil_risco
        FROM usuario u
        INNER JOIN empresa e
            ON u.id_empresa = e.id_empresa
        WHERE u.id_usuario = ?
        LIMIT 1;
    `;

    return database.executar(instrucaoSql, [idUsuario]);
}

function buscarFilmesPorOrcamento(orcamento, genero) {

    var instrucaoSql = `
        SELECT
            cenarios.nome,
            cenarios.orcamento,

            COUNT(f.id_filme) AS quantidadeFilmes,

            SUM(CASE
                WHEN f.id_filme IS NOT NULL AND f.receita > f.orcamento THEN 1
                ELSE 0
            END) AS quantidadeSuperavit,

            SUM(CASE
                WHEN f.id_filme IS NOT NULL AND f.receita < f.orcamento THEN 1
                ELSE 0
            END) AS quantidadeDeficit,

            SUM(CASE
                WHEN f.id_filme IS NOT NULL AND f.receita = f.orcamento THEN 1
                ELSE 0
            END) AS quantidadeNeutro

        FROM (
            SELECT 'menos40' AS nome, ? AS orcamento
            UNION ALL
            SELECT 'menos20', ?
            UNION ALL
            SELECT 'padrao', ?
            UNION ALL
            SELECT 'mais20', ?
            UNION ALL
            SELECT 'mais40', ?
        ) AS cenarios

        LEFT JOIN filme f
            ON f.orcamento BETWEEN
                cenarios.orcamento * 0.9
                AND cenarios.orcamento * 1.1
            AND ${filtroGenero}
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

    return database.executar(instrucaoSql, [orcamento * 0.6, orcamento * 0.8, orcamento, orcamento * 1.2, orcamento * 1.4, genero]);
}

function buscarFilmesSemelhantesMelhorCenario(orcamento, genero) {
    var instrucaoSql = `
        SELECT
            f.id_filme,
            f.orcamento,
            f.receita
        FROM filme f
        WHERE ${filtroGenero}
            AND f.orcamento BETWEEN
                ?
                AND ?
            AND f.orcamento > 0
            AND f.receita IS NOT NULL
            AND f.receita >= 0;
    `;

    return database.executar(instrucaoSql, [genero, orcamento * 0.8, orcamento * 1.2]);
}

function buscarFilmesPorGenero(genero) {
    var instrucaoSql = `
        SELECT
            f.orcamento,
            f.receita
        FROM filme f
        WHERE ${filtroGenero}
            AND f.orcamento IS NOT NULL
            AND f.orcamento > 0
            AND f.receita IS NOT NULL
            AND f.receita >= 0;
    `;

    return database.executar(instrucaoSql, [genero]);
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

        WHERE ${filtroGenero}
            AND f.orcamento BETWEEN
                ?
                AND ?
            AND f.orcamento > 0
            AND f.receita IS NOT NULL
            AND f.receita >= 0;
    `;

    return database.executar(instrucaoSql, [genero, orcamento * 0.8, orcamento * 1.2]);
}

module.exports = {
    buscarPerfilRisco,
    buscarFilmesPorOrcamento,
    buscarFilmesSemelhantesMelhorCenario,
    buscarFilmesPorGenero,
    buscarDistribuicaoRoi
};
