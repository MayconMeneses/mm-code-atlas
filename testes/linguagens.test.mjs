import assert from 'node:assert/strict';
import test from 'node:test';
import { ligacoes } from '../skills/mm-code-atlas/scripts/linguagens/index.mjs';

function pares(arquivos, extras = {}) {
  const lista = Object.entries(arquivos).map(([f, texto], i) => ({ f, texto, i }));
  const outros = Object.entries(extras).map(([f, texto]) => ({ f, texto }));
  return ligacoes(lista, outros).map(([a, b]) => `${lista[a].f} > ${lista[b].f}`).sort();
}

test('PHP: use, grupo, apelido, mesmo namespace; comentário e texto não contam', () => {
  assert.deepEqual(pares({
    'A.php': "<?php\nnamespace App;\nuse App\\M\\{B, C as Cx};\nfinal class A { function x(D $d) { new Cx; } } // E\n$t = 'E';",
    'B.php': '<?php\nnamespace App\\M;\nclass B {}',
    'C.php': '<?php\nnamespace App\\M;\nenum C {}',
    'D.php': '<?php\nnamespace App;\ninterface D {}',
    'E.php': '<?php\nnamespace App;\nclass E { use F; function y() { [...G::x()]; return \\App\\M\\B::class; } }',
    'F.php': '<?php\nnamespace App;\ntrait F {}',
    'G.php': '<?php\nnamespace App;\nclass G {}',
  }), ['A.php > B.php', 'A.php > C.php', 'A.php > D.php', 'E.php > B.php', 'E.php > F.php', 'E.php > G.php']);
});

test('JavaScript e TypeScript: relativo, índice, require, import(), .js que é .ts e apelido', () => {
  assert.deepEqual(pares({
    'src/a.ts': "import { b } from './b.js';\nimport x from '@/lib';\nexport * from '../c';\n// import './d';\nconst d = import('./d');\nimport 'react';",
    'src/b.ts': "const c = require('../c.js');",
    'src/lib/index.ts': '',
    'c.js': '',
    'src/d.vue': "<script>import a from './a'</script>",
  }, { 'tsconfig.json': '{ // comentário\n"compilerOptions": { "paths": { "@/*": ["./src/*"], } } }' }), [
    'src/a.ts > c.js', 'src/a.ts > src/b.ts', 'src/a.ts > src/d.vue', 'src/a.ts > src/lib/index.ts', 'src/b.ts > c.js', 'src/d.vue > src/a.ts',
  ]);
});

test('Python: absoluto, relativo, lista em parênteses e pacote', () => {
  assert.deepEqual(pares({
    'src/loja/__init__.py': 'from .core import vender',
    'src/loja/core.py': 'from ..loja import preco\nimport os',
    'src/loja/preco.py': '"""from loja import core"""\nimport loja.imposto as i',
    'src/loja/imposto.py': '',
    'testes/t.py': 'from loja import (\n  core,  # nota\n  preco,\n)',
  }), [
    'src/loja/__init__.py > src/loja/core.py', 'src/loja/core.py > src/loja/preco.py', 'src/loja/preco.py > src/loja/imposto.py',
    'testes/t.py > src/loja/core.py', 'testes/t.py > src/loja/preco.py',
  ]);
});

test('Java e Kotlin: import, estático, curinga e mesmo pacote', () => {
  assert.deepEqual(pares({
    'A.java': 'package a;\nimport b.B;\nimport static b.C.f;\nimport c.*;\npublic class A { D d; E e; }',
    'B.java': 'package b;\npublic final class B {}',
    'C.java': 'package b;\nclass C {}',
    'D.kt': 'package c\ndata class D(val x: Int)',
    'E.java': 'package a;\npublic record E() {}',
  }), ['A.java > B.java', 'A.java > C.java', 'A.java > D.kt', 'A.java > E.java']);
});

test('C#: using, namespace de cima e tipo fora do alcance', () => {
  assert.deepEqual(pares({
    'A.cs': 'using Loja.Dados;\nnamespace Loja.Telas;\npublic class A { Repo r; Base b; Oculto o; }',
    'B.cs': 'namespace Loja.Dados { public interface Repo {} }',
    'C.cs': 'namespace Loja;\npublic record Base;',
    'D.cs': 'namespace Outra;\npublic class Oculto {}',
  }), ['A.cs > B.cs', 'A.cs > C.cs']);
});

test('Go: pacote interno pelo go.mod, apelido e mesmo pacote', () => {
  assert.deepEqual(pares({
    'main.go': 'package main\nimport (\n\t"fmt"\n\tp "ex.com/loja/preco"\n)\nfunc main() { fmt.Println(p.Total(), ajuda()) }',
    'ajuda.go': 'package main\nfunc ajuda() int { return 1 }',
    'preco/total.go': 'package preco\nfunc Total() int { return base }',
    'preco/base.go': 'package preco\nconst (\n\tbase = 2\n)',
  }, { 'go.mod': 'module ex.com/loja\n' }), ['main.go > ajuda.go', 'main.go > preco/total.go', 'preco/total.go > preco/base.go']);
});
