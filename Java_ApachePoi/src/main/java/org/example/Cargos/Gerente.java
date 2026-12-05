package org.example.Cargos;

import org.example.LogAtividade;
import org.example.Usuario;

import java.util.List;
import java.util.ArrayList;

public class Gerente extends Usuario {

    public Gerente(Integer idUsuario, String nome, String cargo, String email) {
        super(idUsuario, nome, cargo, email);
    }

    @Override
    public String gerarRelatorio(List<LogAtividade> atividades) {

        Integer logins = 0;
        Integer logouts = 0;
        Integer pesquisasDashboard = 0;
        Integer pesquisasFilme = 0;

        List<Integer> usuariosParticipantes = new ArrayList<>();

        for (LogAtividade atividade : atividades) {

            Integer idUsuario = atividade.getUsuario().getIdUsuario();

            if (!usuariosParticipantes.contains(idUsuario)) {
                usuariosParticipantes.add(idUsuario);
            }

            switch (atividade.getTipoAtividade()) {

                case "LOGIN":
                    logins++;
                    break;

                case "LOGOUT":
                    logouts++;
                    break;

                case "PESQUISA_DASHBOARD":
                    pesquisasDashboard++;
                    break;

                case "PESQUISA_FILME":
                    pesquisasFilme++;
                    break;
            }
        }

        return montarHTML(
                atividades,
                usuariosParticipantes.size(),
                atividades.size(),
                logins,
                logouts,
                pesquisasDashboard,
                pesquisasFilme
        );
    }

    public String montarHTML(
            List<LogAtividade> atividades,
            Integer usuariosParticipantes,
            Integer totalAtividades,
            Integer logins,
            Integer logouts,
            Integer pesquisasDashboard,
            Integer pesquisasFilme
    ) {

        String relatorio = "";

        // ESTRUTURA HTML

        relatorio += "<!DOCTYPE html>";
        relatorio += "<html lang='pt-BR'>";
        relatorio += "<head>";
        relatorio += "<meta charset='UTF-8'>";
        relatorio += "<meta name='viewport' content='width=device-width, initial-scale=1.0'>";
        relatorio += "<title>Relatório Diário - Next Frame</title>";
        relatorio += "</head>";
        relatorio += "<body>";

        // CABEÇALHO

        relatorio += "<div style='background-color: #080808; padding: 30px; text-align: center;'>";

        relatorio += "<h1 style='margin: 0; font-size: 34px; font-weight: bold;'>";
        relatorio += "<span style='color: #FFC400;'>NEXT </span>";
        relatorio += "<span style='color: #FF2929;'>FRAME</span>";
        relatorio += "</h1>";

        relatorio += "<p style='color: #FFFFFF; font-size: 12px; margin-bottom: 0;'>";
        relatorio += "SISTEMA DE APOIO À DECISÃO PARA PRODUTORAS CINEMATOGRÁFICAS";
        relatorio += "</p>";

        relatorio += "</div>";

        // INTRODUÇÃO DO RELATÓRIO

        relatorio += "<div style='background-color: #111111; padding: 30px;'>";

        relatorio += "<h2 style='color: #FFFFFF; font-size: 22px; margin-top: 0;'>";
        relatorio += "Relatório Diário de Atividades";
        relatorio += "</h2>";

        relatorio += "<p style='color: #CCCCCC; font-size: 14px; line-height: 1.6;'>";
        relatorio += "Prezado(a) Gestor(a),";
        relatorio += "</p>";

        relatorio += "<p style='color: #CCCCCC; font-size: 14px; line-height: 1.6;'>";
        relatorio += "A Next Frame apresenta o relatório diário de atividades da plataforma, ";
        relatorio += "reunindo informações sobre a utilização do sistema pelos usuários ";
        relatorio += "vinculados à sua empresa.";
        relatorio += "</p>";

        relatorio += "</div>";

        // INDICADORES GERAIS

        relatorio += "<div style='background-color: #111111; padding: 30px;'>";

        relatorio += "<h2 style='color: #FFC400; font-size: 18px;'>";
        relatorio += "Indicadores Gerais";
        relatorio += "</h2>";

        relatorio += "<table width='100%' cellpadding='0' cellspacing='0' style='border-collapse: collapse;'>";
        relatorio += "<tr>";

        // CARTÃO DE USUÁRIOS

        relatorio += "<td width='50%' style='background-color: #202020; padding: 20px; border-left: 4px solid #FFC400;'>";
        relatorio += "<p style='color: #CCCCCC; font-size: 12px; margin: 0;'>USUÁRIOS PARTICIPANTES</p>";
        relatorio += "<h2 style='color: #FFC400; font-size: 30px; margin: 10px 0;'>";
        relatorio += usuariosParticipantes;
        relatorio += "</h2>";
        relatorio += "</td>";

        relatorio += "<td width='15'></td>";

        // CARTÃO DE ATIVIDADES

        relatorio += "<td width='50%' style='background-color: #202020; padding: 20px; border-left: 4px solid #FF2929;'>";
        relatorio += "<p style='color: #CCCCCC; font-size: 12px; margin: 0;'>ATIVIDADES REGISTRADAS</p>";
        relatorio += "<h2 style='color: #FF2929; font-size: 30px; margin: 10px 0;'>";
        relatorio += totalAtividades;
        relatorio += "</h2>";
        relatorio += "</td>";

        relatorio += "</tr>";
        relatorio += "</table>";

        relatorio += "</div>";

        // MOVIMENTAÇÃO DA PLATAFORMA

        relatorio += "<div style='background-color: #111111; padding: 30px;'>";

        relatorio += "<h2 style='color: #FFC400; font-size: 18px;'>";
        relatorio += "Movimentação da Plataforma";
        relatorio += "</h2>";

        relatorio += "<p style='color: #CCCCCC; font-size: 13px;'>";
        relatorio += "Detalhamento das atividades registradas no período analisado.";
        relatorio += "</p>";

        relatorio += "<table width='100%' cellpadding='12' cellspacing='0' ";
        relatorio += "style='border-collapse: collapse; background-color: #202020;'>";

        // LOGIN

        relatorio += "<tr>";
        relatorio += "<td style='color: #FFFFFF; border-bottom: 1px solid #383838;'>Acessos realizados (Login)</td>";
        relatorio += "<td align='right' style='color: #FFC400; font-weight: bold; border-bottom: 1px solid #383838;'>";
        relatorio += logins;
        relatorio += "</td>";
        relatorio += "</tr>";

        // LOGOUT

        relatorio += "<tr>";
        relatorio += "<td style='color: #FFFFFF; border-bottom: 1px solid #383838;'>Encerramentos de sessão (Logout)</td>";
        relatorio += "<td align='right' style='color: #FFC400; font-weight: bold; border-bottom: 1px solid #383838;'>";
        relatorio += logouts;
        relatorio += "</td>";
        relatorio += "</tr>";

        // DASHBOARD

        relatorio += "<tr>";
        relatorio += "<td style='color: #FFFFFF; border-bottom: 1px solid #383838;'>Consultas à Dashboard</td>";
        relatorio += "<td align='right' style='color: #FFC400; font-weight: bold; border-bottom: 1px solid #383838;'>";
        relatorio += pesquisasDashboard;
        relatorio += "</td>";
        relatorio += "</tr>";

        // TOP 10 ROI

        relatorio += "<tr>";
        relatorio += "<td style='color: #FFFFFF;'>Consultas ao Top 10 ROI</td>";
        relatorio += "<td align='right' style='color: #FF2929; font-weight: bold;'>";
        relatorio += pesquisasFilme;
        relatorio += "</td>";
        relatorio += "</tr>";

        relatorio += "</table>";
        relatorio += "</div>";

        // HISTÓRICO DE ATIVIDADES

        relatorio += "<div style='background-color: #111111; padding: 30px;'>";

        relatorio += "<h2 style='color: #FFC400; font-size: 18px;'>";
        relatorio += "Histórico de Atividades";
        relatorio += "</h2>";

        relatorio += "<p style='color: #CCCCCC; font-size: 13px;'>";
        relatorio += "Identificação dos usuários e das atividades realizadas na plataforma.";
        relatorio += "</p>";

        relatorio += "<table width='100%' cellpadding='12' cellspacing='0' ";
        relatorio += "style='border-collapse: collapse; background-color: #202020;'>";

        // CABEÇALHO DA TABELA

        relatorio += "<tr style='background-color: #292929;'>";
        relatorio += "<th align='left' style='color: #FFC400;'>Usuário</th>";
        relatorio += "<th align='left' style='color: #FFC400;'>Cargo</th>";
        relatorio += "<th align='left' style='color: #FFC400;'>Atividade</th>";
        relatorio += "</tr>";

        // DADOS DAS ATIVIDADES

        for (LogAtividade atividade : atividades) {

            relatorio += "<tr>";

            relatorio += "<td style='color: #FFFFFF; border-bottom: 1px solid #383838;'>";
            relatorio += atividade.getUsuario().getNome();
            relatorio += "</td>";

            relatorio += "<td style='color: #CCCCCC; border-bottom: 1px solid #383838;'>";
            relatorio += atividade.getUsuario().getCargo();
            relatorio += "</td>";

            relatorio += "<td style='color: #FFFFFF; border-bottom: 1px solid #383838;'>";
            relatorio += atividade.getDescricao();
            relatorio += "</td>";

            relatorio += "</tr>";
        }

        relatorio += "</table>";
        relatorio += "</div>";

        // CONSIDERAÇÕES FINAIS

        relatorio += "<div style='background-color: #111111; padding: 30px;'>";

        relatorio += "<h2 style='color: #FFC400; font-size: 18px;'>";
        relatorio += "Considerações Finais";
        relatorio += "</h2>";

        relatorio += "<p style='color: #CCCCCC; font-size: 14px; line-height: 1.7;'>";
        relatorio += "Os indicadores apresentados neste relatório oferecem uma visão consolidada ";
        relatorio += "sobre a utilização da plataforma durante o período analisado.";
        relatorio += "</p>";

        relatorio += "<p style='color: #CCCCCC; font-size: 14px; line-height: 1.7;'>";
        relatorio += "Essas informações podem auxiliar no acompanhamento das atividades ";
        relatorio += "e na compreensão da utilização dos recursos disponibilizados pela Next Frame.";
        relatorio += "</p>";

        relatorio += "<p style='color: #FFFFFF; font-size: 14px; margin-bottom: 0;'>";
        relatorio += "Agradecemos pela confiança na Next Frame.";
        relatorio += "</p>";

        relatorio += "</div>";

        // RODAPÉ

        relatorio += "<div style='background-color: #080808; padding: 25px; text-align: center;'>";

        relatorio += "<p style='color: #FFC400; font-size: 16px; font-weight: bold; margin: 0;'>";
        relatorio += "NEXT FRAME";
        relatorio += "</p>";

        relatorio += "<p style='color: #AAAAAA; font-size: 11px;'>";
        relatorio += "Sistema de Apoio à Decisão para Produtoras Cinematográficas";
        relatorio += "</p>";

        relatorio += "<p style='color: #777777; font-size: 10px;'>";
        relatorio += "Este é um comunicado automático. Não é necessário responder a este e-mail.";
        relatorio += "</p>";

        relatorio += "</div>";

        // FECHAMENTO HTML

        relatorio += "</body>";
        relatorio += "</html>";

        return relatorio;
    }
}
