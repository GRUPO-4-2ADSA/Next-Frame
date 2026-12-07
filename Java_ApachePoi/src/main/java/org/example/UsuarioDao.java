
package org.example;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class UsuarioDao {

    public static List<Usuario> listarUsuarios() {

        List<Usuario> usuarios = new ArrayList<>();

        String sql = """
                SELECT id_usuario, nome, cargo, email, cpf, ativo
                FROM usuario;
                """;

        try (Connection conexao = Conexao.conectar();
             PreparedStatement comando = conexao.prepareStatement(sql);
             ResultSet resultado = comando.executeQuery()) {

            while (resultado.next()) {

                Usuario usuario = new Usuario(
                        resultado.getString("nome"),
                        resultado.getString("cargo"),
                        resultado.getString("email"),
                        resultado.getString("cpf"),
                        resultado.getBoolean("ativo")
                );

                usuario.setIdUsuario(resultado.getInt("id_usuario"));

                usuarios.add(usuario);
            }

        } catch (SQLException erro) {
            erro.printStackTrace();
        }

        return usuarios;
    }

    public static List<Usuario> listarGestoresPorEmpresa(Integer idEmpresa) {

        List<Usuario> gestores = new ArrayList<>();

        String sql = """
                SELECT id_usuario, nome, cargo, email, ativo
                FROM usuario
                WHERE id_empresa = ?
                AND cargo = 'Gestor'
                AND ativo = TRUE;
                """;

        try (Connection conexao = Conexao.conectar();
             PreparedStatement comando = conexao.prepareStatement(sql)) {

            comando.setInt(1, idEmpresa);

            try (ResultSet resultado = comando.executeQuery()) {

                while (resultado.next()) {

                    Usuario usuario = new Usuario(
                            resultado.getInt("id_usuario"),
                            resultado.getString("nome"),
                            resultado.getString("cargo"),
                            resultado.getString("email")
                    );

                    usuario.setAtivo(resultado.getBoolean("ativo"));

                    gestores.add(usuario);
                }
            }

        } catch (SQLException erro) {
            erro.printStackTrace();
        }

        return gestores;
    }
}
