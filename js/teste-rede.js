"use strict";

const assert = require("node:assert/strict");
const { Rede } = require("./rede");

// IDs esparsos verificam a tradução entre identificadores do CSV e índices do grafo.
const usuarios = [[9, "@a"], [15, "@b"], [71, "@c"], [106, "@d"], [112, "@e"], [321, "@f"]]
  .map(([id, usuario]) => [id, usuario, usuario, "2020-01-01"]);
const conexoes = [[9, 15], [9, 71], [15, 106], [71, 106], [71, 112], [15, 9], [71, 15]];
const posts = [[1, 9, "2025-01-01", 9, "abc"], [2, 15, "2025-01-01", 9, "def"]];
const rede = new Rede(usuarios, conexoes, posts);

// A volta a @a e o caminho indireto até @b devem ser excluídos.
assert.deepEqual(rede.sugerir("@a", 50), [
  { usuario: "@d", conexoesEmComum: 2 },
  { usuario: "@e", conexoesEmComum: 1 }
]);
assert.deepEqual(rede.comunidades(), { total: 2, tamanhos: [5, 1], isolados: 1 });
assert.deepEqual(rede.topSeguidos(3).map(item => item.usuario), ["@b", "@d", "@a"]);
assert.deepEqual(rede.topCurtidos(20).map(item => item.id), [1, 2]);
assert.deepEqual(rede.ranking().map(item => item.usuario), ["@b", "@a", "@d", "@c", "@e", "@f"]);
assert.equal(rede.postsEntre("2025-01-01", "2025-01-01").total, 2);
assert.throws(() => rede.buscar("@ausente"), /inexistente/);
assert.equal(rede.buscar("@a").seguindo, 2);
console.log("8 verificações da rede passaram.");
