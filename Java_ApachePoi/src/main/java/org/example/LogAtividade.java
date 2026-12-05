package org.example;

import java.time.LocalDateTime;

public class LogAtividade {

    private Usuario usuario;
    private String tipoAtividade;
    private String descricao;
    private LocalDateTime dataHora;

    public LogAtividade() {
    }

    public LogAtividade(Usuario usuario, String tipoAtividade, String descricao, LocalDateTime dataHora) {
        this.usuario = usuario;
        this.tipoAtividade = tipoAtividade;
        this.descricao = descricao;
        this.dataHora = dataHora;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public String getTipoAtividade() {
        return tipoAtividade;
    }

    public void setTipoAtividade(String tipoAtividade) {
        this.tipoAtividade = tipoAtividade;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public LocalDateTime getDataHora() {
        return dataHora;
    }

    public void setDataHora(LocalDateTime dataHora) {
        this.dataHora = dataHora;
    }
}