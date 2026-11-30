import { test } from "node:test";
import assert from "node:assert/strict";

import { CondicoesSaude } from "../src/core/CondicoesSaude.mjs";
import { Constantes } from "../src/core/Constantes.mjs";
import { Utils } from "../src/core/Utils.mjs";

test("calcula níveis de lesão, ferimento, fadiga, frustração e FFF", () => {
  const node = { Lesao: 2, Ferimento: 3, Fadiga: 2, Frustracao: 4 };

  assert.equal(CondicoesSaude.getNivelDeLesao(node, 4), 2);
  assert.equal(CondicoesSaude.getNivelDeFerimento(node, 4), 1);
  assert.equal(CondicoesSaude.getNivelDeFadiga(node, 4), 2);
  assert.equal(CondicoesSaude.getNivelDeFrustracao(node, 5), 1);
  assert.equal(CondicoesSaude.getFFF(node, 4, 5), 4);

  assert.equal(CondicoesSaude.getNivelDeLesao(null, 4), 0);
  assert.equal(CondicoesSaude.getNivelDeFerimento(null, 4), 0);
  assert.equal(CondicoesSaude.getNivelDeFadiga(null, 4), 0);
  assert.equal(CondicoesSaude.getNivelDeFrustracao(null, 4), 0);
  assert.equal(CondicoesSaude.getFFF(null, 4, 4), 0);

  const nodeVazio = { Lesao: "", Ferimento: "", Fadiga: "", Frustracao: "" };
  assert.equal(CondicoesSaude.getNivelDeLesao(nodeVazio, 4), 0);
  assert.equal(CondicoesSaude.getNivelDeFerimento(nodeVazio, 4), 0);
  assert.equal(CondicoesSaude.getNivelDeFadiga(nodeVazio, 4), 0);
  assert.equal(CondicoesSaude.getNivelDeFrustracao(nodeVazio, 4), 0);
});

test("isDebilitado considera lesão, FFF e o limite de Casca Grossa", () => {
  assert.equal(
    CondicoesSaude.isDebilitado(
      { Lesao: 4, Ferimento: 2, Fadiga: 3, Frustracao: 5 },
      4,
      5,
      0,
    ),
    false,
  );
  assert.equal(
    CondicoesSaude.isDebilitado(
      { Lesao: 4, Ferimento: 2, Fadiga: 2, Frustracao: 5 },
      4,
      5,
      0,
    ),
    true,
  );
  assert.equal(
    CondicoesSaude.isDebilitado(
      { Lesao: 4, Ferimento: 2, Fadiga: 2, Frustracao: 5, cascaGrossa: true },
      4,
      5,
      2,
    ),
    false,
  );
  assert.equal(
    CondicoesSaude.isDebilitado(
      { Lesao: 3, Ferimento: 4, Fadiga: 4, Frustracao: 5 },
      4,
      5,
      0,
    ),
    true,
  );
  assert.equal(CondicoesSaude.isDebilitado(null, 4, 5, 0), false);
  assert.equal(
    CondicoesSaude.isDebilitado(
      { Lesao: "", Ferimento: "", Fadiga: "", Frustracao: "" },
      4,
      5,
      0,
    ),
    false,
  );
});

test("recupera ferimentos até os graus disponíveis e o limite de Vigor", () => {
  const nodeFerimento = { Ferimento: 1 };
  const mensagem = CondicoesSaude.msgRecuperaFerimento(nodeFerimento, 2, 4);

  assert.equal(nodeFerimento.Ferimento, 3);
  assert.ok(mensagem.includes(Constantes.Msg.FERIMENTO_RECUPERADO));

  const nodeFerimentoNoLimite = { Ferimento: 3 };
  CondicoesSaude.msgRecuperaFerimento(nodeFerimentoNoLimite, 4, 4);
  assert.equal(nodeFerimentoNoLimite.Ferimento, 4);

  assert.ok(mensagem.startsWith(
    Constantes.Rolagem.SEPARADOR_EFEITOS + Utils.cor.branca + Utils.cor.verde,
  ));
  assert.ok(mensagem.endsWith(
    Constantes.Rolagem.SEPARADOR_CHAT
      + Utils.link.sisViagem
      + Constantes.Combate.ROTULO_LINK_FERIMENTO,
  ));
});

test("recupera lesão, registra falha crítica e inclui os links corretos", () => {
  const nodeLesao = { Lesao: 1 };
  const mensagemPC = CondicoesSaude.msgRecuperaLesao(nodeLesao, 3);
  assert.ok(mensagemPC.includes(Constantes.Msg.LESAO_PC_PREFIXO));

  const mensagemMorte = CondicoesSaude.msgRecuperaLesao(nodeLesao, -1);
  assert.equal(nodeLesao.Lesao, 0);
  assert.ok(mensagemMorte.includes(Constantes.Msg.MORTO));

  const nodeSemAlteracao = { Lesao: 2 };
  const mensagemSemGraus = CondicoesSaude.msgRecuperaLesao(nodeSemAlteracao, 0);
  assert.equal(nodeSemAlteracao.Lesao, 2);
  assert.equal(
    mensagemSemGraus,
    Constantes.Rolagem.SEPARADOR_EFEITOS
      + Utils.cor.branca
      + Constantes.Rolagem.SEPARADOR_CHAT
      + Utils.link.sisViagem
      + Constantes.Combate.ROTULO_LINK_LESAO,
  );
  assert.ok(
    CondicoesSaude.msgRecuperaLesao(null, 0).includes(
      Utils.link.sisViagem + Constantes.Combate.ROTULO_LINK_LESAO,
    ),
  );
});

test("usa valores Lua para números ausentes e preserva estados sem recuperação", () => {
  assert.equal(CondicoesSaude.getNivelDeLesao({ Lesao: null }, 4), 0);
  assert.equal(CondicoesSaude.getNivelDeFerimento({ Ferimento: "inválido" }, "4"), 0);
  assert.equal(CondicoesSaude.getNivelDeFrustracao({ Frustracao: "2" }, "5"), 3);

  const nodeFerimento = { Ferimento: 1 };
  CondicoesSaude.msgRecuperaFerimento(nodeFerimento, 0, 4);
  assert.equal(nodeFerimento.Ferimento, 1);
});
