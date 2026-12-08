function sinalizarKpi(elemento, resultado) {
    if (resultado > 0) {
        elemento.dataset.estadoKpi = 'favoravel';
    } else if (resultado < 0) {
        elemento.dataset.estadoKpi = 'desfavoravel';
    } else {
        delete elemento.dataset.estadoKpi;
    }
}

const generosDashboard = new Map([
    ['action', 'Ação'], ['adventure', 'Aventura'], ['animation', 'Animação'],
    ['comedy', 'Comédia'], ['documentary', 'Documentário'], ['family', 'Família'],
    ['fantasy', 'Fantasia'], ['history', 'História'], ['horror', 'Terror'],
    ['music', 'Música'], ['mystery', 'Mistério'], ['science fiction', 'Ficção Científica'],
    ['superhero', 'Super-herói'], ['thriller', 'Suspense'], ['tv movie', 'Filme para TV'],
    ['war', 'Guerra'], ['western', 'Faroeste']
]);

function traduzirGeneroDashboard(genero) {
    return generosDashboard.get(genero.toLowerCase()) || genero;
}

function formatarValorDashboard(valor) {
    if (valor == null || String(valor).trim() === '') return 'indisponível';
    const texto = String(valor);
    const numero = /^-?\d{1,3}(\.\d{3})+$/.test(texto) && typeof valor === 'string'
        ? Number(texto.replace(/\./g, ''))
        : Number(valor);
    if (!Number.isFinite(numero)) return 'indisponível';

    const magnitude = Math.abs(numero);
    const [divisor, unidade] = magnitude >= 1e9 ? [1e9, ' bi']
        : magnitude >= 1e6 ? [1e6, ' mi']
        : magnitude >= 1e3 ? [1e3, ' mil']
        : [1, ''];
    const valorFormatado = (numero / divisor).toLocaleString('pt-BR', {
        maximumFractionDigits: unidade ? 1 : 2
    });
    return 'US$ ' + valorFormatado + unidade;
}

function formatarPeriodoDashboard(periodo) {
    const { anoInicio, anoFim } = periodo ?? {};
    if (!Number.isInteger(anoInicio) || anoInicio <= 0 ||
        !Number.isInteger(anoFim) || anoFim < anoInicio) return null;
    return anoInicio === anoFim ? String(anoInicio) : anoInicio + '–' + anoFim;
}

function atualizarRodapeFilmes(total, genero, periodo, recorte) {
    const dados = document.getElementById('dadosPesquisa');
    const fonte = document.getElementById('fonteFilmes');
    const lancamentos = document.getElementById('periodoFilmes');

    dados.textContent = Number.isFinite(total)
        ? total.toLocaleString('pt-BR') + ' filmes ' + recorte + ' · Gênero avaliado: ' + traduzirGeneroDashboard(genero)
        : 'Dados da pesquisa indisponíveis.';
    fonte.textContent = 'Catálogo de filmes da NextFrame (MySQL).';
    const intervalo = formatarPeriodoDashboard(periodo);
    if (intervalo) {
        lancamentos.textContent = 'Lançamentos dos filmes ' + recorte + ': ' + intervalo + '.';
    } else if (!Number.isFinite(total)) {
        lancamentos.textContent = 'Período dos filmes indisponível.';
    } else {
        lancamentos.textContent = 'Sem datas de lançamento disponíveis para este recorte.';
    }
}

function atualizarRodapeDispersao(api) {
    const dados = document.getElementById('dadosDispersao');
    const lancamentos = document.getElementById('periodoDispersao');
    const intervalo = formatarPeriodoDashboard(api?.periodo);

    dados.textContent = Number.isFinite(api?.total)
        ? 'Dispersão: ' + api.total.toLocaleString('pt-BR') + ' filmes analisados.'
        : 'Dados da dispersão indisponíveis.';
    lancamentos.textContent = 'Lançamentos na dispersão: ' + (intervalo || 'período indisponível') + '.';
}
function atualizarDicaRisco({ perfil, faixas }, faixaOrcamento) {
    if (!perfil || !faixas) return;

    document.getElementById("kpiRiscoDica").dataset.dica = [
        "Perfil da empresa: " + perfil,
        "Recorte: filmes do gênero avaliado, com receita positiva e orçamento de " +
            faixaOrcamento + " (60% a 100% do orçamento avaliado).",
        "Risco alto: abaixo de " + faixas.medio + "%.",
        "Risco médio: de " + faixas.medio + "% até menos de " + faixas.baixo + "%.",
        "Risco baixo: " + faixas.baixo + "% ou mais."
    ].join("\n");
}
