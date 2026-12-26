import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ligacoes } from '../skills/mm-code-atlas/scripts/linguagens/index.mjs';

export const ATLAS = fileURLToPath(new URL('../skills/mm-code-atlas/scripts/atlas.mjs', import.meta.url));

export function git(pasta, ...args) {
  return execFileSync('git', ['-c', 'user.name=Teste', '-c', 'user.email=teste@example.invalid', '-c', 'core.autocrlf=false', ...args], { cwd: pasta, encoding: 'utf8', stdio: 'pipe' });
}

export function escrever(pasta, arquivos) {
  for (const [nome, texto] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(pasta, nome)), { recursive: true });
    writeFileSync(join(pasta, nome), texto);
  }
  git(pasta, 'add', '-A');
}

/** Projeto Git descartável; some no fim do teste. */
export function projeto(t, arquivos) {
  const pasta = mkdtempSync(join(tmpdir(), 'atlas-'));
  t.after(() => rmSync(pasta, { recursive: true, force: true, maxRetries: 3 }));
  git(pasta, 'init', '-q', '-b', 'main');
  escrever(pasta, arquivos);
  return pasta;
}

export function rodar(pasta, ...args) {
  try {
    return { ok: true, texto: execFileSync(process.execPath, [ATLAS, ...args], { cwd: pasta, encoding: 'utf8', stdio: 'pipe' }) };
  } catch (e) {
    return { ok: false, texto: e.stderr };
  }
}

/** Ligações achadas num projeto descrito só em memória. */
export function pares(arquivos, extras = {}) {
  const lista = Object.entries(arquivos).map(([f, texto], i) => ({ f, texto, i }));
  const outros = Object.entries(extras).map(([f, texto]) => ({ f, texto }));
  return ligacoes(lista, outros).map(([a, b]) => `${lista[a].f} > ${lista[b].f}`).sort();
}
