# manual-site

Site do **Manual do aluno do PACI27** (Crer & Ser): <https://pacificadores.org/paci27-manual/> (de 14 a 15/12/2026 esteve provisoriamente em missaoamme.org/paci27-manual, que agora redireciona para cá)

Mesmo esquema do [lira-site](https://github.com/odavivitoriano/lira-site): cada alteração na pasta `site/` é publicada sozinha na Locaweb pelo GitHub Actions.

## O que tem no site

- Abertura, boas-vindas, onde e quando (com contagem de dias, mapa e copiar endereço)
- A Missão AMME e a Escola Pacificadores
- Os Dez Mandamentos, cada um com **Marcar como lido** (o progresso fica salvo no aparelho de quem lê)
- Palavra final
- Checklist da mala com caixas de marcar, contador, **Imprimir** (só o checklist) e **Desmarcar tudo**
- Barra de capítulo fixa embaixo com progresso e um **Índice** em tela cheia

O texto vem do documento "Manual do Aluno 27" (Google Docs). Para mudar o texto, edite `site/index.html`.
O progresso dos alunos fica só no navegador (localStorage). O único conteúdo de fora é o mapa do Google, na seção "Onde e quando".

## Orientações de viagem

Página própria em `site/viagem.html` (abre em `pacificadores.org/paci27-manual/viagem`), montada a partir de `scripts/viagem.tpl.html`:

```
python3 scripts/montar-viagem.py
```

O script desenha o mapa (`scripts/mapa-brasil.json`, contorno do Brasil do Natural Earth, domínio público) e monta a lista **Documentos para baixar**: cada arquivo que existe em `site/docs/` vira um botão; o que ainda não existe aparece como "Em breve". Os nomes esperados estão no próprio script (lista `DOCS`).

## PDFs

`site/downloads/` tem os dois manuais em A4 e `site/docs/` tem o cartão de contatos e a etiqueta de bagagem. Depois de mudar texto, gere de novo:

```
pip install playwright && playwright install chromium
python3 scripts/montar-viagem.py && python3 scripts/gerar-pdfs.py && python3 scripts/montar-viagem.py
```

Os PDFs usam só a Metropolis (a Heading é do Adobe Fonts e a licença web não permite embuti-la no arquivo).

## Links curtos para mandar nos grupos

| Link | Abre |
|---|---|
| `pacificadores.org/paci27-manual/checklist` | o checklist da mala |
| `pacificadores.org/paci27-manual/mandamentos` | os Dez Mandamentos |
| `pacificadores.org/paci27-manual/local` | onde e quando |
| `pacificadores.org/paci27-manual/viagem` | as orientações de viagem |
| `pacificadores.org/paci27-manual/pdf` | o manual em PDF |

## Publicação

| Caminho | O que é |
|---|---|
| `site/` | O site (HTML, CSS, JS, imagens, fontes). É o que vai para a Locaweb. |
| `site/publicar.php` | Recebe a publicação por HTTPS. Só aceita o GitHub Actions deste repositório (token OIDC), sem senha. |
| `scripts/publicar.mjs` | Envia só os arquivos que mudaram para o `publicar.php`. |
| `.github/workflows/deploy.yml` | Roda a cada envio para a `main`. Se o HTTPS falhar e houver Secrets de FTP, usa o FTP de reserva. |

### Domínio

O domínio fica num lugar só: `DOMINIO` no `.github/workflows/deploy.yml` (hoje `https://pacificadores.org`).
Na hora de publicar, `scripts/dominio.mjs` troca `https://pacificadores.org/` por esse domínio nos endereços completos do HTML;
o `.htaccess` usa o domínio em que a página foi aberta.

Depois de publicar, o workflow troca o que está em `missaoamme.org/paci27-manual/` (endereço provisório de 14 a 15/12/2026)
por um redirecionamento 301 para o mesmo caminho no pacificadores.org (`scripts/pacote-redirecionamento.sh`).

**Primeira publicação num domínio:** a pasta ainda não tem o `publicar.php`, então o primeiro envio vai por FTP com os Secrets
`FTP_SERVER`, `FTP_USERNAME` e `FTP_PASSWORD` (pacificadores.org) ou `AMME_FTP_*` (missaoamme.org). Depois, vai por HTTPS.

## Marca

Identidade visual do PACI27 (v1, dez/2026): laranja `#FF3300`, preto `#090C10`, branco; cinzas só para apoio.
Títulos em Heading Narrow, subtítulos em Heading Extended (Adobe Fonts, kit `axg7oyu`), texto em Metropolis.
Logotipo, andorinhas e texturas vêm dos arquivos oficiais (pasta PACI27_IDV).
