# manual-site

Site do **Manual do aluno do PACI27** (Crer & Ser): <https://pacificadores.org/paci27-manual/>

Mesmo esquema do [lira-site](https://github.com/odavivitoriano/lira-site): cada alteração na pasta `site/` é publicada sozinha na Locaweb pelo GitHub Actions.

## O que tem no site

- Abertura, boas-vindas, onde e quando (com contagem de dias, mapa, copiar endereço e arquivo de agenda `.ics`)
- A Missão AMME e a Escola Pacificadores
- Os Dez Mandamentos, cada um com **Marcar como lido** (o progresso fica salvo no aparelho de quem lê)
- Palavra final
- Checklist da mala com caixas de marcar, contador, **Imprimir** (só o checklist) e **Desmarcar tudo**
- Barra de capítulo fixa embaixo com progresso e um **Índice** em tela cheia

O texto vem do documento "Manual do Aluno 27" (Google Docs). Para mudar o texto, edite `site/index.html`.
O progresso dos alunos fica só no navegador (localStorage). O único conteúdo de fora é o mapa do Google, na seção "Onde e quando".

## Links curtos para mandar nos grupos

| Link | Abre |
|---|---|
| `pacificadores.org/paci27-manual/checklist` | o checklist da mala |
| `pacificadores.org/paci27-manual/mandamentos` | os Dez Mandamentos |
| `pacificadores.org/paci27-manual/local` | onde e quando |

## Publicação

| Caminho | O que é |
|---|---|
| `site/` | O site (HTML, CSS, JS, imagens, fontes). É o que vai para a Locaweb. |
| `site/publicar.php` | Recebe a publicação por HTTPS. Só aceita o GitHub Actions deste repositório (token OIDC), sem senha. |
| `scripts/publicar.mjs` | Envia só os arquivos que mudaram para o `publicar.php`. |
| `.github/workflows/deploy.yml` | Roda a cada envio para a `main`. Se o HTTPS falhar e houver Secrets de FTP, usa o FTP de reserva. |

**Primeira publicação:** a pasta `paci27-manual` ainda não existe no servidor, então o `publicar.php` precisa chegar lá uma vez pelo FTP.
Cadastre em *Settings › Secrets and variables › Actions* os mesmos Secrets do lira-site: `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`
(e, se o lira-site usa, as variáveis `FTP_PROTOCOL` e `FTP_DIR`, aqui com `/public_html/paci27-manual/`). Depois rode o workflow
*Publicar na Locaweb* em *Actions › Run workflow*. Das próximas vezes, a publicação vai por HTTPS e o FTP fica só de reserva.

## Marca

Identidade visual do PACI27 (v1, dez/2026): laranja `#FF3300`, preto `#090C10`, branco; cinzas só para apoio.
Títulos em Heading Narrow, subtítulos em Heading Extended (Adobe Fonts, kit `axg7oyu`), texto em Metropolis.
Logotipo, andorinhas e texturas vêm dos arquivos oficiais (pasta PACI27_IDV).
