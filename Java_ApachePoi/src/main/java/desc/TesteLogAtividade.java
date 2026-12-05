
package desc;

import org.example.LogAtividade;
import org.example.LogAtividadeDao;

import java.util.List;

public class TesteLogAtividade {

    public static void main(String[] args) {

        LogAtividadeDao dao = new LogAtividadeDao();

        // Coloque aqui o ID de uma empresa que exista no banco
        Integer idEmpresa = 1;

        List<LogAtividade> atividades = dao.listarAtividadesPorEmpresa(idEmpresa);

        for (LogAtividade atividade : atividades) {

            System.out.println("-------------------------");

            System.out.println("Usuário: " + atividade.getUsuario().getNome());
            System.out.println("Cargo: " + atividade.getUsuario().getCargo());
            System.out.println("ID: " + atividade.getUsuario().getIdUsuario());

            System.out.println("Atividade: " + atividade.getTipoAtividade());
            System.out.println("Descrição: " + atividade.getDescricao());
            System.out.println("Data: " + atividade.getDataHora());

            System.out.println("Classe do objeto: " + atividade.getUsuario().getClass().getSimpleName());
        }

        System.out.println("\nTotal de atividades: " + atividades.size());
    }
}
