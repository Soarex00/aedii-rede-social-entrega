# Rede social simplificada — AED II

## Execução e organização

Na raiz, execute `node js/main.js ajuda`. O programa usa Node.js e a biblioteca padrão. Cada chamada carrega os três CSVs originais. A biblioteca inicial converte cada linha em campos de texto. A classe Rede constrói índices em memória e a CLI converte os resultados em texto ou JSON. Os índices duram uma execução.

| Comando após `node js/main.js` | Resultado esperado e critério de aceite |
|---|---|
| `buscar '@henrique_nascimento'` | Hash própria localiza o perfil, que inclui nome, cadastro e contagens de seguidos, seguidores e posts. Usuário ausente gera erro. |
| `sugerir '@henrique_nascimento' 5` | Grafo dirigido e heap selecionam até cinco candidatos por intermediários em comum. Excluir a origem e os perfis que ela já segue. |
| `comunidades` | Travessia do grafo em ambos os sentidos. Exibir componentes em ordem decrescente de tamanho e contar isolados. |
| `posts-entre 2025-09-01 2025-09-01` | AVL inclui os dois extremos, mantém datas repetidas e devolve posts em ordem cronológica com total. Podar ramos fora do intervalo. |
| `top-seguidos 3` | Heap própria seleciona usuários pela contagem de seguidores. |
| `top-curtidos 3` | Heap própria seleciona posts por curtidas, incluindo autor, data e texto. |
| `ranking --limite 20` | Ordenação própria em O(U log U). Pontuação igual a duas vezes o número de seguidores mais as curtidas recebidas. Empate por nome de usuário. |
| `ajuda` | Lista os comandos, parâmetros e exemplos. Comando inválido também apresenta a ajuda e termina com erro. |

Acrescente `--json` para consumir os resultados por programa. Os sete comandos de consulta cobrem os itens 3.1–3.6 do README. A chamada única, a ajuda, o JSON, os códigos de saída e os exemplos documentados correspondem ao bônus 3.7. A rubrica também avalia a clareza do código e do relatório e exige a entrega pelo Blackboard no prazo.

## Autoria e fontes

O enunciado, a rubrica, os CSVs e o carregador vieram do [repositório da disciplina](https://github.com/chiarorosa/aedii-rede-social/tree/62dfcd21c030dc35e5038f5cb87f0ec9e4a2891e). A pedido do aluno, o Codex e seus subagentes participaram da auditoria, escreveram a implementação e os testes e prepararam este relatório. Os resultados abaixo identificam as verificações executadas pelo assistente. O enunciado pede que o aluno consiga explicar o código e não explicita uma política de uso de IA.

O carregador conserva os identificadores usados pela interface original. O código novo segue os critérios de documentação e legibilidade da rubrica. A auditoria identificou marcas adicionais nos comentários das duas bibliotecas, sem exigência correspondente no README ou na avaliação.

## Decisões de implementação

- **Hash.** Em `js/estruturas.js`, cada caractere atualiza o índice por multiplicação por 31, soma do código do caractere e redução módulo capacidade. Os pares que colidem ficam no mesmo balde. Buscar compara a chave inteira dentro desse balde. Como a carga conhece U usuários, a rede reserva 2U+1 baldes por tabela, mantendo o fator de carga abaixo de 0,5. Um índice traduz o handle e outro traduz o ID externo para a posição no vetor.
- **AVL.** Cada nó representa uma data ISO e guarda os posts desse dia na ordem do arquivo. Após inserir, a diferença de alturas determina se uma rotação simples ou dupla deve promover um filho. A AVL mantém altura logarítmica durante inserções, enquanto inserir no meio de um vetor ordenado exigiria deslocamentos. Na consulta, o ramo esquerdo só interessa quando o limite inferior é anterior à data do nó. O teste simétrico decide a descida à direita. A visita em ordem entrega datas crescentes.
- **Heap.** O comparador coloca na raiz o pior dos selecionados. Ao entrar o candidato de número k+1, a remoção da raiz conserva os k melhores vistos até então. Extrair do pior ao melhor e preencher a saída de trás para frente produz a ordem pedida. Nos empates de seguidores e sugestões vale o handle crescente. Para curtidas vale o menor ID.
- **Grafo.** Em `js/rede.js`, cada aresta aparece na lista de saídas da origem e na de entradas do destino. Para sugerir, cada caminho de dois passos soma um intermediário ao candidato. A origem e os vizinhos diretos ficam marcados antes dessa contagem. Para comunidades, uma DFS com pilha percorre entradas e saídas. Marcar ao empilhar evita contar um usuário duas vezes. Um isolado tem as duas listas vazias.
- **Ordenação.** Merge sort iterativo intercala pares de blocos de largura 1, 2, 4 e assim por diante. Cada passagem toca O(U) elementos e o número de passagens é logarítmico, inclusive para uma entrada já ordenada. O comparador usa primeiro engajamento decrescente e depois handle crescente. O limite da CLI corta a apresentação somente após ordenar todos.
- **Interface.** `js/main.js` liga o carregador à CLI. `js/cli.js` valida argumentos e datas de calendário, chama a consulta e apresenta o resultado. Erros vão para stderr com status 1. `js/main-original.js` conserva o ponto de entrada fornecido. Os objetos com campos fixos representam registros de usuário, post ou resultado. A busca por chave usa a hash implementada no projeto.

## Custos

U, E e P são as quantidades de usuários, conexões e posts. D conta datas distintas. Os custos abaixo começam após a indexação, consideram strings de tamanho limitado e incluem o espaço do resultado. Cada processo de consulta também paga a leitura dos arquivos e a construção dos índices, com tempo esperado O(U + E + P log(D+1)) e memória O(U + E + P), além dos bytes dos textos. A serialização acrescenta tempo e espaço proporcionais à saída emitida.

| Operação | Tempo | Espaço adicional e motivo |
|---|---|---|
| Buscar | O(1) esperado, O(U) se todas as chaves colidirem | O(1). Os contadores são acumulados na carga. Para handles de comprimento variável, calcular o índice também custa O(comprimento). |
| Sugerir | O(U + F + W + C log(h+2)) esperado | O(U + C + h). F é o grau de saída da origem, W soma os graus de saída desses vizinhos, C é a quantidade de candidatos e h = min(k,C). O vetor de contagens é inicializado para todos os usuários. |
| Comunidades | O(U + E + G log(G+1)) | O(U). A DFS examina usuários e arestas. G é o número de componentes cujos tamanhos são ordenados. |
| Posts entre datas | O(log(D+1) + R) | O(log(D+1) + R), para a pilha de busca e os R posts devolvidos. Um intervalo cobrindo a base inteira precisa emitir todos os posts. |
| Top seguidos ou curtidos | O(N log(h+2)), h = min(N,k) | O(h+1). N vale U para seguidores e P para curtidas. Para k = 0 a seleção retorna imediatamente. |
| Ranking | O(U log(U+1)) | O(U) para intercalar os vetores e extrair a apresentação. |

## Verificações executadas

Ambiente de teste: Node.js v24.19.0 no Windows. Nos exemplos para PowerShell, as aspas em torno do handle impedem que o terminal interprete o caractere inicial. Cada linha abaixo representa uma chamada a `node js/main.js`. As saídas extensas estão resumidas.

| Argumentos testados | Resultado observado |
|---|---|
| `buscar '@henrique_nascimento'` | ID 1, Henrique Nascimento, cadastro 2022-10-26, segue 10, tem 12 seguidores, 8 posts e engajamento 30. |
| `sugerir '@henrique_nascimento' 3 --json` | @andre_martins2, @beatriz_moreira3 e @eduarda_rocha5, cada um com 2 intermediários. Com k=99999, os 65 candidatos e suas contagens coincidiram com a referência. |
| `sugerir '@mariana_gomes' 10 --json` | `[]`, usuário isolado. |
| `comunidades --json` | 76 componentes, 58 isolados. Os três maiores têm 930, 620 e 310 usuários. A sequência completa coincidiu com a travessia de referência. |
| `posts-entre 2025-09-01 2025-09-01 --json` | 23 posts. Todos os IDs coincidiram com o filtro direto no CSV. |
| `posts-entre 1900-01-01 1900-01-02 --json` | `{"total":0,"posts":[]}` |
| `top-seguidos 99999 --json` | 2.000 resultados conferidos em ordem. Primeiro @nicolas_mendes com 110. |
| `top-curtidos 99999 --json` | 20.000 IDs conferidos em ordem. Primeiro post 7571, de @zeca_pinto, em 2025-06-16, com 2.988 curtidas. Com k=0 a saída foi `[]`. |
| `ranking --limite 99999 --json` | 2.000 pares de usuário e pontuação conferidos. Primeiro @zeca_pinto com 3.012. |
| `buscar '@inexistente' --json` | Status 1, mensagem de usuário inexistente. |
| `posts-entre 2025-09-01 2024-01-01 --json` | Status 1, data inicial posterior à final. A data inexistente 2025-02-29 também gerou erro. |
| `sugerir '@henrique_nascimento' abc --json` | Status 1, exigência de inteiro não negativo. |
| `ajuda --json` e `desconhecido --json` | Ajuda com exemplos e status 0 no primeiro caso. Comando inválido, ajuda e status 1 no segundo. |

As comparações independentes leram os CSVs diretamente em um verificador externo durante a auditoria de resultados. A aplicação entregue usa JavaScript. O teste reproduzível `node js/teste-estruturas.js` passou com 100 chaves no mesmo balde, quatro casos de rotação da AVL, 1.024 chaves crescentes, datas repetidas e checagem de alturas. Também verificou a relação pai-filho da heap após cada uma de 257 inserções e 257 remoções e a estabilidade do merge sort. `node js/teste-rede.js` passou nas oito verificações do grafo sintético, incluindo ciclos, ID esparso, empates, intervalo inclusivo e isolado.

As seis funcionalidades da rubrica e a CLI foram implementadas. A atribuição do conceito e o registro do horário de entrega cabem à disciplina.
