"""Gera os PDFs (A4) que o site oferece para baixar:
  site/downloads/Manual-do-aluno-PACI27.pdf          (do index.html)
  site/downloads/Orientacoes-de-viagem-PACI27.pdf    (do viagem.html)
  site/docs/Cartao-de-contatos-PACI27.pdf            (scripts/cartao.html)
  site/docs/Etiqueta-de-bagagem-PACI27.pdf           (scripts/etiqueta.html)
Rode depois de mudar o texto dos manuais:
  pip install playwright && playwright install chromium
  python3 scripts/gerar-pdfs.py && python3 scripts/montar-viagem.py
"""
import asyncio, functools, http.server, os, subprocess, threading
from playwright.async_api import async_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(RAIZ, "site")
CSS_DOC = open(os.path.join(RAIZ, "scripts", "documento.css"), encoding="utf-8").read()

def servidor():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=RAIZ)
    h.log_message = lambda *a: None
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

RODAPE = """<div style="width:100%;font-family:Arial,sans-serif;font-size:7.5pt;color:#323537;padding:0 17mm;display:flex;justify-content:space-between">
<span>{titulo}</span><span><span class="pageNumber"></span>/<span class="totalPages"></span></span></div>"""

async def main():
    s = servidor(); base = f"http://127.0.0.1:{s.server_address[1]}"
    os.makedirs(os.path.join(SITE, "downloads"), exist_ok=True)
    os.makedirs(os.path.join(SITE, "docs"), exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(reduced_motion="reduce", viewport={"width": 1000, "height": 1400})
        for pagina, arquivo, titulo in [
            ("site/index.html", "downloads/Manual-do-aluno-PACI27.pdf", "Manual do aluno do PACI27, Escola Pacificadores"),
            ("site/viagem.html", "downloads/Orientacoes-de-viagem-PACI27.pdf", "Orientações de viagem do PACI27, Escola Pacificadores"),
        ]:
            pg = await ctx.new_page()
            await pg.route("**/use.typekit.net/**", lambda r: r.abort())
            await pg.goto(f"{base}/{pagina}", wait_until="networkidle")
            await pg.evaluate("""() => {
              document.querySelectorAll('img[src*="crer-ser-horizontal-branco"]').forEach(i => i.src = i.src.replace('branco', 'preto'));
              document.querySelectorAll('.idade__caso').forEach(c => c.hidden = false);
              document.querySelectorAll('[data-placa]').forEach(e => { if (e.getAttribute('aria-label')) e.textContent = e.getAttribute('aria-label'); });
            }""")
            await pg.add_style_tag(content=CSS_DOC)
            # cada manual ganha uma capa própria (scripts/capa-*.html): a abertura do site fica de fora
            await pg.add_style_tag(content=(".topo, .hero { display: none !important; }" if pagina.endswith("index.html") else ".topo, .rota { display: none !important; }"))
            await pg.emulate_media(media="print")
            await pg.wait_for_timeout(400)
            await pg.pdf(path=os.path.join(SITE, arquivo), format="A4", print_background=True, prefer_css_page_size=True,
                         display_header_footer=True, header_template="<span></span>", footer_template=RODAPE.format(titulo=titulo),
                         margin={"top": "18mm", "bottom": "20mm", "left": "17mm", "right": "17mm"})
            if True:
                cp = await ctx.new_page()
                await cp.goto(f"{base}/scripts/" + ("capa-manual.html" if pagina.endswith("index.html") else "capa-viagem.html"), wait_until="networkidle")
                capa = os.path.join(SITE, "downloads", "_capa.pdf")
                await cp.pdf(path=capa, format="A4", print_background=True, prefer_css_page_size=True, margin={"top": "0", "bottom": "0", "left": "0", "right": "0"})
                await cp.close()
                corpo = os.path.join(SITE, arquivo)
                subprocess.run(["qpdf", "--empty", "--pages", capa, corpo, "--", corpo + ".tmp"], check=True)
                os.replace(corpo + ".tmp", corpo); os.remove(capa)
            print("ok", arquivo)
            await pg.close()
        for modelo, arquivo in [("cartao.html", "docs/Cartao-de-contatos-PACI27.pdf"), ("etiqueta.html", "docs/Etiqueta-de-bagagem-PACI27.pdf")]:
            pg = await ctx.new_page()
            await pg.goto(f"{base}/scripts/{modelo}", wait_until="networkidle")
            await pg.pdf(path=os.path.join(SITE, arquivo), format="A4", print_background=True, prefer_css_page_size=True, margin={"top": "0", "bottom": "0", "left": "0", "right": "0"})
            print("ok", arquivo)
            await pg.close()
        await b.close()
    s.shutdown()

asyncio.run(main())
