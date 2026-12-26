import assert from 'node:assert/strict';
import test from 'node:test';
import { abrir } from '../skills/mm-code-atlas/scripts/linguagens/rust.mjs';
import { pares } from './apoio.mjs';

test('C e C++: ao lado, pasta de inclusão, o mais próximo e biblioteca do sistema', () => {
  assert.deepEqual(pares({
    'src/a.cc': '#include "a.h"\n#include "loja/preco.h"\n#include <loja/util.hpp>\n#include <string.h>\n// #include "nada.h"\n/*\n#include "nada.h"\n*/',
    'src/a.h': '# include "../b.c"',
    'include/loja/preco.h': '',
    'include/loja/util.hpp': '',
    'outro/loja/preco.h': '#include "a.h"',
    'outro/a.h': '',
    'src/string.h': '',
    'nada.h': '',
    'b.c': '',
  }), ['outro/loja/preco.h > outro/a.h', 'src/a.cc > include/loja/preco.h', 'src/a.cc > include/loja/util.hpp', 'src/a.cc > src/a.h', 'src/a.h > b.c']);
});

test('Rust: grupos do use', () => {
  assert.deepEqual(abrir('a::{b, c::{d as e, self}, f::*,}'), [['a', 'b'], ['a', 'c', 'd'], ['a', 'c'], ['a', 'f']]);
});

test('Rust: mod, crate, super, módulo interno e pacote vizinho', () => {
  assert.deepEqual(pares({
    'app/src/main.rs': 'mod loja;\nmod util;\nuse nucleo_x::preco::{Total, self};\nfn main() { let c = \'"\'; crate::util::f(); } // mod nada;',
    'app/src/loja/mod.rs': "pub mod venda;\nuse super::util::f;\nstruct A<'a>(&'a str);",
    'app/src/loja/venda.rs': 'use crate::{util, loja::*};\n#[cfg(test)]\nmod testes { use super::*; }',
    'app/src/util.rs': 'const T: &str = r#"mod nada;"#;',
    'app/src/nada.rs': '',
    'nucleo/src/lib.rs': 'pub mod preco;',
    'nucleo/src/preco.rs': 'mod imposto;',
    'nucleo/src/preco/imposto.rs': 'use super::Total;',
  }, { 'app/Cargo.toml': '[package]\nname = "app"\n', 'nucleo/Cargo.toml': '[package]\nname = "nucleo-x"\nversion = "1.0.0"\n' }), [
    'app/src/loja/mod.rs > app/src/loja/venda.rs', 'app/src/loja/mod.rs > app/src/util.rs',
    'app/src/loja/venda.rs > app/src/loja/mod.rs', 'app/src/loja/venda.rs > app/src/util.rs',
    'app/src/main.rs > app/src/loja/mod.rs', 'app/src/main.rs > app/src/util.rs', 'app/src/main.rs > nucleo/src/preco.rs',
    'nucleo/src/lib.rs > nucleo/src/preco.rs', 'nucleo/src/preco.rs > nucleo/src/preco/imposto.rs', 'nucleo/src/preco/imposto.rs > nucleo/src/preco.rs',
  ]);
});

test('Ruby: require, require_relative, autoload e classes da pasta app do Rails', () => {
  assert.deepEqual(pares({
    'lib/loja.rb': "require 'loja/preco'\nrequire 'json'\nautoload :Taxa, 'loja/taxa'\n# require 'loja/nada'\n=begin\nrequire 'loja/nada'\n=end",
    'lib/loja/preco.rb': "require_relative '../ajuda'",
    'lib/loja/taxa.rb': '',
    'lib/loja/nada.rb': '',
    'lib/ajuda.rb': '',
    'app/models/pedido.rb': "class Pedido < ApplicationRecord\n  has_many :itens, class_name: 'Nada'\nend",
    'app/models/application_record.rb': 'class ApplicationRecord; end',
    'app/models/nada.rb': '',
    'app/models/admin/item.rb': 'module Admin\n  class Item; end\nend',
    'app/controllers/admin/pedidos_controller.rb': 'module Admin\n  class PedidosController\n    def x = [Item.all, ::Pedido::LIMITE]\n  end\nend',
  }), [
    'app/controllers/admin/pedidos_controller.rb > app/models/admin/item.rb', 'app/controllers/admin/pedidos_controller.rb > app/models/pedido.rb',
    'app/models/pedido.rb > app/models/application_record.rb', 'lib/loja.rb > lib/loja/preco.rb', 'lib/loja.rb > lib/loja/taxa.rb', 'lib/loja/preco.rb > lib/ajuda.rb',
  ]);
});

test('Swift: tipo do módulo, módulo importado, tipo interno e nome repetido', () => {
  assert.deepEqual(pares({
    'Sources/App/A.swift': 'import Nucleo\nclass A { let b: B; let p: Preco; let o: Oculto; let r: Repetido; let i: Interno } // C\nlet t = "C"',
    'Sources/App/B.swift': 'struct B { struct Interno {} }',
    'Sources/App/C.swift': 'enum C {}',
    'Sources/Nucleo/Preco.swift': 'public struct Preco {}',
    'Sources/Outro/Oculto.swift': 'public struct Oculto {}',
    'Sources/App/R1.swift': 'private struct Repetido {}',
    'Sources/App/R2.swift': 'private struct Repetido {}',
  }), ['Sources/App/A.swift > Sources/App/B.swift', 'Sources/App/A.swift > Sources/Nucleo/Preco.swift']);
});

test('Dart: relativo, package do repositório, condicional, part e part of', () => {
  assert.deepEqual(pares({
    'app/lib/main.dart': "import 'dart:io';\nimport 'package:flutter/material.dart';\nimport 'package:nucleo/preco.dart' show Preco;\nimport 'tela.dart'\n    if (dart.library.io) 'tela_io.dart';\n// import 'nada.dart';\npart 'main.g.dart';",
    'app/lib/tela.dart': "export '../lib/tela_io.dart';",
    'app/lib/tela_io.dart': '',
    'app/lib/nada.dart': '',
    'app/lib/main.g.dart': "part of 'main.dart';",
    'nucleo/lib/preco.dart': '',
  }, { 'app/pubspec.yaml': 'name: app\n', 'nucleo/pubspec.yaml': 'name: nucleo\n' }), [
    'app/lib/main.dart > app/lib/main.g.dart', 'app/lib/main.dart > app/lib/tela.dart', 'app/lib/main.dart > app/lib/tela_io.dart',
    'app/lib/main.dart > nucleo/lib/preco.dart', 'app/lib/tela.dart > app/lib/tela_io.dart',
  ]);
});

test('Godot: res://, caminho relativo, class_name, autoload e cena', () => {
  assert.deepEqual(pares({
    'jogo/heroi.gd': 'class_name Heroi\nextends "base.gd"\nconst B = preload("res://itens/bala.tscn")\n# load("res://nada.gd")\nfunc f(i: Inimigo): Placar.somar(1); print("Nada")',
    'jogo/base.gd': 'extends Node',
    'jogo/inimigo.gd': 'class_name Inimigo',
    'jogo/nada.gd': 'class_name Nada',
    'jogo/placar.gd': '',
    'jogo/itens/bala.tscn': '[gd_scene]\n[ext_resource type="Script" path="res://itens/bala.gd" id="1"]',
    'jogo/itens/bala.gd': '',
  }, { 'jogo/project.godot': '[application]\nconfig/name="x"\n\n[autoload]\n\nPlacar="*res://placar.gd"\n\n[input]\n' }), [
    'jogo/heroi.gd > jogo/base.gd', 'jogo/heroi.gd > jogo/inimigo.gd', 'jogo/heroi.gd > jogo/itens/bala.tscn', 'jogo/heroi.gd > jogo/placar.gd',
    'jogo/itens/bala.tscn > jogo/itens/bala.gd',
  ]);
});
