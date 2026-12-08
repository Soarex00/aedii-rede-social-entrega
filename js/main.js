"use strict";

const { socialCarregarDados } = require("./aedlib");
const { executar } = require("./cli");

// Carrega os arquivos somente ao executar uma consulta.
executar(process.argv.slice(2), () => {
  const { Rede } = require("./rede");
  return new Rede(...socialCarregarDados());
});
