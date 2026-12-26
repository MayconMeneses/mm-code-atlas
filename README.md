<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="marca/logo-fundo-escuro.svg">
    <img src="marca/logo-fundo-claro.svg" alt="MM Code Atlas" width="520">
  </picture>
</h1>

**O mapa vivo do seu código.** Um desenho interativo da arquitetura, em círculo e em esfera 3D, feito a partir dos arquivos reais do projeto e refeito a cada commit.

**Idioma:** o atlas abre em português. Para ver em inglês, clique no botão **English**, ao lado da lista de módulos; para voltar, clique em **Português**.

**Language:** the atlas opens in Portuguese. To read it in English, click the **English** button next to the module list; click **Português** to switch back. [English introduction](#english).

Desenvolvido por **MM System Creator** · [mmsystem.tech](https://mmsystem.tech) · [Instagram](https://www.instagram.com/mm_system_creator/)

![Atlas em círculo, com o caminho de um pedido em sete passos](exemplos/circulo.png)

![O mesmo atlas em esfera 3D](exemplos/esfera.png)

As imagens são de um projeto fictício. Para mexer nele, baixe [exemplos/demo.html](exemplos/demo.html) e abra no navegador.

## O que ele mostra

- Cada traço é um arquivo; quanto mais alto, mais linhas.
- Cada curva é uma ligação real entre dois arquivos.
- Os passos numerados mostram o caminho de uma requisição e quem responde por cada parte.
- Ao escolher um módulo, você vê o que ele usa e quem o usa.

O resultado é um único arquivo HTML, que abre sem internet, funciona no computador e no celular e troca entre português e inglês em um botão.

## Instalar

Você precisa do Node.js 18 ou mais novo e de um projeto com Git.

**Como skill:**

```bash
npx skills add MayconMeneses/mm-code-atlas
```

Depois, peça: "faça o atlas deste projeto".

**Direto no terminal:**

```bash
git clone https://github.com/MayconMeneses/mm-code-atlas.git
cd pasta-do-seu-projeto
node ../mm-code-atlas/skills/mm-code-atlas/scripts/atlas.mjs gerar
```

O atlas sai em `docs/arquitetura/atlas.html`.

## Comandos

| Comando | O que faz |
|---|---|
| `gerar` | Cria ou refaz o atlas |
| `conferir` | Acusa erro se o atlas não corresponder ao código |
| `iniciar` | Cria o `atlas.config.json`, com título, módulos, cores e caminho |
| `instalar` | Liga a atualização a cada commit e a conferência no GitHub |

Os campos da configuração estão em [configuracao.md](skills/mm-code-atlas/referencias/configuracao.md).

## Linguagens

| Linguagem | Arquivos e módulos | Ligações |
|---|---|---|
| PHP, JavaScript, TypeScript, Vue, Svelte, Astro | sim | sim |
| Python, Java, Kotlin, C#, Go | sim | sim |
| C, C++, Objective-C, Rust, Ruby (e Rails), Swift, Dart (e Flutter), GDScript (Godot) | sim | sim |
| Scala, Elixir, Lua, R, SQL, Shell, Terraform e outras | sim | ainda não |

Ligações criadas só durante a execução, como injeção por nome, não aparecem.

## Privacidade

O gerador roda no seu computador, não usa a internet e não instala pacotes. O HTML não leva o conteúdo do código, mas mostra nomes de arquivos e a organização do projeto. Pense nisso antes de publicar o atlas de um projeto privado.

## Licença e créditos

[Apache 2.0](LICENSE). Pode usar, mudar e distribuir, inclusive em trabalho comercial, mantendo a licença e o arquivo [NOTICE](NOTICE), com o crédito ao MM System Creator.

Inspiração visual: [Archify](https://github.com/tt-a1i/archify). O código daqui é próprio.

---

## English

**A living map of your code.** MM Code Atlas draws your architecture as an interactive circle or 3D sphere, straight from the real source files, and redraws it on every commit. Links for PHP, JavaScript, TypeScript, Python, Java, Kotlin, C#, Go, C, C++, Objective-C, Rust, Ruby, Swift, Dart and GDScript; other languages appear as files. One offline HTML file, no dependencies.

```bash
npx skills add MayconMeneses/mm-code-atlas
```

The page has an **English** / **Português** button next to the module list, and it switches right away; set `"idioma": "en"` in `atlas.config.json` to open in English. Made by [MM System Creator](https://mmsystem.tech), Apache 2.0.
