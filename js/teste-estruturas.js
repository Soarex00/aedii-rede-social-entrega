"use strict";
const assert = require("node:assert/strict");
const { Hash, AVL, Heap, mergeSort } = require("./estruturas");

const hash = new Hash(1);
for (let i = 0; i < 100; i++) hash.inserir("nome" + i, i);
for (let i = 0; i < 100; i++) assert.equal(hash.buscar("nome" + i), i);
hash.inserir("nome0", 300);
assert.equal(hash.buscar("nome0"), 300);
assert.equal(hash.buscar("inexistente"), undefined);
console.log("Hash: 100 chaves no mesmo balde, atualização e ausência verificadas.");

/** Verifica a ordem, altura armazenada e diferença de altura em cada nó. */
function validarAVL(no, minimo = -Infinity, maximo = Infinity) {
  if (!no) return 0;
  assert.ok(minimo < no.data && no.data < maximo);
  const esq = validarAVL(no.esq, minimo, no.data);
  const dir = validarAVL(no.dir, no.data, maximo);
  assert.ok(Math.abs(esq - dir) <= 1);
  assert.equal(no.altura, 1 + Math.max(esq, dir));
  return no.altura;
}
for (const ordem of [[3,2,1], [1,2,3], [3,1,2], [1,3,2]]) {
  const avl = new AVL();
  for (const chave of ordem) avl.inserir(chave, chave);
  validarAVL(avl.raiz);
  assert.equal(avl.raiz.data, 2);
}
const avl = new AVL();
for (let i = 0; i < 1024; i++) avl.inserir(i, i);
validarAVL(avl.raiz);
avl.inserir(501, "mesma data");
assert.deepEqual(avl.intervalo(500, 502), [500, 501, "mesma data", 502]);
assert.deepEqual(avl.intervalo(1500, 2000), []);
assert.deepEqual(avl.intervalo(9, 8), []);
console.log("AVL: quatro rotações, 1024 chaves crescentes, alturas, repetição e limites verificados.");

const heap = new Heap((a, b) => a - b);
/** Valida a relação de prioridade entre cada nó da heap e seu pai. */
function validarHeap() {
  for (let i = 1; i < heap.tamanho; i++) assert.ok(heap.itens[Math.floor((i - 1) / 2)] <= heap.itens[i]);
}
for (let i = 0; i < 257; i++) {
  heap.inserir((i * 19) % 257);
  validarHeap();
}
for (let i = 0; i < 257; i++) {
  assert.equal(heap.retirar(), i);
  validarHeap();
}
assert.equal(heap.retirar(), undefined);
console.log("Heap: invariantes após cada uma de 257 inserções e 257 remoções verificadas.");

assert.deepEqual(mergeSort([], (a, b) => a - b), []);
const registros = [[2,"a"], [1,"b"], [2,"c"], [1,"d"], [3,"e"]];
assert.deepEqual(mergeSort(registros, (a, b) => a[0] - b[0]),
  [[1,"b"], [1,"d"], [2,"a"], [2,"c"], [3,"e"]]);
assert.deepEqual(registros[0], [2,"a"]);
console.log("Merge sort: entrada vazia, tamanho ímpar, estabilidade e preservação da entrada verificadas.");
