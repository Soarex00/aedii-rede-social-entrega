"use strict";

/** Cada linha informa a sintaxe e um exemplo de argumentos para node js/main.js. */
const ajuda = [
  "Uso: node js/main.js COMANDO [argumentos] [--json]",
  "buscar @usuario                  Ex.: buscar '@henrique_nascimento'",
  "sugerir @usuario k               Ex.: sugerir '@henrique_nascimento' 5",
  "comunidades                      Ex.: comunidades",
  "posts-entre data1 data2          Ex.: posts-entre 2025-09-01 2025-09-03",
  "top-seguidos k                   Ex.: top-seguidos 10",
  "top-curtidos k                   Ex.: top-curtidos 10",
  "ranking [--limite n]             Ex.: ranking --limite 20",
  "ajuda                            Ex.: ajuda --json"
];

/** Confere o número de parâmetros e indica ao usuário como consultar a sintaxe. */
function quantidade(args, esperada) {
  if (args.length !== esperada) throw new Error("Quantidade de parâmetros inválida. Consulte ajuda.");
}

/** Converte um argumento decimal não negativo em inteiro representável exatamente. */
function natural(valor) {
  const n = Number(valor);
  if (!/^\d+$/.test(valor) || !Number.isSafeInteger(n)) {
    throw new Error("Esperado um inteiro não negativo para k ou limite.");
  }
  return n;
}

/** Valida o identificador de usuário antes de consultar a tabela hash. */
function usuario(valor) {
  if (!/^@[^\s@]+$/.test(valor)) throw new Error("Informe o usuário no formato @usuario.");
  return valor;
}

/** Verifica formato e calendário, incluindo o dia adicional nos anos bissextos. */
function data(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) throw new Error("Use datas no formato AAAA-MM-DD.");
  const instante = new Date(valor + "T00:00:00Z");
  if (!Number.isFinite(instante.getTime()) || instante.toISOString().slice(0, 10) !== valor) {
    throw new Error("Data inexistente no calendário.");
  }
  return valor;
}

/** Interpreta argumentos e delega a consulta à rede, criada apenas após validar a sintaxe. */
function consultar(args, criarRede) {
  const comando = (args.shift() || "ajuda").toLowerCase().replace(/_/g, "-");
  switch (comando) {
    case "ajuda":
      quantidade(args, 0);
      return ajuda;
    case "buscar": {
      quantidade(args, 1);
      const nome = usuario(args[0]);
      return criarRede().buscar(nome);
    }
    case "sugerir": {
      quantidade(args, 2);
      const nome = usuario(args[0]);
      const k = natural(args[1]);
      return criarRede().sugerir(nome, k);
    }
    case "comunidades":
      quantidade(args, 0);
      return criarRede().comunidades();
    case "posts-entre": {
      quantidade(args, 2);
      const inicio = data(args[0]);
      const fim = data(args[1]);
      if (inicio > fim) throw new Error("Data inicial posterior à data final.");
      return criarRede().postsEntre(inicio, fim);
    }
    case "top-seguidos":
    case "top-curtidos": {
      quantidade(args, 1);
      const k = natural(args[0]);
      return comando === "top-seguidos" ? criarRede().topSeguidos(k) : criarRede().topCurtidos(k);
    }
    case "ranking": {
      let limite = 20;
      if (args.length) {
        quantidade(args, 2);
        if (args[0] !== "--limite") throw new Error("Use ranking --limite n.");
        limite = natural(args[1]);
      }
      return criarRede().ranking(limite);
    }
    default:
      throw new Error("Comando inválido.\n" + ajuda.join("\n"));
  }
}

/** Apresenta registros e listas completos em texto, preservando a ordem dos resultados. */
function apresentar(resultado) {
  if (Array.isArray(resultado)) {
    return resultado.length ? resultado.map(apresentar).join("\n") : "(nenhum resultado)";
  }
  if (resultado !== null && typeof resultado === "object") {
    return Object.entries(resultado).map(([nome, valor]) => nome + ": " + apresentar(valor)).join(" | ");
  }
  return String(resultado);
}

/** Escreve resultados em stdout e erros em stderr. O modo JSON também serializa erros. */
function executar(argumentos, criarRede) {
  const json = argumentos.includes("--json");
  const args = argumentos.filter(arg => arg !== "--json");
  try {
    if (argumentos.length - args.length > 1) throw new Error("Opção --json repetida.");
    const resultado = consultar(args, criarRede);
    console.log(json ? JSON.stringify(resultado) : apresentar(resultado));
  } catch (erro) {
    console.error(json ? JSON.stringify({ erro: erro.message }) : erro.message);
    process.exitCode = 1;
  }
}

module.exports = { executar };
