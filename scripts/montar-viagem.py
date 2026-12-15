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
        voos.append(f'<circle class="mapa-br__voo" r="5"><animateMotion dur="{2.4 + (i % 3) * 0.3:.1f}s" begin="{1.0 + i * 0.1:.2f}s" repeatCount="1" fill="freeze" path="{r["d"]}"/></circle>')
dx, dy = m["destino"]

DOCS = [
    # (id, título, texto, arquivo em site/, formato)
    ("doc-pdf", "Orientações de viagem em PDF", "Estas orientações em A4, para imprimir ou guardar.", "downloads/Orientacoes-de-viagem-PACI27.pdf", "PDF, A4", ("Opcional", "para todos os alunos e responsáveis.")),
    ("doc-autorizacao-14", "Autorização de viagem (14 e 15 anos)", "Modelo para viagem nacional desacompanhada. Precisa de firma reconhecida em cartório; as companhias aéreas não aceitam a assinatura pelo aplicativo do GOV.", "docs/Autorizacao-de-viagem-14-e-15-anos.pdf", "PDF, A4", ("Obrigatório", "para alunos de 14 e 15 anos.")),
    ("doc-autorizacao-16", "Autorização dos responsáveis (16 e 17 anos)", "Autoriza a participação na Escola, a recepção, a hospedagem e o atendimento em emergências. Não precisa de cartório e pode ser enviada digitalmente.", "docs/Autorizacao-dos-responsaveis-16-e-17-anos.pdf", "PDF, A4", ("Obrigatório", "para alunos de 16 e 17 anos.")),
    ("doc-cartao", "Cartão de contatos", "Levar o endereço e os telefones no papel é obrigatório; o cartão é um modelo pronto, com o endereço da Escola e espaço para os telefones dos responsáveis. Imprima, recorte e leve na mochila.", "docs/Cartao-de-contatos-PACI27.pdf", "PDF, A4", ("Opcional", "para todos os alunos.")),
    ("doc-etiqueta", "Etiqueta adesiva de bagagem", "Para identificar a mala com nome completo e telefone. Imprima, preencha, recorte, cole na mala e cubra com fita transparente.", "docs/Etiqueta-de-bagagem-PACI27.pdf", "PDF, A4", ("Opcional", "para todos os alunos.")),
]
itens = []
for id_, titulo, texto, arq, fmt, (nivel, quem) in DOCS:
    caminho = os.path.join(SITE, arq)
    if os.path.isfile(caminho):
        kb = max(1, round(os.path.getsize(caminho) / 1024))
        tam = f"{kb} KB" if kb < 1024 else f"{kb/1024:.1f} MB".replace(".", ",")
        acao = f'<a class="botao botao--preto" href="{arq}" download>Baixar<span class="sr"> {html.escape(titulo)} ({fmt}, {tam})</span></a><span class="doc__meta" aria-hidden="true">{fmt}, {tam}</span>'
    else:
        acao = '<span class="doc__breve">Em breve</span>'
    itens.append(f'''        <li class="doc" id="{id_}">
          <span class="doc__icone" aria-hidden="true">PDF</span>
          <h3 class="doc__titulo">{html.escape(titulo)}</h3>
          <p class="doc__texto"><span class="doc__nivel doc__nivel--{'obrig' if nivel == 'Obrigatório' else 'opc'}">{nivel}</span> <span class="doc__quem">{html.escape(quem[0].upper() + quem[1:])}</span><br>{html.escape(texto)}</p>
          <div class="doc__acao">{acao}</div>
        </li>''')

saida = (tpl.replace("{{PAIS}}", m["d"]).replace("{{ROTAS}}", "".join(rotas)).replace("{{VOOS}}", "".join(voos))
         .replace("{{DX}}", str(dx)).replace("{{DY}}", str(dy))
         .replace("{{PX}}", f"{dx/10:.2f}").replace("{{PY}}", f"{dy/10:.2f}")
         .replace("{{DOCS}}", "\n".join(itens)))
assert "{{" not in saida
open(os.path.join(SITE, "viagem.html"), "w", encoding="utf-8").write(saida)
print("viagem.html:", len(saida), "bytes;", sum(os.path.isfile(os.path.join(SITE, d[3])) for d in DOCS), "de", len(DOCS), "documentos disponíveis")
