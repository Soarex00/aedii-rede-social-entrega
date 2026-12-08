"use strict";

const { Hash, AVL, Heap, mergeSort } = require("./estruturas");

/** Compara dois handles em ordem lexicográfica para desempatar consultas. */
function alfabetica(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Recebe itens, limite e comparador (melhor primeiro). Devolve até k em ordem. */
function melhores(itens, k, comparar) {
  if (k === 0) return [];
  // O pior selecionado fica na raiz. A inserção temporária do (k+1)-ésimo
  // seguida da retirada descarta exatamente o pior dos candidatos vistos.
  const heap = new Heap((a, b) => comparar(b, a));
  for (const item of itens) {
    heap.inserir(item);
    if (heap.tamanho > k) heap.retirar();
  }
  const saida = new Array(heap.tamanho);
  for (let i = saida.length - 1; i >= 0; i--) saida[i] = heap.retirar();
  return saida;
}

/** Grafo dirigido por listas de adjacência, índices hash de usuários e AVL de posts. */
class Rede {
  /** Recebe as três matrizes do carregador; traduz IDs externos em índices densos. */
  constructor(usuarios, seguidores, posts) {
    this.usuarios = [];
    this.posts = [];
    this.saidas = [];
    this.entradas = [];
    this.porHandle = new Hash(2 * usuarios.length + 1);
    const porId = new Hash(2 * usuarios.length + 1);
    this.datas = new AVL();
    for (const [id, usuario, nome, data_cadastro] of usuarios) {
      const indice = this.usuarios.length;
      this.porHandle.inserir(usuario, indice);
      porId.inserir(String(id), indice);
      this.usuarios.push({ id: Number(id), usuario, nome, data_cadastro,
        seguindo: 0, seguidores: 0, posts: 0, engajamento: 0 });
      this.saidas.push([]);
      this.entradas.push([]);
    }
    for (const [origem, destino] of seguidores) {
      const a = porId.buscar(String(origem));
      const b = porId.buscar(String(destino));
      this.saidas[a].push(b);
      this.entradas[b].push(a);
      this.usuarios[a].seguindo++;
      this.usuarios[b].seguidores++;
      this.usuarios[b].engajamento += 2;
    }
    for (const [id, autor, data, curtidas, texto] of posts) {
      const pessoa = this.usuarios[porId.buscar(String(autor))];
      const post = { id: Number(id), autor: pessoa.usuario, data, curtidas: Number(curtidas), texto };
      this.posts.push(post);
      this.datas.inserir(data, post);
      pessoa.posts++;
      pessoa.engajamento += post.curtidas;
    }
  }

  /** Resolve um handle pela tabela hash e devolve seu índice, ou lança erro. */
  indice(usuario) {
    const indice = this.porHandle.buscar(usuario);
    if (!Number.isInteger(indice) || indice < 0) throw new Error("Usuário inexistente: " + usuario);
    return indice;
  }

  /** Retorna cadastro e contadores já calculados para o handle solicitado. */
  buscar(usuario) {
    return this.usuarios[this.indice(usuario)];
  }

  /** Conta caminhos de dois passos a partir do handle e seleciona até k candidatos. */
  sugerir(usuario, k) {
    const origem = this.indice(usuario);
    const contagem = new Array(this.usuarios.length).fill(0);
    const candidatos = [];
    // -1 distingue o próprio usuário e vizinhos diretos de candidatos inéditos.
    contagem[origem] = -1;
    for (const vizinho of this.saidas[origem]) contagem[vizinho] = -1;
    for (const vizinho of this.saidas[origem]) {
      for (const destino of this.saidas[vizinho]) {
        if (contagem[destino] < 0) continue;
        if (contagem[destino] === 0) candidatos.push(destino);
        contagem[destino]++;
      }
    }
    return melhores(candidatos, k, (a, b) => contagem[b] - contagem[a] ||
      alfabetica(this.usuarios[a].usuario, this.usuarios[b].usuario))
      .map(i => ({ usuario: this.usuarios[i].usuario, conexoesEmComum: contagem[i] }));
  }

  /** DFS iterativa percorre entradas e saídas para contar componentes fracos e isolados. */
  comunidades() {
    const visitado = new Array(this.usuarios.length).fill(false);
    const tamanhos = [];
    let isolados = 0;
    for (let inicio = 0; inicio < visitado.length; inicio++) {
      if (visitado[inicio]) continue;
      if (!this.saidas[inicio].length && !this.entradas[inicio].length) isolados++;
      const pilha = [inicio];
      visitado[inicio] = true;
      let tamanho = 0;
      while (pilha.length) {
        const atual = pilha.pop();
        tamanho++;
        for (const lista of [this.saidas[atual], this.entradas[atual]]) {
          for (const vizinho of lista) {
            if (visitado[vizinho]) continue;
            visitado[vizinho] = true;
            pilha.push(vizinho);
          }
        }
      }
      tamanhos.push(tamanho);
    }
    return { total: tamanhos.length, tamanhos: mergeSort(tamanhos, (a, b) => b - a), isolados };
  }

  /** Busca inclusiva de datas ISO na AVL; devolve posts cronológicos e quantidade. */
  postsEntre(inicio, fim) {
    if (inicio > fim) throw new Error("Data inicial posterior à data final.");
    const posts = this.datas.intervalo(inicio, fim);
    return { total: posts.length, posts };
  }

  /** Lista até k usuários por seguidores, com desempate pelo handle. */
  topSeguidos(k) {
    return melhores(this.usuarios, k, (a, b) => b.seguidores - a.seguidores ||
      alfabetica(a.usuario, b.usuario)).map(({ usuario, seguidores }) => ({ usuario, seguidores }));
  }

  /** Lista até k posts por curtidas; empates seguem o menor ID. */
  topCurtidos(k) {
    return melhores(this.posts, k, (a, b) => b.curtidas - a.curtidas || a.id - b.id);
  }

  /** Ordena todos os usuários por engajamento e devolve os primeiros até o limite. */
  ranking(limite = 20) {
    const ordenados = mergeSort(this.usuarios.slice(), (a, b) =>
      b.engajamento - a.engajamento || alfabetica(a.usuario, b.usuario));
    return ordenados.slice(0, limite).map(({ usuario, engajamento }, i) =>
      ({ posicao: i + 1, usuario, engajamento }));
  }
}

module.exports = { Rede };
