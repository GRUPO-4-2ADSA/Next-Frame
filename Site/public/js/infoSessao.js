window.plotarInfoUsuario = function () {
    let email = sessionStorage.EMAIL_USUARIO;
    let nome = sessionStorage.NOME_USUARIO;

    var divNomeUsuario = document.getElementById("infoNome");

    if (email != null && nome != null) {
        var id = sessionStorage.getItem("ID_USUARIO");

        fetch(`/usuarios/perfil/${id}`)
            .then(function (resposta) {
                return resposta.json();
            })
            .then(function (dados) {
                if (dados.foto_perfil) {
                    fotoPerfilHeader.src = dados.foto_perfil;
                    fotoPerfilHeader.style.width = "115%";
                    fotoPerfilHeader.style.height = "115%";
                    fotoPerfilHeader.style.objectFit = "cover";
                    fotoPerfilHeader.style.objectPosition = "center";
                    fotoPerfilHeader.style.borderRadius = "50%";
                }
            })
            .catch(function (erro) {
                console.log("Erro ao buscar foto:", erro);
            });

        const primeiroNome = nome.trim().split(/\s+/)[0];
        const saudacaoNome = document.getElementById("saudacaoNome");
        if (primeiroNome) {
            if (divNomeUsuario) divNomeUsuario.textContent = primeiroNome;
            if (saudacaoNome) saudacaoNome.textContent = primeiroNome.toLocaleUpperCase("pt-BR");
        }
    } 
}

window.sair = async function () {
    var idUsuario = sessionStorage.getItem("ID_USUARIO");

    await registrarLog(idUsuario, "LOGOUT", "Usuário saiu do sistema");

    sessionStorage.clear();
    window.location = "../index.html";
};
