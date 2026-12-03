
package org.example;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class LogAtividadeDao {

    public List<LogAtividade> listarAtividadesPorEmpresa(Integer idEmpresa) {

        LocalDate data = LocalDate.now();

        List<LogAtividade> atividades = new ArrayList<>();

        String comandoSql = """
                SELECT
                    u.id_usuario,
                    u.nome,
                    u.cargo,
                    u.email,
                    l.tipo_atividade,
                    l.descricao,
                    l.data_hora
                FROM log_atividade l
                JOIN usuario u
                    ON l.id_usuario = u.id_usuario
                WHERE u.id_empresa = ?
                AND l.data_hora >= ?
                AND l.data_hora < ?
                ORDER BY l.data_hora;
                """;

        try (Connection conexao = Conexao.conectar();
             PreparedStatement comando = conexao.prepareStatement(comandoSql)) {

            comando.setInt(1, idEmpresa);
            comando.setTimestamp(2, java.sql.Timestamp.valueOf(data.atStartOfDay()));
            comando.setTimestamp(3, java.sql.Timestamp.valueOf(data.plusDays(1).atStartOfDay()));

            try (ResultSet resultado = comando.executeQuery()) {

                while (resultado.next()) {

                    Integer idUsuario = resultado.getInt("id_usuario");
                    String nome = resultado.getString("nome");
                    String cargo = resultado.getString("cargo");
                    String email = resultado.getString("email");

                    String tipoAtividade = resultado.getString("tipo_atividade");
                    String descricao = resultado.getString("descricao");

                    LocalDateTime dataHora = resultado.getTimestamp("data_hora").toLocalDateTime();

                    Usuario usuario = new Usuario(
                            idUsuario,
                            nome,
                            cargo,
                            email
                    );

                    LogAtividade atividade = new LogAtividade(
                            usuario,
                            tipoAtividade,
                            descricao,
                            dataHora
                    );

                    atividades.add(atividade);
                }
            }

        } catch (SQLException e) {
            System.out.println("Erro ao listar atividades: " + e.getMessage());
        }

        return atividades;
    }
}
