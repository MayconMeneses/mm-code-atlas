import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { escrever, git, projeto, rodar } from './apoio.mjs';

const SAIDA = 'docs/arquitetura/atlas.html';
const BASE = { 'src/a.js': "import './b.js';", 'src/b.js': '' };
const ler = (p, f = SAIDA) => readFileSync(join(p, f), 'utf8');
const dados = (p) => JSON.parse(/^const D=(.*);$/m.exec(ler(p))[1]);

test('gera, confere e acusa quando o código muda', (t) => {
  const p = projeto(t, BASE);
  assert.ok(rodar(p, 'gerar').ok);
  assert.deepEqual(dados(p).links, [[0, 1]]);
  assert.ok(rodar(p, 'conferir').ok);
  writeFileSync(join(p, 'src/b.js'), "import './a.js';");
  assert.ok(rodar(p, 'conferir').ok, 'mudança fora do índice não conta');
  git(p, 'add', '-A');
  assert.match(rodar(p, 'conferir').texto, /desatualizado/);
});

test('instalar liga a atualização a cada commit', (t) => {
  const p = projeto(t, BASE);
  assert.ok(rodar(p, 'instalar').ok);
  escrever(p, { 'novo/c.js': "import '../src/a.js';" });
  git(p, 'commit', '-q', '-m', 'x');
  assert.match(git(p, 'show', '--stat', '--format=', 'HEAD'), /atlas\.html/);
  assert.equal(dados(p).files.length, 3, 'o próprio gerador fica fora do desenho');
  assert.ok(rodar(p, 'conferir').ok);
});

test('a conferência passa em cópia do projeto com outro nome de pasta', (t) => {
  const p = projeto(t, BASE);
  rodar(p, 'instalar');
  git(p, 'add', '-A');
  assert.match(git(p, 'ls-files', '-s', '.githooks/pre-commit'), /^100755/, 'o gancho precisa ser executável em Linux e macOS');
  git(p, 'commit', '-q', '-m', 'x');
  const copia = join(projeto(t, {}), 'outro-nome');
  git(p, 'clone', '-q', p, copia);
  const r = rodar(copia, 'conferir');
  assert.ok(r.ok, r.texto);
});

test('iniciar grava um título e não mexe em configuração pronta', (t) => {
  const p = projeto(t, BASE);
  assert.ok(rodar(p, 'iniciar').ok);
  assert.match(JSON.parse(ler(p, 'atlas.config.json')).titulo, /^Atlas de atlas-/);
  assert.match(rodar(p, 'iniciar').texto, /já existe/);
});

test('instalar respeita ganchos que já existem', (t) => {
  const p = projeto(t, { ...BASE, '.husky/pre-commit': 'npm test' });
  git(p, 'config', 'core.hooksPath', '.husky');
  assert.match(rodar(p, 'instalar').texto, /já tem ganchos/);
  assert.equal(git(p, 'config', 'core.hooksPath').trim(), '.husky');
  assert.ok(!existsSync(join(p, '.githooks')));
});

test('caminho: passo válido entra; arquivo que sumiu é erro claro', (t) => {
  const passo = { responsavel: 'app', titulo: 'Entrada', texto: 'Recebe.', arquivo: 'src/a.js' };
  const config = { responsaveis: { app: 'Aplicação' }, caminho: [passo] };
  const p = projeto(t, { ...BASE, 'atlas.config.json': JSON.stringify(config) });
  assert.ok(rodar(p, 'gerar').ok);
  assert.equal(dados(p).passos[0].i, 0);
  escrever(p, { 'atlas.config.json': JSON.stringify({ ...config, caminho: [{ ...passo, arquivo: 'src/z.js' }] }) });
  assert.match(rodar(p, 'gerar').texto, /src\/z\.js, que não está no desenho/);
});

test('dois idiomas: a página leva os dois e o texto da pessoa pode ter os dois', (t) => {
  const nome = { 'pt-BR': 'Loja', en: 'Store' };
  const p = projeto(t, { ...BASE, 'x.js': '', 'atlas.config.json': JSON.stringify({ titulo: nome, idioma: 'en', modulos: [{ nome, caminhos: ['src'] }] }) });
  assert.ok(rodar(p, 'gerar').ok);
  assert.match(ler(p), /<html lang="en">[^]*<title>Store<\/title>/);
  const d = dados(p);
  assert.deepEqual(Object.keys(d.textos), ['pt-BR', 'en']);
  assert.deepEqual(Object.keys(d.textos.en), Object.keys(d.textos['pt-BR']), 'nenhum texto falta em um dos idiomas');
  assert.deepEqual(d.mods.map((m) => m.n), [nome, { 'pt-BR': 'Raiz do projeto', en: 'Project root' }]);
  assert.deepEqual(d.mods.map((m) => d.grupos[m.g].nome), d.mods.map((m) => m.n));
  escrever(p, { 'atlas.config.json': JSON.stringify({ titulo: { fr: 'Boutique' } }) });
  assert.match(rodar(p, 'gerar').texto, /por idioma/);
});

test('texto do projeto não vira código na página', (t) => {
  const mau = '</script><script>alert(1)</script>';
  const p = projeto(t, { ...BASE, 'atlas.config.json': JSON.stringify({ titulo: mau }) });
  assert.ok(rodar(p, 'gerar').ok);
  assert.ok(!ler(p).includes(mau));
  assert.equal(dados(p).titulo, mau);
});

test('configuração errada é recusada', (t) => {
  const p = projeto(t, BASE);
  for (const [config, erro] of [[{ saida: '../fora.html' }, /dentro do projeto/], [{ cor: 1 }, /não conheço o campo/], [{ grupos: { a: { nome: 'A', cor: 'red' } } }, /a cor deve ser/]]) {
    escrever(p, { 'atlas.config.json': JSON.stringify(config) });
    assert.match(rodar(p, 'gerar').texto, erro);
  }
});

test('módulos da configuração: vale o caminho mais específico', (t) => {
  const p = projeto(t, { ...BASE, 'src/x/c.js': '', 'atlas.config.json': JSON.stringify({ modulos: [{ nome: 'Tudo', caminhos: ['src'] }, { nome: 'X', caminhos: ['src/x'] }] }) });
  rodar(p, 'gerar');
  assert.deepEqual(dados(p).mods.map((m) => m.n), ['Tudo', 'X']);
  assert.equal(dados(p).files.filter((f) => f[1] === 1).length, 1);
});

test('nenhum arquivo do projeto passa de 300 linhas', () => {
  const raiz = join(import.meta.dirname, '..');
  const grandes = git(raiz, 'ls-files', '-co', '--exclude-standard').trim().split('\n')
    .filter((f) => /\.(mjs|js|css|html|md)$/.test(f) && !f.startsWith('exemplos/')).filter((f) => ler(raiz, f).split('\n').length > 300);
  assert.deepEqual(grandes, []);
});

test('a conferência instalada prende as ações a um commit exato e só pede leitura', (t) => {
  const pasta = projeto(t, { 'src/a.js': '' });
  assert.ok(rodar(pasta, 'instalar').ok);
  const texto = readFileSync(join(pasta, '.github/workflows/atlas.yml'), 'utf8');
  const usos = texto.match(/uses: .*/g);
  assert.ok(usos.length && usos.every((u) => /@[0-9a-f]{40} # v/.test(u)), usos.join());
  assert.match(texto, /^permissions: \{\}$/m);
  assert.deepEqual(texto.match(/^ +\w+: (read|write)$/gm), ['      contents: read']);
});

test('juntar dois ramos que mudaram o atlas não dá conflito e o deixa em dia', (t) => {
  const pasta = projeto(t, BASE);
  git(pasta, 'config', 'user.name', 'Teste');
  git(pasta, 'config', 'user.email', 'teste@example.invalid');
  assert.ok(rodar(pasta, 'instalar').ok);
  git(pasta, 'add', '-A');
  git(pasta, 'commit', '-q', '-m', 'base');
  git(pasta, 'checkout', '-q', '-b', 'outro');
  escrever(pasta, { 'src/c.js': "import './a.js';" });
  git(pasta, 'commit', '-q', '-m', 'c');
  git(pasta, 'checkout', '-q', 'main');
  escrever(pasta, { 'src/d.js': "import './b.js';" });
  git(pasta, 'commit', '-q', '-m', 'd');
  git(pasta, 'merge', '-q', '--no-edit', 'outro');
  const r = rodar(pasta, 'conferir');
  assert.ok(r.ok, r.texto);
  assert.match(r.texto, /4 arquivos/);
  assert.equal(git(pasta, 'status', '--porcelain'), '');
  assert.equal(git(pasta, 'log', '-1', '--format=%P').trim().split(' ').length, 2);
  assert.match(git(pasta, 'log', '-1', '--format=%s'), /^Merge branch 'outro'/);
  assert.equal(git(pasta, 'rev-list', '--count', 'HEAD').trim(), '4');
});
