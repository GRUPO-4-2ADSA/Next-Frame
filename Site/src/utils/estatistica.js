function percentil(valores, p) {
    if (valores.length === 0) return null;

    // nessa função, os 3 pontos se chama spread, eles pegam valores e removem do array, deixando os itens soltos.
    // Os [] pegam os valores que foram espalhados com o spread e colocam em um novo array
    // o sort no final recebe a função que compara 2 valores desses que estão soltos e retorna a-b
    // a partir disso, ele ordena os itens seguindo a logica de qual é o menor valor a partir de a-b
    let ordenados = [...valores].sort(function (a, b) { return a - b; });

    // p=porcentagem deseja
    // ele verifica: essa % equivale a qual indice?
    // Lista [10, 20, 30, 40, 50] com p = 50, que divido por 100 fica 0,5
    // 0,5 × 4 = 2
    let posicao = (p / 100) * (ordenados.length - 1);

    // Quando a posicao dá um número quebrado, como 1,5, não existe item nessa posição. O base e o resto dividem o número em duas partes para achar o valor que estaria ali.
    let base = Math.floor(posicao);
    let resto = posicao - base;

    // nesse if ele verifica se pegar o indice de base+1 vai dar undefined, se sim, ele vai retornar a base para ordenados,se não, ele vai retornar
    if (ordenados[base + 1] === undefined) return ordenados[base];

 
    // Se existe vizinho de cima: pega o valor de baixo (ordenados[base]) e o de cima
    // (ordenados[base + 1]), calcula a diferença entre eles, multiplica pelo resto
    // (a fração do caminho já andada a partir do base) e soma ao valor de baixo.
    return ordenados[base] + resto * (ordenados[base + 1] - ordenados[base]);
}


// chama o P50, que segue a logica que expliquei em posicao
function mediana(valores) {
    return percentil(valores, 50);
}


//o reduce funciona igual um for, ele recebe 2 parametros, sendo o primeiro parametro declarado  ↓ como 0 no fim. Ele percorre somando todos os indices do array da function media e dps fora dele
// ele é dividido pelo tamanho do array valores
function media(valores) {
    return valores.reduce(function (somaAtual, valorIndice) { return somaAtual + valorIndice; }, 0) / valores.length;
}

// Somas de desvios usadas na correlação e na regressão
function somasDeDesvios(x, y) {
    let mediaX = media(x); // Usa a function media para saber a media de X
    let mediaY = media(y); // Usa a function media para saber a media de y
    let sxy = 0; // Contador começando em 0, vai somando no loop
    let sxx = 0; // Contador começando em 0, vai somando no loop
    let syy = 0; // Contador começando em 0, vai somando no loop

    for (let i = 0; i < x.length; i++) {
        sxy += (x[i] - mediaX) * (y[i] - mediaY); // Calculo do numerador
        sxx += (x[i] - mediaX) ** 2; // Calculo da parte do x do denominador
        syy += (y[i] - mediaY) ** 2; // Calculo da parte do y do denominador
    }

    // gera um objeto com todas as variaveis definidas
    return {
        mediaX: mediaX,
        mediaY: mediaY,
        sxy: sxy,
        sxx: sxx,
        syy: syy };
}

// Correlação de Pearson entre dois conjuntos (-1 a 1)
//         Σ (xᵢ − x̄) · (yᵢ − ȳ)
// r = ─────────────────────────────────
//     √[ Σ (xᵢ − x̄)² · Σ (yᵢ − ȳ)² ]

// Parte de cima (numerador):
// - Um único loop (for): para cada índice i, calcula (xᵢ - médiaX) e (yᵢ - médiaY)
// - Multiplica as duas diferenças daquela rodada e acumula no somatório (Σ)

// Parte de baixo (denominador):
// - Dois somatórios independentes:
//   1. ΣX: eleva (xᵢ - médiaX) ao quadrado em cada rodada e soma tudo em um total
//   2. ΣY: eleva (yᵢ - médiaY) ao quadrado em cada rodada e soma tudo em outro total
// - Multiplica os dois totais finais (ΣX * ΣY)
// - Extrai a raiz quadrada desse produto

// Resultado final:
// - Divide o total de cima pelo resultado da raiz de baixo, travando o valor entre -1 e +1

// x = orçamento y = receita
function correlacao(x, y) {
    if (x.length < 2) return null;

    //se a soma dos Devios forem 0, não tem como medir a correlação, então ele retorna null
    let s = somasDeDesvios(x, y);
    if (s.sxx === 0 || s.syy === 0) return null;

    //se não, basicamente retorna a formula, visto que ja foi acumulado na função somaDosDesvios
    return s.sxy / Math.sqrt(s.sxx * s.syy);
}

// Reta de tendência: y = a * x + b
// a regressão serve pra tentar prever um padrão e indicar
// um caminho futuro de maior possibilidade a partir da correlação.
function regressao(x, y) {

    //Se o tamanho de x for menor que 2, não tem como fazer uma reta com 1 ponto
    if (x.length < 2) return null;

    // Se x for zero, não tem como traçar uma reta de regressão pq não tem valores oscilando em x(receita)
    let s = somasDeDesvios(x, y);
    if (s.sxx === 0) return null;


    // O codigo abaixo é igual a 
    // Σ (xᵢ − x̄) · (yᵢ − ȳ) / por Σ (xᵢ − x̄)²
    let a = s.sxy / s.sxx;
    return {
        a: a,
        b: s.mediaY - a * s.mediaX };
        // a é a inclinação da reta: quanto a receita sobe para cada 1 de orçamento.
        // b é onde a reta corta o eixo vertical: a receita prevista quando o orçamento é 0.
}

// Limites do IQR (Intervalo Interquartil) para detecção de outliers
//
// Fórmulas:
//   IQR = Q3 − Q1
//   min = Q1 − (1.5 × IQR)
//   max = Q3 + (1.5 × IQR)

//   Q1  = 1º Quartil (percentil 25% — limita os primeiros 25% dos dados)
//   Q3  = 3º Quartil (percentil 75% — limita os primeiros 75% dos dados)
//   IQR = Amplitude central que concentra os 50% mais comuns da amostra
//   1.5 = Fator de Tukey (tolerância padrão para definir as cercas)
function limitesIQR(valores) {
    let q1 = percentil(valores, 25);
    let q3 = percentil(valores, 75);
    let iqr = q3 - q1;
    return {
        min: q1 - 1.5 * iqr,
        max: q3 + 1.5 * iqr };
        // segue o PEMDAS pra essas formulas acima
}

module.exports = { percentil, mediana, correlacao, regressao, limitesIQR };