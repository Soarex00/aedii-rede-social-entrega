"use strict";

/** Tabela de dispersão com encadeamento em vetores de pares. */
class Hash {
  /** Reserva capacidade baldes, inicialmente vazios. */
  constructor(capacidade = 4093) {
    if (!Number.isSafeInteger(capacidade) || capacidade < 1) throw new RangeError("Capacidade inválida");
    this.baldes = new Array(capacidade);
  }

  /** Converte a chave em índice por acumulação polinomial em O(comprimento). */
  indice(chave) {
    let codigo = 0;
    const texto = String(chave);
    for (let i = 0; i < texto.length; i++) {
      codigo = (codigo * 31 + texto.charCodeAt(i)) % this.baldes.length;
    }
    return codigo;
  }

  /** Insere ou substitui o valor da chave, percorrendo apenas seu balde. */
  inserir(chave, valor) {
    const i = this.indice(chave);
    const balde = this.baldes[i] || (this.baldes[i] = []);
    for (const par of balde) {
      if (par[0] === chave) {
        par[1] = valor;
        return;
      }
    }
    balde.push([chave, valor]);
  }

  /** Devolve o valor da chave ou undefined quando ausente. */
  buscar(chave) {
    for (const par of this.baldes[this.indice(chave)] || []) {
      if (par[0] === chave) return par[1];
    }
    return undefined;
  }
}

/** Nó da AVL que agrupa todos os posts da mesma data em ordem de inserção. */
class NoData {
  /** Inicializa uma folha de altura um com o primeiro post da data. */
  constructor(data, post) {
    this.data = data;
    this.posts = [post];
    this.altura = 1;
    this.esq = this.dir = null;
  }
}

/** Altura da subárvore, convencionando zero para o ramo vazio. */
function altura(no) { return no ? no.altura : 0; }

/** Recalcula a altura a partir dos filhos após mudança de ponteiros. */
function atualizar(no) { no.altura = 1 + Math.max(altura(no.esq), altura(no.dir)); }

/** Promove o filho esquerdo e devolve a nova raiz, em O(1). */
function girarDireita(no) {
  const nova = no.esq;
  no.esq = nova.dir;
  nova.dir = no;
  atualizar(no);
  atualizar(nova);
  return nova;
}

/** Promove o filho direito e devolve a nova raiz, em O(1). */
function girarEsquerda(no) {
  const nova = no.dir;
  no.dir = nova.esq;
  nova.esq = no;
  atualizar(no);
  atualizar(nova);
  return nova;
}

/** Insere post na subárvore e devolve a raiz após corrigir o balanceamento. */
function inserirData(no, data, post) {
  if (!no) return new NoData(data, post);
  if (data === no.data) {
    no.posts.push(post);
    return no;
  }
  if (data < no.data) no.esq = inserirData(no.esq, data, post);
  else no.dir = inserirData(no.dir, data, post);
  atualizar(no);
  const saldo = altura(no.esq) - altura(no.dir);
  // Na inserção em zigue-zague, alinhe o filho antes de girar a raiz.
  if (saldo > 1) {
    if (data > no.esq.data) no.esq = girarEsquerda(no.esq);
    return girarDireita(no);
  }
  if (saldo < -1) {
    if (data < no.dir.data) no.dir = girarDireita(no.dir);
    return girarEsquerda(no);
  }
  return no;
}

/** Índice AVL por datas ISO, cuja ordem textual coincide com a cronológica. */
class AVL {
  /** Inicializa um índice vazio. */
  constructor() { this.raiz = null; }

  /** Adiciona post à sua data em O(log D), para D datas distintas. */
  inserir(data, post) { this.raiz = inserirData(this.raiz, data, post); }

  /** Devolve os posts do intervalo fechado em O(log D + quantidade devolvida). */
  intervalo(inicio, fim) {
    const encontrados = [];
    /** Visita em ordem apenas ramos capazes de conter datas do intervalo. */
    function visitar(no) {
      if (!no) return;
      if (inicio < no.data) visitar(no.esq);
      if (inicio <= no.data && no.data <= fim) {
        for (const post of no.posts) encontrados.push(post);
      }
      if (no.data < fim) visitar(no.dir);
    }
    if (inicio <= fim) visitar(this.raiz);
    return encontrados;
  }
}

/** Heap binária em vetor. O comparador dá prioridade ao primeiro item se negativo. */
class Heap {
  /** Inicializa uma fila de prioridade vazia com o comparador informado. */
  constructor(comparar) { this.itens = []; this.comparar = comparar; }

  /** Devolve a quantidade de elementos em O(1). */
  get tamanho() { return this.itens.length; }

  /** Insere valor e sobe pela cadeia de pais enquanto tiver prioridade, em O(log n). */
  inserir(valor) {
    let i = this.tamanho;
    this.itens.push(valor);
    while (i > 0) {
      const pai = Math.floor((i - 1) / 2);
      if (this.comparar(valor, this.itens[pai]) >= 0) break;
      this.itens[i] = this.itens[pai];
      i = pai;
    }
    this.itens[i] = valor;
  }

  /** Retira o item prioritário em O(log n), ou devolve undefined se vazia. */
  retirar() {
    if (!this.tamanho) return undefined;
    const primeiro = this.itens[0];
    const ultimo = this.itens.pop();
    if (this.tamanho) {
      let i = 0;
      while (2 * i + 1 < this.tamanho) {
        // O filho de maior prioridade ocupa a lacuna antes do outro irmão.
        let filho = 2 * i + 1;
        if (filho + 1 < this.tamanho && this.comparar(this.itens[filho + 1], this.itens[filho]) < 0) filho++;
        if (this.comparar(ultimo, this.itens[filho]) <= 0) break;
        this.itens[i] = this.itens[filho];
        i = filho;
      }
      this.itens[i] = ultimo;
    }
    return primeiro;
  }
}

/** Devolve cópia ordenada estável pelo comparador, em O(n log n) tempo e O(n) espaço. */
function mergeSort(array, comparar) {
  let origem = array.slice();
  let destino = new Array(origem.length);
  for (let largura = 1; largura < origem.length; largura *= 2) {
    for (let inicio = 0; inicio < origem.length; inicio += 2 * largura) {
      const meio = Math.min(inicio + largura, origem.length);
      const fim = Math.min(meio + largura, origem.length);
      let a = inicio, b = meio;
      for (let i = inicio; i < fim; i++) {
        if (b === fim || (a < meio && comparar(origem[a], origem[b]) <= 0)) destino[i] = origem[a++];
        else destino[i] = origem[b++];
      }
    }
    // Cada passada produz blocos duas vezes maiores para a próxima intercalação.
    [origem, destino] = [destino, origem];
  }
  return origem;
}

module.exports = { Hash, AVL, Heap, mergeSort };
