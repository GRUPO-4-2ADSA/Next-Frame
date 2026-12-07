package org.example;

import java.util.List;

public class Main {
    public static void main(String[] args) throws Exception {

        LeituraExcel leitura = new LeituraExcel();

        //String caminhoArquivo = "Filmes.xlsx";

        S3Service s3Service = new S3Service();

        String caminhoArquivo = "/tmp/Filmes.xlsx";

        try {
            s3Service.baixarArquivo(caminhoArquivo);
        } finally {
            s3Service.fecharConexao();
        }

        List<Filme> filmes = leitura.extracaoFilmes(caminhoArquivo);

        FilmeDao filmeDAO = new FilmeDao(); // objeto para aplicar o método
        LogCargaDao logDAO = new LogCargaDao();

        LogCarga logInicial = new LogCarga(
                "Início Carga de Filmes",
                "CARGA_INICIADA",
                0,
                "Processo de Inserção iniciado",
                java.time.LocalDateTime.now()
        );

        logDAO.inserirLog(logInicial);

        filmeDAO.inserirFilmes(filmes); // inserindo no banco

        LogCarga logFinal = new LogCarga(
                "Carga de filmes finalizada",
                "CARGA_FINALIZADA",
                filmes.size(),
                "Leitura e processo de inserção finalizados",
                java.time.LocalDateTime.now()
        );

        logDAO.inserirLog(logFinal);

        System.out.println("Processo finalizado");

        UsuarioDao usuarioDao = new UsuarioDao();

        List<Usuario> usuarios = usuarioDao.listarUsuarios();

        Email email = new Email();

        email.enviarEmailUsuarios(
                usuarios,
                "Novos filmes disponíveis no Next Frame!",
                "Olá!\n\n" +
                        "Temos novidades no Next Frame!\n\n" +
                        "Novos filmes foram adicionados à nossa base de dados e já estão disponíveis para consulta e análise.\n\n" +
                        "Acesse a plataforma para explorar os novos títulos, comparar informações e acompanhar os indicadores financeiros das produções.\n\n" +
                        "Agradecemos por utilizar o Next Frame!\n\n" +
                        "Equipe Next Frame"
        );

    }

}