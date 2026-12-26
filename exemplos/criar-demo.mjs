// Cria um projeto fictício em pasta temporária e gera exemplos/demo.html. Uso: node exemplos/criar-demo.mjs
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INGLES } from './ingles.mjs';

const nosDois = (texto) => {
  if (!INGLES[texto]) throw new Error(`Falta o inglês de: ${texto}`);
  return { 'pt-BR': texto, en: INGLES[texto] };
};
const aqui = dirname(fileURLToPath(import.meta.url));
const ATLAS = join(aqui, '../skills/mm-code-atlas/scripts/atlas.mjs');

// Sorteio com semente fixa: o exemplo sai igual em qualquer computador.
let semente = 20261226;
const sorteio = (n) => { semente = (semente * 48271) % 2147483647; return semente % n; };

/** nome na tela, grupo, pasta, quantidade de arquivos e pastas que costuma usar */
const MODULOS = [
  ['Servidor e rotas', 'entrada', 'src/rotas', 12, ['src/sessao', 'src/telas', 'src/api']],
  ['Sessão e acesso', 'seguranca', 'src/sessao', 12, ['src/usuarios', 'src/base']],
  ['Permissões', 'seguranca', 'src/permissoes', 9, ['src/usuarios']],
  ['Usuários', 'regra', 'src/usuarios', 14, ['src/dados', 'src/base']],
  ['Telas', 'entrada', 'src/telas', 34, ['src/pedidos', 'src/cardapio', 'src/clientes', 'src/caixa', 'src/permissoes']],
  ['API', 'entrada', 'src/api', 18, ['src/pedidos', 'src/entregas', 'src/permissoes']],
  ['Pedidos', 'regra', 'src/pedidos', 32, ['src/cardapio', 'src/clientes', 'src/dados', 'src/base', 'src/avisos']],
  ['Cardápio', 'regra', 'src/cardapio', 20, ['src/dados', 'src/estoque']],
  ['Clientes', 'regra', 'src/clientes', 15, ['src/dados', 'src/base']],
  ['Caixa', 'regra', 'src/caixa', 26, ['src/pedidos', 'src/dados', 'src/base']],
  ['Estoque', 'regra', 'src/estoque', 16, ['src/dados', 'src/base']],
  ['Entregas', 'regra', 'src/entregas', 14, ['src/pedidos', 'src/clientes', 'src/avisos']],
  ['Avisos', 'apoio', 'src/avisos', 10, ['src/base']],
  ['Relatórios', 'regra', 'src/relatorios', 17, ['src/caixa', 'src/pedidos', 'src/estoque', 'src/dados']],
  ['Base comum', 'apoio', 'src/base', 13, []],
  ['Banco de dados', 'dados', 'src/dados', 30, ['src/base']],
];
const PECAS = ['criar', 'listar', 'buscar', 'validar', 'calcular', 'fechar', 'enviar', 'conferir', 'resumo', 'regras', 'tipos', 'historico'];
const PASSOS = [
  ['servidor', 'Servidor', 'Recebe o pedido do navegador.', 'src/rotas/servidor.ts'],
  ['app', 'Sessão', 'Descobre quem está pedindo.', 'src/sessao/atual.ts'],
  ['app', 'Permissões', 'Só passa quem pode vender.', 'src/permissoes/conferir.ts'],
  ['app', 'Tela', 'Lê o pedido digitado no balcão.', 'src/telas/novo-pedido.tsx'],
  ['app', 'Pedido', 'Confere os itens e calcula o total.', 'src/pedidos/registrar.ts'],
  ['app', 'Estoque', 'Separa os ingredientes.', 'src/estoque/baixar.ts'],
  ['banco', 'Banco', 'Grava tudo de uma vez, ou nada.', 'src/dados/transacao.ts'],
];

const arquivos = new Map(MODULOS.map(([, , pasta, n]) => {
  const fixos = PASSOS.map((p) => p[3]).filter((f) => dirname(f) === pasta);
  const outros = Array.from({ length: n - fixos.length }, (_, k) => `${pasta}/${PECAS[k % PECAS.length]}${k >= PECAS.length ? `-${Math.floor(k / PECAS.length) + 1}` : ''}.ts`);
  return [pasta, [...new Set([...fixos, ...outros])]];
}));
const pasta = mkdtempSync(join(tmpdir(), 'atlas-demo-'));
const gravar = (nome, texto) => { mkdirSync(dirname(join(pasta, nome)), { recursive: true }); writeFileSync(join(pasta, nome), texto); };
try {
  for (const [, , meu, , usa] of MODULOS) {
    for (const f of arquivos.get(meu)) {
      const alvos = new Set(Array.from({ length: 1 + sorteio(3) }, () => arquivos.get(meu)[sorteio(arquivos.get(meu).length)]));
      for (const u of usa) for (let k = sorteio(3); k > 0; k--) alvos.add(arquivos.get(u)[Math.min(sorteio(arquivos.get(u).length), sorteio(arquivos.get(u).length))]);
      alvos.delete(f);
      const linhas = [...alvos].map((a) => `import '${relative(dirname(f), a).replaceAll('\\', '/').replace(/^(?!\.)/, './').replace(/\.tsx?$/, '')}';`);
      gravar(f, linhas.join('\n') + '\n// exemplo'.repeat(20 + sorteio(150) + (sorteio(9) === 0 ? 160 : 0)));
    }
  }
  gravar('atlas.config.json', JSON.stringify({
    titulo: nosDois('Atlas da Cafeteria Aurora (projeto fictício)'), saida: 'demo.html',
    grupos: {
      entrada: { nome: nosDois('Entrada e telas'), cor: '#78b8f0' }, seguranca: { nome: nosDois('Segurança'), cor: '#6fe3b4' }, regra: { nome: nosDois('Regras de negócio'), cor: '#a48ee8' },
      apoio: { nome: nosDois('Apoio'), cor: '#8098a0' }, dados: { nome: nosDois('Banco de dados'), cor: '#f2ab4b' },
    },
    modulos: MODULOS.map(([nome, grupo, caminho]) => ({ nome: nosDois(nome), grupo, caminhos: [caminho] })),
    responsaveis: {
      servidor: { nome: nosDois('Servidor web'), cor: '#78b8f0' }, app: { nome: nosDois('Responsabilidade da aplicação'), cor: '#6fe3b4' }, banco: { nome: nosDois('Responsabilidade do banco'), cor: '#f2ab4b' },
    },
    caminho: PASSOS.map(([responsavel, titulo, texto, arquivo]) => ({ responsavel, titulo: nosDois(titulo), texto: nosDois(texto), arquivo })),
  }));
  execFileSync('git', ['init', '-q'], { cwd: pasta });
  execFileSync('git', ['-c', 'core.autocrlf=false', 'add', '-A'], { cwd: pasta, stdio: 'ignore' });
  process.stdout.write(execFileSync(process.execPath, [ATLAS, 'gerar'], { cwd: pasta }));
  copyFileSync(join(pasta, 'demo.html'), join(aqui, 'demo.html'));
} finally {
  rmSync(pasta, { recursive: true, force: true, maxRetries: 3 });
}
