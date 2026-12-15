"""Monta site/viagem.html a partir de scripts/viagem.tpl.html.
- Desenha o mapa (contorno do Brasil e rotas, de scripts/mapa-brasil.json; dados Natural Earth, domínio público)
- Monta a lista "Documentos para baixar": o que existe em site/ vira botão; o que ainda não existe aparece como "Em breve".
Uso: python3 scripts/montar-viagem.py
"""
import json, os, html
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(RAIZ, "site")
m = json.load(open(os.path.join(RAIZ, "scripts", "mapa-brasil.json")))
tpl = open(os.path.join(RAIZ, "scripts", "viagem.tpl.html"), encoding="utf-8").read()

rotas, voos = [], []
for i, r in enumerate(m["rotas"]):
    rotas.append(f'<path class="mapa-br__rota" pathLength="1" d="{r["d"]}"/><circle class="mapa-br__origem" cx="{r["o"][0]}" cy="{r["o"][1]}" r="5"/>')
    if i % 2 == 0:  # metade das rotas com um "voo" andando
        voos.append(f'<circle class="mapa-br__voo" r="5"><animateMotion dur="{4.2 + (i % 3) * 0.7:.1f}s" begin="{1.8 + i * 0.35:.2f}s" repeatCount="indefinite" path="{r["d"]}"/></circle>')
dx, dy = m["destino"]

DOCS = [
    # (id, título, texto, arquivo em site/, formato)
    ("doc-pdf", "Orientações de viagem em PDF", "Estas orientações em A4, para imprimir ou guardar.", "downloads/Orientacoes-de-viagem-PACI27.pdf", "PDF, A4", ("Opcional", "para todos os alunos e responsáveis.")),
    ("doc-autorizacao-viagem", "Autorização de viagem (menores de 16 anos)", "Para quem tem menos de 16 anos e viaja sem os pais ou responsáveis. Precisa de firma reconhecida em cartório; as companhias aéreas não aceitam a assinatura pelo aplicativo do GOV.", "docs/Autorizacao-de-viagem-menores-de-16.pdf", "PDF, A4", ("Obrigatório", "para alunos menores de 16 anos.")),
    ("doc-autorizacao-participacao", "Autorização de participação (menores de 18 anos)", "Assinada pelos responsáveis: autoriza a participação na Escola, a recepção, a hospedagem e o atendimento em emergências. Não precisa de cartório e pode ser enviada digitalmente.", "docs/Autorizacao-de-participacao-menores-de-18.pdf", "PDF, A4", ("Obrigatório", "para alunos menores de 18 anos.")),
    ("doc-termo", "Termo de ciência e responsabilidades", "Sobre o uso de imagem e os custos extras durante a Escola. É preenchido online, num formulário.", "TERMO", "Formulário online", ("Obrigatório", "para todos os alunos.")),
    ("doc-cartao", "Cartão de contatos", "Levar o endereço e os telefones no papel é obrigatório; o cartão é um modelo pronto, com o endereço da Escola e espaço para os telefones dos responsáveis. Imprima, recorte e leve na mochila.", "docs/Cartao-de-contatos-PACI27.pdf", "PDF, A4", ("Opcional", "para todos os alunos.")),
    ("doc-etiqueta", "Etiqueta adesiva de bagagem", "Para identificar a mala com nome completo e telefone. Imprima, preencha, recorte, cole na mala e cubra com fita transparente.", "docs/Etiqueta-de-bagagem-PACI27.pdf", "PDF, A4", ("Opcional", "para todos os alunos.")),
]
# Termo de ciência e responsabilidades: formulário online. Enquanto TERMO_LIBERADO for False,
# os dois sites mostram "em breve"; quando o formulário estiver pronto, troque para True e rode
# de novo este script (ele atualiza a viagem e o manual).
TERMO_URL = "https://form.jotform.com/missaoamme/termo-paci27"
TERMO_LIBERADO = False

itens = []
for id_, titulo, texto, arq, fmt, (nivel, quem) in DOCS:
    caminho = os.path.join(SITE, arq)
    if arq == "TERMO":
        acao = (f'<a class="botao botao--preto" href="{TERMO_URL}" target="_blank" rel="noopener">Preencher<span class="sr"> o {html.escape(titulo)}</span></a><span class="doc__meta" aria-hidden="true">{fmt}</span>'
                if TERMO_LIBERADO else '<span class="doc__breve">Em breve</span>')
    elif os.path.isfile(caminho):
        kb = max(1, round(os.path.getsize(caminho) / 1024))
        tam = f"{kb} KB" if kb < 1024 else f"{kb/1024:.1f} MB".replace(".", ",")
        acao = f'<a class="botao botao--preto" href="{arq}" download>Baixar<span class="sr"> {html.escape(titulo)} ({fmt}, {tam})</span></a><span class="doc__meta" aria-hidden="true">{fmt}, {tam}</span>'
    else:
        acao = '<span class="doc__breve">Em breve</span>'
    itens.append(f'''        <li class="doc" id="{id_}">
          <span class="doc__icone" aria-hidden="true">{"PDF" if arq != "TERMO" else "WEB"}</span>
          <h3 class="doc__titulo">{html.escape(titulo)}</h3>
          <p class="doc__texto"><span class="doc__nivel doc__nivel--{'obrig' if nivel == 'Obrigatório' else 'opc'}">{nivel}</span> <span class="doc__quem">{html.escape(quem[0].upper() + quem[1:])}</span><br>{html.escape(texto)}</p>
          <div class="doc__acao">{acao}</div>
        </li>''')

# ---- Checklist de documentos para participar (manual e viagem, o mesmo texto) ----
REQ = [
    ("foto", "Documento oficial com foto", "Todos os alunos",
     "RG ou outro documento oficial com foto, em mãos no dia da viagem. É pedido no embarque e, principalmente, para usar o traslado até a Escola.", None),
    ("viagem", "Autorização de viagem", "Menores de 16 anos",
     "Para quem tem menos de 16 anos e viaja sem os pais ou responsáveis. Precisa de firma reconhecida em cartório: as companhias aéreas não aceitam a assinatura pelo aplicativo do GOV.", ("doc-autorizacao-viagem", "Modelo da autorização de viagem")),
    ("participacao", "Autorização de participação", "Menores de 18 anos",
     "Assinada pelos responsáveis. Autoriza a participação na Escola, a recepção, a hospedagem e o atendimento em emergências. Não precisa de cartório e pode ser enviada digitalmente.", ("doc-autorizacao-participacao", "Modelo da autorização de participação")),
    ("termo", "Termo de ciência e responsabilidades", "Todos os alunos",
     "Sobre o uso de imagem e os custos extras durante a Escola. É preenchido online, num formulário.", "TERMO"),
]
def bloco_req(base):
    """base: '' na viagem (âncoras da própria página) ou 'viagem' no manual."""
    lis = []
    for chave, titulo, quem, texto, acao in REQ:
        if acao == "TERMO":
            a = (f'<a class="link-texto" href="{TERMO_URL}" target="_blank" rel="noopener">Preencher o formulário</a>'
                 if TERMO_LIBERADO else '<span class="req__breve">Formulário em breve</span>')
        elif acao:
            ancora, rotulo = acao
            arq = next(d[3] for d in DOCS if d[0] == ancora)
            a = (f'<a class="link-texto" href="{base}#{ancora}">{rotulo}</a>' if os.path.isfile(os.path.join(SITE, arq))
                 else f'<span class="req__breve">Modelo em breve</span>')
        else:
            a = ""
        lis.append(f'''      <li class="req__item">
        <input class="req__marca" type="checkbox" id="req-{chave}" data-req="{chave}">
        <div class="req__corpo">
          <label class="req__titulo" for="req-{chave}">{html.escape(titulo)}</label>
          <p class="req__quem"><span class="req__pilula">Obrigatório</span> {html.escape(quem)}</p>
          <p class="req__texto">{html.escape(texto)}</p>{f'<p class="req__acao">{a}</p>' if a else ''}
        </div>
      </li>''')
    return ('<div class="req">\n    <p class="req__conta" id="req-conta" aria-live="polite"></p>\n    <ol class="req__lista">\n'
            + "\n".join(lis) + "\n    </ol>\n  </div>")

# No manual, entre as marcas <!-- REQ --> e <!-- /REQ -->
idx_arq = os.path.join(SITE, "index.html")
idx = open(idx_arq, encoding="utf-8").read()
i0, i1 = idx.index("<!-- REQ -->"), idx.index("<!-- /REQ -->")
idx = idx[:i0] + "<!-- REQ -->\n  " + bloco_req("viagem") + "\n  " + idx[i1:]
open(idx_arq, "w", encoding="utf-8").write(idx)

saida = (tpl.replace("{{PAIS}}", m["d"]).replace("{{ROTAS}}", "".join(rotas)).replace("{{VOOS}}", "".join(voos))
         .replace("{{DX}}", str(dx)).replace("{{DY}}", str(dy))
         .replace("{{PX}}", f"{dx/10:.2f}").replace("{{PY}}", f"{dy/10:.2f}")
         .replace("{{DOCS}}", "\n".join(itens)).replace("{{REQ}}", bloco_req("")))
assert "{{" not in saida
open(os.path.join(SITE, "viagem.html"), "w", encoding="utf-8").write(saida)
print("viagem.html:", len(saida), "bytes;", sum(os.path.isfile(os.path.join(SITE, d[3])) for d in DOCS), "de", len(DOCS), "documentos disponíveis; termo", "liberado" if TERMO_LIBERADO else "em breve")
