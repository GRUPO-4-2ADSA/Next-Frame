var database = require("../database/config");

function registrar(idUsuario, acao, descricao) {
    var instrucaoSql = `
        INSERT INTO log_servico (id_usuario, tipo_atividade, descricao, data_hora)
        VALUES (${idUsuario}, '${acao}', '${descricao}', NOW());
    `;

    return database.executar(instrucaoSql);
}

module.exports = {
    registrar
};
