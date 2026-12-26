# atlas.config.json

Fica na raiz do projeto. Todos os campos são opcionais.

| Campo | Para que serve | Padrão |
|---|---|---|
| `titulo` | Título da página | `Atlas do projeto` |
| `saida` | Onde salvar o HTML, dentro do projeto | `docs/arquitetura/atlas.html` |
| `idioma` | Idioma ao abrir: `pt-BR` ou `en`. O botão **English** / **Português**, ao lado da lista de módulos, troca na hora | `pt-BR` |
| `pastas` | Só estas pastas entram | todas |
| `ignorar` | Pastas ou arquivos que ficam de fora | nenhum |
| `grupos` | Cores e nomes da legenda | pela pasta principal |
| `modulos` | Nome, grupo e caminhos de cada módulo; vale o caminho mais específico | pelas pastas |
| `responsaveis` | Quem responde por cada passo, com nome e cor | nenhum |
| `caminho` | Passos numerados da requisição, na ordem | nenhum |
| `assinatura` | Crédito no rodapé | `true` |

Sem `caminho`, o atlas passeia pelos módulos. Arquivo fora de `modulos` é agrupado pela pasta. Pastas como `node_modules`, `vendor`, `dist` e `build` nunca entram.

## Dois idiomas

Os textos fixos da tela já vêm em português e inglês. Os seus (`titulo`, `nome` e `texto`) aceitam uma frase só ou uma por idioma:

```json
{ "titulo": { "pt-BR": "Atlas da Loja", "en": "Store atlas" } }
```

## Exemplo

```json
{
  "titulo": "Atlas da Loja Exemplo",
  "ignorar": ["testes"],
  "grupos": {
    "entrada": { "nome": "Entrada", "cor": "#78b8f0" },
    "regra": { "nome": "Regras de negócio", "cor": "#a48ee8" },
    "dados": { "nome": "Banco de dados", "cor": "#f2ab4b" }
  },
  "modulos": [
    { "nome": "Rotas", "grupo": "entrada", "caminhos": ["src/rotas"] },
    { "nome": "Pedidos", "grupo": "regra", "caminhos": ["src/pedidos"] },
    { "nome": "Banco", "grupo": "dados", "caminhos": ["src/banco"] }
  ],
  "responsaveis": {
    "app": { "nome": "Responsabilidade da aplicação", "cor": "#6fe3b4" },
    "banco": { "nome": "Responsabilidade do banco", "cor": "#f2ab4b" }
  },
  "caminho": [
    { "responsavel": "app", "titulo": "Rota", "texto": "Recebe o pedido.", "arquivo": "src/rotas/pedidos.ts" },
    { "responsavel": "banco", "titulo": "Tabela", "texto": "Grava o pedido.", "arquivo": "src/banco/pedidos.sql" }
  ]
}
```

## Como cada linguagem é lida

- **PHP:** `use`, nome completo e classe do mesmo namespace.
- **JavaScript e TypeScript** (e `.vue`, `.svelte`, `.astro`): `import`, `export from`, `import()`, `require()` e apelidos de `tsconfig.json` (`extends` não é seguido).
- **Python:** `import` e `from`, absolutos e relativos.
- **Java e Kotlin:** `import` e tipo do mesmo pacote.
- **C#:** `using`, `global using` e namespaces acima.
- **Go:** pacotes internos do `go.mod` e nomes do mesmo pacote.
- **C, C++ e Objective-C:** `#include` e `#import` de arquivos do projeto. As pastas de inclusão ficam no sistema de compilação; vale o arquivo de caminho igual mais próximo.
- **Rust:** `mod`, `use` e caminhos `crate::`, `super::` e `self::`, também entre pacotes do repositório (`Cargo.toml`).
- **Ruby:** `require`, `require_relative`, `autoload` e, na pasta `app/` do Rails, o nome da classe.
- **Swift:** tipo do mesmo módulo ou de módulo importado. Nome declarado em mais de um arquivo visível não gera ligação.
- **Dart:** `import`, `export` e `part`, também por `package:` de pacotes do repositório (`pubspec.yaml`).
- **GDScript (Godot):** caminhos `res://` em scripts e cenas, `class_name` e autoload do `project.godot`.
- **Scala, Elixir, Lua, R, SQL, Shell, Terraform e outras:** aparecem como arquivos, sem ligações.

A leitura é do texto do código. Ligações montadas só durante a execução, como injeção por nome ou `import` com variável, não aparecem.
