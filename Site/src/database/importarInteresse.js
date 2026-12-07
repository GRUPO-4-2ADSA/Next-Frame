const path = require("node:path");
const mysql = require("mysql2/promise");
const coleta = require("../../../poc-trends/coletor/dados_interesse_WW.json");

require("dotenv").config({ path: path.resolve(__dirname, "../../.env.dev") });

async function importarInteresse() {
    const { DB_HOST, DB_USER, DB_PASSWORD, DB_DATABASE, DB_PORT } = process.env;
    const conexao = await mysql.createConnection({
        host: DB_HOST,
        user: DB_USER,
        password: DB_PASSWORD,
        database: DB_DATABASE,
        port: DB_PORT
    });

    try {
        const [generos] = await conexao.query("SELECT id, nome FROM pesquisa_mid");
        const ids = new Map(generos.map(({ id, nome }) => [nome, id]));
        const linhas = [];

        for (const [nome, { meses }] of Object.entries(coleta.generos)) {
            const id = ids.get(nome);
            if (!id) throw new Error("Gênero ausente em pesquisa_mid: " + nome);

            for (const [mes, valor] of Object.entries(meses)) {
                if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes) ||
                    !Number.isFinite(valor) || valor < 0 || valor > 100) {
                    throw new Error("Registro de interesse inválido: " + nome + ", " + mes);
                }
                linhas.push([id, mes + "-01", valor, coleta.meta.geo]);
            }
        }

        await conexao.query(
            `INSERT INTO interesse (fk_genero, data_ref, valor, geo) VALUES ?
             ON DUPLICATE KEY UPDATE valor = interesse.valor`,
            [linhas]
        );
        console.log(`Coleta ${coleta.meta.geo} disponível no banco: ${linhas.length} registros conferidos.`);
    } finally {
        await conexao.end();
    }
}

importarInteresse().catch((erro) => {
    console.error("Falha ao importar interesse:", erro.code || erro.message);
    process.exitCode = 1;
});
