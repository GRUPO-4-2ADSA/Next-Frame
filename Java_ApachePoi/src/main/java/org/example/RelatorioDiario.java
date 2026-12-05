
package org.example;

import org.example.Cargos.Gerente;

import java.util.List;

public class RelatorioDiario {

    public static void main(String[] args) throws Exception {

        RelatorioDiario relatorioDiario = new RelatorioDiario();

        relatorioDiario.enviarRelatorios();
    }

    public void enviarRelatorios() throws Exception {

        EmpresaDao empresaDao = new EmpresaDao();
        LogAtividadeDao logAtividadeDao = new LogAtividadeDao();
        Email email = new Email();

        List<Empresa> empresas = empresaDao.listarEmpresas(); // vai receber o id de todas as empresas

        if (empresas.isEmpty()) {
            return;
        }

        for (Empresa empresa : empresas) {

            Integer idEmpresa = empresa.getIdEmpresa();

            List<LogAtividade> atividades =
                    logAtividadeDao.listarAtividadesPorEmpresa(idEmpresa);

            List<Usuario> gestores =
                    UsuarioDao.listarGestoresPorEmpresa(idEmpresa);

            if (gestores.isEmpty()) {
                continue;
            }

            Gerente gerente = new Gerente(null, "Relatório", "Gestor", "");

            String relatorio = gerente.gerarRelatorio(atividades);

            email.enviarEmailUsuarios(
                    gestores,
                    "Relatório diário - Next Frame",
                    relatorio
            );
        }
    }
}
