
package org.example;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class EmpresaDao {

    public List<Empresa> listarEmpresas() {

        List<Empresa> empresas = new ArrayList<>();

        String comandoSql = "SELECT id_empresa FROM empresa";

        try (Connection conexao = Conexao.conectar();
             PreparedStatement comando = conexao.prepareStatement(comandoSql);
             ResultSet resultado = comando.executeQuery()) {

            while (resultado.next()) {

                Integer idEmpresa = resultado.getInt("id_empresa");

                Empresa empresa = new Empresa(idEmpresa);

                empresas.add(empresa);
            }

        } catch (SQLException e) {
            System.out.println("Erro ao listar empresas: " + e.getMessage());
        }

        return empresas;
    }
}
