var database = require("../database/config");

function registrar(idUsuario, acao) {
    var instrucaoSql = `
        INSERT INTO log_servico (id_usuario, acao, horario)
        VALUES (${idUsuario}, '${acao}', NOW());
    `;

    return database.executar(instrucaoSql);
}

module.exports = {
    registrar
};
