
package org.example;

import java.util.ArrayList;
import java.util.List;

public class Empresa {

    private Integer idEmpresa;
    private List<Usuario> usuarios;

    public Empresa(Integer idEmpresa) {
        this.idEmpresa = idEmpresa;
        this.usuarios = new ArrayList<>();
    }

    public void adicionarUsuario(Usuario usuario) {
        usuarios.add(usuario);
    }

    public Integer getIdEmpresa() {
        return idEmpresa;
    }

    public void setIdEmpresa(Integer idEmpresa) {
        this.idEmpresa = idEmpresa;
    }

    public List<Usuario> getUsuarios() {
        return usuarios;
    }

    @Override
    public String toString() {
        return "Empresa{" +
                "idEmpresa=" + idEmpresa +
                ", usuarios=" + usuarios +
                '}';
    }
}
