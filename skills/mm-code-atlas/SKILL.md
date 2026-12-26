---
name: mm-code-atlas
description: "Gera um atlas interativo da arquitetura do projeto (círculo e esfera 3D, em um único HTML) a partir do código real, com o caminho animado de uma requisição e atualização a cada commit. Use para: mapa ou desenho da arquitetura, atlas de dependências, ver módulos e ligações, explicar o sistema a alguém novo. Interactive architecture atlas, dependency map or codebase visualization from real source code. Liga PHP, JavaScript, TypeScript, Python, Java, Kotlin, C# e Go."
license: Apache-2.0
metadata:
  version: "1.1.1"
  author: MM System Creator
  homepage: https://github.com/MayconMeneses/mm-code-atlas
---

# MM Code Atlas

Desenho interativo do código: cada traço é um arquivo, cada curva é uma ligação real e os passos numerados mostram o caminho de uma requisição.

Requisitos: Node.js 18 ou mais novo e um projeto Git. Não instala pacotes nem acessa a internet. Nos comandos, troque `ATLAS` pelo caminho de `scripts/atlas.mjs` desta skill e rode na pasta do projeto.

## Passo a passo

1. **Primeiro desenho:** `node ATLAS gerar`. Só entram arquivos que o Git já conhece (`git add`).
2. **Conhecer o projeto:** leia a entrada, as rotas, os middlewares, as regras de negócio e o acesso a dados antes de escrever qualquer texto.
3. **Ajustar:** `node ATLAS iniciar` cria o `atlas.config.json`. Dê nomes claros aos módulos, no idioma do usuário, e monte o caminho. Campos e exemplo em [referencias/configuracao.md](referencias/configuracao.md).
4. **Gerar de novo e olhar:** abra o HTML no navegador e confira o círculo, a esfera, os passos e a largura de celular.
5. **Atualização automática (só se o usuário quiser):** `node ATLAS instalar`. Copia o gerador para `tools/mm-code-atlas`, liga o gancho de commit e cria a conferência do GitHub. Não altera ganchos existentes.

## Regras do caminho

- Só entra passo comprovado: abra o arquivo citado e confirme que ele faz o que o texto diz.
- Siga a ordem real de execução, que pode ser diferente da ordem em que o usuário descreveu.
- De 5 a 12 passos, cada um com uma frase curta. Marque como exemplo o que for só um caso entre vários.
- Em `responsaveis`, separe quem garante cada coisa (servidor, aplicação, banco).
- O que não deu para comprovar fica de fora e é dito ao usuário.

## Cuidados

- O HTML traz nomes de arquivos, quantidade de linhas e ligações. Avise antes de publicar o atlas de um projeto privado.
- Não coloque senha, chave nem dado pessoal nos textos.
- Não faça commit, push nem `instalar` sem o usuário pedir.
- Mantenha a assinatura do rodapé, a menos que o usuário peça para retirar (`"assinatura": false`).

## Ao terminar

Avise que o botão **English** / **Português**, ao lado da lista de módulos, troca o idioma da página.

Diga onde está o arquivo e como abrir, o que foi conferido no código, quais linguagens ficaram sem ligações (o comando avisa) e o que não foi possível confirmar.
