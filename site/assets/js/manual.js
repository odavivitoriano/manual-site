/* Manual do aluno · PACI27
   - entrada da abertura, parallax leve das andorinhas e do "&"
   - barra de capítulo com progresso de leitura e índice em tela cheia
   - "Marcar como lido" nos Dez Mandamentos e checklist da mala, salvos neste aparelho
   - contagem de dias até o check-in, copiar endereço
   Tudo respeita "reduzir movimento" do sistema. Nada é enviado para fora: o progresso
   fica só no navegador de quem lê (localStorage). */
(function () {
  "use strict";

  var doc = document.documentElement;
  var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  // ---------- armazenamento local (pode falhar em modo privado ou em navegadores de app)
  var guarda = {
    le: function (chave) { try { return JSON.parse(localStorage.getItem(chave) || "null"); } catch (e) { return null; } },
    grava: function (chave, valor) { try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {} }
  };
  var CH_LIDOS = "paci27-manual:lidos", CH_CHECK = "paci27-manual:checklist", CH_DOCS = "paci27-manual:documentos";

  // ---------- documentos para participar: a mesma marcação vale no manual e na viagem
  (function () {
    var marcas = $$("[data-req]");
    if (!marcas.length) return;
    var prontos = guarda.le(CH_DOCS) || {};
    var conta = $("#req-conta");
    function atualiza() {
      var n = marcas.filter(function (m) { return m.checked; }).length, total = marcas.length;
      if (conta) conta.textContent = n === total ? "Todos os " + total + " documentos prontos." : n + " de " + total + " documentos prontos.";
      var noIndice = $("#indice-req");
      if (noIndice) noIndice.textContent = n ? n + " de " + total : "";
    }
    marcas.forEach(function (m) {
      m.checked = !!prontos[m.getAttribute("data-req")];
      m.addEventListener("change", function () {
        if (m.checked) prontos[m.getAttribute("data-req")] = 1; else delete prontos[m.getAttribute("data-req")];
        guarda.grava(CH_DOCS, prontos);
        atualiza();
      });
    });
    atualiza();
  })();

  // ---------- aviso (toast)
  // Com uma ação ("Desfazer"), o aviso fica mais tempo e não some enquanto o mouse
  // ou o foco do teclado estiver nele.
  var aviso = $("#aviso"), avisoTempo, avisoParado = false;
  function some() { if (!avisoParado) aviso.classList.remove("visivel"); }
  function avisa(texto, acao) {
    if (!aviso) return;
    aviso.textContent = "";
    var t = document.createElement("span"); t.textContent = texto; aviso.appendChild(t);
    if (acao) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "aviso__acao"; b.textContent = acao.rotulo;
      b.addEventListener("click", function () { avisoParado = false; aviso.classList.remove("visivel"); acao.faz(); });
      aviso.appendChild(b);
    }
    aviso.classList.add("visivel");
    clearTimeout(avisoTempo);
    avisoTempo = setTimeout(some, acao ? 8000 : 3200);
  }
  if (aviso) {
    var para = function () { avisoParado = true; clearTimeout(avisoTempo); };
    var segue = function () { avisoParado = false; clearTimeout(avisoTempo); avisoTempo = setTimeout(some, 2500); };
    aviso.addEventListener("mouseenter", para); aviso.addEventListener("mouseleave", segue);
    aviso.addEventListener("focusin", para); aviso.addEventListener("focusout", segue);
  }

  // Links que abrem outra aba avisam isso a quem usa leitor de tela
  $$('a[target="_blank"]').forEach(function (a) {
    var sr = document.createElement("span"); sr.className = "sr"; sr.textContent = " (abre em outra aba)";
    a.appendChild(sr);
  });

  // ---------- voo da andorinha (comemoração)
  var voo = $("#voo");
  function voa() {
    if (calmo || !voo) return;
    voo.classList.remove("voando");
    void voo.offsetWidth;
    voo.classList.add("voando");
    setTimeout(function () { voo.classList.remove("voando"); }, 2600);
  }

  // ---------- abertura
  var hero = $(".hero");
  $$(".grito__o").forEach(function (o, i) { o.style.setProperty("--i", i); });
  $$(".grito__ex").forEach(function (o, i) { o.style.setProperty("--i", i); });
  function abre() { hero && hero.classList.add("pronto"); }
  if (document.fonts && document.fonts.ready) {
    var feito = false;
    var vai = function () { if (!feito) { feito = true; requestAnimationFrame(abre); } };
    document.fonts.ready.then(vai);
    setTimeout(vai, 900); // não espera demais pelas fontes
  } else { requestAnimationFrame(abre); }

  // Introdução: o "Pacificadooooores!!!" estica quando entra na tela
  var introAbre = $(".intro__abre");
  if (introAbre) {
    if ("IntersectionObserver" in window && !calmo) {
      var ioIntro = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { introAbre.classList.add("pronto"); ioIntro.disconnect(); } });
      }, { rootMargin: "0px 0px -20% 0px" });
      ioIntro.observe(introAbre);
    } else { introAbre.classList.add("pronto"); }
  }

  // O grito da introdução ocupa a largura da coluna sem passar da margem:
  // mede o texto na fonte que carregou de fato e ajusta o tamanho
  var gritoIntro = $(".intro__abre .grito");
  if (introAbre && gritoIntro) {
    var cabe = function () {
      var med = document.createElement("span");
      med.className = "grito";
      med.setAttribute("aria-hidden", "true");
      med.style.cssText = "position:absolute;visibility:hidden;left:0;top:0;display:block;width:max-content;white-space:nowrap;font-size:100px";
      med.textContent = gritoIntro.textContent.replace(/\s+/g, "");
      introAbre.appendChild(med);
      var w = med.getBoundingClientRect().width;
      introAbre.removeChild(med);
      var livre = introAbre.clientWidth;
      if (w > 0 && livre > 0) gritoIntro.style.fontSize = Math.floor(100 * livre / w * 0.98) + "px";
    };
    cabe();
    var cabePedido = false;
    window.addEventListener("resize", function () { if (!cabePedido) { cabePedido = true; requestAnimationFrame(function () { cabePedido = false; cabe(); }); } });
    if (document.fonts) {
      if (document.fonts.ready) document.fonts.ready.then(cabe);
      if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", cabe);
    }
  }

  // ---------- contagem até o check-in (10/01/2027, 14h em Brasília)
  var contagem = $("#contagem");
  if (contagem) {
    var checkin = Date.UTC(2027, 0, 10, 17, 0, 0), checkout = Date.UTC(2027, 0, 22, 17, 0, 0);
    var agora = Date.now();
    var hojeBr = new Date(agora - 3 * 3600 * 1000); // dia corrente em Brasília
    var diaBr = Date.UTC(hojeBr.getUTCFullYear(), hojeBr.getUTCMonth(), hojeBr.getUTCDate());
    var dias = Math.round((Date.UTC(2027, 0, 10) - diaBr) / 86400000);
    if (agora < checkin && dias > 1) {
      contagem.innerHTML = '<span class="contagem__n">' + dias + '</span> dias para o check-in';
    } else if (agora < checkin && dias === 1) {
      contagem.innerHTML = '<span class="contagem__n">1</span> dia para o check-in. É amanhã!';
    } else if (agora < checkin) {
      contagem.textContent = "O check-in é hoje, a partir das 14:00.";
    } else if (agora < checkout) {
      contagem.textContent = "A Escola está acontecendo agora.";
    }
  }

  // ---------- copiar endereço
  var copiar = $("#copiar-endereco");
  if (copiar) copiar.addEventListener("click", function () {
    var texto = ($("#endereco") || {}).textContent || "";
    texto = "Acampamento Sítio Bom Pastor, " + texto.replace(/\s+/g, " ").trim();
    var ok = function () { avisa("Endereço copiado."); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(ok, function () { copiaAntigo(texto) ? ok() : avisa("Não deu para copiar. Selecione o endereço e copie à mão."); });
    } else { copiaAntigo(texto) ? ok() : avisa("Não deu para copiar. Selecione o endereço e copie à mão."); }
  });
  function copiaAntigo(texto) {
    var t = document.createElement("textarea");
    t.value = texto; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(t); return ok;
  }

  // ---------- Dez Mandamentos: marcar como lido
  var lidos = guarda.le(CH_LIDOS) || {};
  var botoesLido = $$(".lido");
  var dezConta = $("#dez-conta"), indiceDez = $("#indice-dez");
  function nLidos() { var n = 0; for (var k = 1; k <= 10; k++) if (lidos[k]) n++; return n; }
  function mostraLidos() {
    botoesLido.forEach(function (b) {
      var k = b.getAttribute("data-lido"), sim = !!lidos[k];
      b.setAttribute("aria-pressed", sim ? "true" : "false");
      $(".lido__texto", b).textContent = sim ? "Lido" : "Marcar como lido";
    });
    $$("[data-mapa]").forEach(function (a) {
      var sim = !!lidos[a.getAttribute("data-mapa")];
      a.classList.toggle("e-lido", sim);
      var sr = $(".sr", a); if (sr) sr.textContent = sim ? "Mandamento (lido) " : "Mandamento ";
    });
    $$("[data-indice-mand]").forEach(function (a) { a.classList.toggle("e-lido", !!lidos[a.getAttribute("data-indice-mand")]); });
    var n = nLidos();
    var frase = n === 0 ? "Nenhum lido ainda" : n === 10 ? "Você leu os 10." : (n === 1 ? "1 de 10 lido" : n + " de 10 lidos");
    if (dezConta) dezConta.textContent = frase;
    if (indiceDez) indiceDez.textContent = n ? n + " de 10" : "";
    // Quem já começou volta direto ao primeiro mandamento que falta ler
    var heroLer = $("#hero-ler");
    if (heroLer) {
      var falta = 0;
      for (var j = 1; j <= 10; j++) if (!lidos[j]) { falta = j; break; }
      if (n > 0 && falta) { heroLer.textContent = "Continuar no mandamento " + falta; heroLer.setAttribute("href", "#m" + falta); }
      else { heroLer.textContent = "Começar a leitura"; heroLer.setAttribute("href", "#boas-vindas"); }
    }
  }
  botoesLido.forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.getAttribute("data-lido");
      var antes = nLidos();
      if (lidos[k]) delete lidos[k]; else lidos[k] = 1;
      guarda.grava(CH_LIDOS, lidos);
      mostraLidos();
      if (lidos[k] && nLidos() === 10 && antes === 9) { voa(); avisa("Os 10 lidos. Agora é viver!"); }
      else if (lidos[k] && Number(k) < 10) {
        // sugere o próximo
        var prox = $("#m" + (Number(k) + 1));
        if (prox && !lidos[Number(k) + 1]) avisa("Mandamento " + k + " lido. Siga para o " + (Number(k) + 1) + ".");
      }
    });
  });
  mostraLidos();

  // ---------- Checklist
  var caixas = $$(".item input");
  var marcados = guarda.le(CH_CHECK) || {};
  var feitosEl = $("#painel-feitos"), totalEl = $("#painel-total"), barraEl = $("#painel-barra"), painel = $("#painel");
  var indiceCheck = $("#indice-check");
  var gruposEl = $("#grupos"), pronto = $("#grupos-pronto"), botaoFalta = $("#check-falta"), soFalta = false;
  caixas.forEach(function (c) { c.checked = !!marcados[c.getAttribute("data-item")]; });
  function contaCheck(comemora) {
    var total = caixas.length, feitos = 0;
    caixas.forEach(function (c) { if (c.checked) feitos++; });
    if (feitosEl) feitosEl.textContent = feitos;
    if (totalEl) totalEl.textContent = total;
    if (barraEl) barraEl.style.width = (total ? feitos / total * 100 : 0) + "%";
    if (painel) painel.classList.toggle("completo", feitos === total);
    if (indiceCheck) indiceCheck.textContent = feitos ? feitos + " de " + total : "";
    caixas.forEach(function (c) { var li = c.closest("li"); if (li) li.classList.toggle("marcado", c.checked); });
    if (pronto) pronto.hidden = !(soFalta && feitos === total);
    $$(".grupo").forEach(function (g) {
      var cs = $$("input", g), f = 0;
      cs.forEach(function (c) { if (c.checked) f++; });
      var el = $(".grupo__conta", g);
      if (el) el.textContent = f + "/" + cs.length;
      g.classList.toggle("completo", f === cs.length);
    });
    if (comemora && feitos === total) { voa(); avisa("Mala pronta. Nos vemos em Capela do Alto!"); }
  }
  caixas.forEach(function (c) {
    c.addEventListener("change", function () {
      var id = c.getAttribute("data-item");
      if (c.checked) marcados[id] = 1; else delete marcados[id];
      guarda.grava(CH_CHECK, marcados);
      contaCheck(c.checked);
    });
  });
  contaCheck(false);
  if (botaoFalta && gruposEl) botaoFalta.addEventListener("click", function () {
    soFalta = !soFalta;
    botaoFalta.setAttribute("aria-pressed", soFalta ? "true" : "false");
    gruposEl.classList.toggle("so-falta", soFalta);
    contaCheck(false);
    var faltam = caixas.filter(function (c) { return !c.checked; }).length;
    avisa(soFalta ? (faltam ? "Mostrando só os " + faltam + " itens que faltam." : "Nada falta: a mala está pronta.") : "Mostrando todos os itens.");
  });
  var limpar = $("#check-limpar");
  if (limpar) limpar.addEventListener("click", function () {
    var algum = caixas.some(function (c) { return c.checked; });
    if (!algum) { avisa("O checklist já está todo desmarcado."); return; }
    var antes = {}; for (var k in marcados) antes[k] = 1;
    caixas.forEach(function (c) { c.checked = false; });
    marcados = {}; guarda.grava(CH_CHECK, marcados); contaCheck(false);
    avisa("Checklist desmarcado.", { rotulo: "Desfazer", faz: function () {
      marcados = antes; guarda.grava(CH_CHECK, marcados);
      caixas.forEach(function (c) { c.checked = !!marcados[c.getAttribute("data-item")]; });
      contaCheck(false); avisa("Marcações de volta.");
    } });
  });
  var imprimir = $("#check-imprimir");
  if (imprimir) imprimir.addEventListener("click", function () {
    document.body.classList.add("so-checklist");
    var tira = function () { document.body.classList.remove("so-checklist"); window.removeEventListener("afterprint", tira); };
    window.addEventListener("afterprint", tira);
    window.print();
    setTimeout(tira, 1500);
  });

  // ---------- Índice
  var indice = $("#indice"), abrirIndice = $("#abrir-indice"), fecharIndice = $("#fechar-indice");
  $$(".indice__lista > li").forEach(function (li, i) { li.style.setProperty("--i", i); });
  function abreIndice() {
    if (!indice) return;
    marcaAtual();
    if (indice.showModal) indice.showModal(); else indice.setAttribute("open", "");
    doc.style.overflow = "hidden";
  }
  function fechaIndice() {
    if (!indice) return;
    if (indice.close) indice.close(); else indice.removeAttribute("open");
  }
  if (indice) {
    indice.addEventListener("close", function () { doc.style.overflow = ""; if (abrirIndice) abrirIndice.focus(); });
    indice.addEventListener("click", function (e) { if (e.target === indice) fechaIndice(); });
  }
  if (abrirIndice) abrirIndice.addEventListener("click", abreIndice);
  // Tocar no nome do capítulo, na barra, também abre o índice
  var capBarra = $(".barra__capitulo");
  if (capBarra) capBarra.addEventListener("click", abreIndice);
  if (fecharIndice) fecharIndice.addEventListener("click", fechaIndice);
  $$("[data-ir]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var alvo = $(a.getAttribute("href"));
      if (!alvo) return;
      e.preventDefault();
      fechaIndice();
      doc.style.overflow = "";
      alvo.scrollIntoView({ behavior: calmo ? "auto" : "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", a.getAttribute("href"));
      // leva o foco para o trecho, para quem navega por teclado ou leitor de tela
      var foco = $("h2, h3", alvo) || alvo;
      foco.setAttribute("tabindex", "-1");
      setTimeout(function () { foco.focus({ preventScroll: true }); }, calmo ? 0 : 500);
    });
  });

  // ---------- "&" em 3D: arraste para girar, toque para um giro, acompanha o cursor
  $$(".e3d").forEach(function (e3d) {
    // Camadas criadas uma a uma: a profundidade (--k) vai pelo CSSOM, que a CSP do site permite
    var giro = $(".e3d__giro", e3d), N3 = 30;
    giro.textContent = "";
    for (var c3 = 0; c3 < N3; c3++) {
      var ponta = c3 === 0 || c3 === N3 - 1;
      var cam = document.createElement("img");
      cam.className = "e3d__camada"; cam.alt = ""; cam.draggable = false;
      cam.src = "assets/img/" + (ponta ? "e-laranja.svg" : "e-laranja-lado.svg");
      cam.style.setProperty("--k", (c3 / (N3 - 1) - 0.5).toFixed(4));
      giro.appendChild(cam);
    }
    var REP_Y = -22, REP_X = 8;
    var ry = REP_Y, rx = REP_X, vy = 0, olhaX = 0, olhaY = 0;
    var arrasta = false, ultX = 0, andou = 0, ativo3 = false, visto3 = !("IntersectionObserver" in window);
    var limita = function (v) { return Math.max(-1, Math.min(1, v)); };
    var perto = function (alvo) { return alvo + 360 * Math.round((ry - alvo) / 360); };
    var passo = function (t) {
      if (!arrasta) {
        ry += vy; vy *= 0.95;
        if (Math.abs(vy) < 0.4) {
          var alvo = REP_Y + olhaY * 30;
          ry += (perto(alvo) - ry) * 0.05;
        }
      }
      rx += (REP_X - olhaX * 20 - rx) * 0.08;
      giro.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      if (visto3 || arrasta || Math.abs(vy) > 0.05) requestAnimationFrame(passo); else ativo3 = false;
    };
    var liga = function () { if (!ativo3) { ativo3 = true; requestAnimationFrame(passo); } };
    if (!visto3) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { visto3 = e.isIntersecting; if (visto3) liga(); });
      }).observe(e3d);
    } else { liga(); }
    var secSobre = e3d.closest(".sobre, .rodape");
    if (secSobre) {
      secSobre.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse" || arrasta) return;
        var r = e3d.getBoundingClientRect();
        olhaY = limita((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2));
        olhaX = limita((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2));
      });
      secSobre.addEventListener("pointerleave", function () { olhaX = 0; olhaY = 0; });
    }
    e3d.addEventListener("pointerdown", function (e) {
      arrasta = true; ultX = e.clientX; andou = 0; vy = 0;
      try { e3d.setPointerCapture(e.pointerId); } catch (x) {}
      liga();
    });
    e3d.addEventListener("pointermove", function (e) {
      if (!arrasta) return;
      var dx = e.clientX - ultX; ultX = e.clientX; andou += Math.abs(dx);
      ry += dx * 0.6; vy = dx * 0.6;
    });
    e3d.addEventListener("pointerup", function () {
      if (!arrasta) return;
      arrasta = false;
      if (calmo) vy = 0; else if (andou < 4) vy = 14; // toque rápido: um giro
      liga();
    });
    e3d.addEventListener("pointercancel", function () { arrasta = false; liga(); });
  });

  // ---------- Barra de capítulo + progresso + parallax
  var barra = $("#barra"), barraCap = $("#barra-capitulo"), barraProg = $("#barra-progresso");
  var capitulos = $$("[data-capitulo]");
  var mands = $$(".mand");
  var atual = null;
  function capituloAtual() {
    var linha = window.innerHeight * 0.35, escolhido = capitulos[0];
    capitulos.forEach(function (s) { if (s.getBoundingClientRect().top <= linha) escolhido = s; });
    var nome = escolhido.getAttribute("data-capitulo"), id = escolhido.id;
    if (id === "mandamentos") {
      var m = null;
      mands.forEach(function (a) { if (a.getBoundingClientRect().top <= linha) m = a; });
      if (m) { nome = m.getAttribute("data-mand") + " de 10: " + $(".mand__titulo", m).textContent.replace(/^\d+\.\s*/, ""); id = m.id; }
    }
    return { nome: nome, id: id };
  }
  function marcaAtual() {
    var c = capituloAtual();
    $$(".indice__lista > li > a").forEach(function (a) {
      var alvo = a.getAttribute("href").slice(1);
      var sim = alvo === c.id || (alvo === "mandamentos" && /^m\d+$/.test(c.id)) || (alvo === "boas-vindas" && c.id === "inicio") || (alvo === "sobre" && c.id === "escola");
      if (sim) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }

  var camadas = [
    { el: $(".hero__camada--andorinha"), sec: hero },
    { el: $(".sobre__e"), sec: $(".sobre") },
    { el: $(".dez__dez"), sec: $(".dez__abertura") },
    { el: $(".dez__andorinha"), sec: $(".dez__abertura") },
    { el: $(".final__andorinha"), sec: $(".final") }
  ].filter(function (c) { return c.el && c.sec; });

  // Palavra final: as palavras acendem conforme a leitura avança
  var finalTexto = $("#final-texto"), palavras = [];
  if (finalTexto && !calmo) {
    var partes = finalTexto.textContent.trim().split(/\s+/);
    var sr = document.createElement("span"); sr.className = "sr"; sr.textContent = finalTexto.textContent.trim();
    var visual = document.createElement("span"); visual.setAttribute("aria-hidden", "true");
    visual.innerHTML = partes.map(function (p) { return '<span class="palavra">' + p + "</span>"; }).join(" ");
    finalTexto.textContent = ""; finalTexto.appendChild(sr); finalTexto.appendChild(visual);
    palavras = $$(".palavra", finalTexto);
  }

  var pedido = false;
  function quadro() {
    pedido = false;
    var vh = window.innerHeight, y = window.scrollY || window.pageYOffset;
    var alto = document.documentElement.scrollHeight - vh;
    if (barraProg) barraProg.style.width = (alto > 0 ? Math.min(1, y / alto) * 100 : 0) + "%";
    if (barra && hero) barra.classList.toggle("visivel", hero.getBoundingClientRect().bottom < vh * 0.4);
    var c = capituloAtual();
    if (c.nome !== atual && barraCap) { atual = c.nome; barraCap.textContent = c.nome; }
    if (!calmo) {
      camadas.forEach(function (c) {
        var r = c.sec.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        // 0 quando a seção chega, 1 quando ela sai pelo alto
        var p = (vh - r.top) / (vh + r.height);
        var v = c.sec === hero ? Math.max(0, -r.top / Math.max(1, r.height)) : (p - 0.5);
        c.el.style.setProperty("--r", v.toFixed(4));
      });
      if (palavras.length) {
        var rf = finalTexto.getBoundingClientRect();
        var prog = (vh * 0.85 - rf.top) / (rf.height + vh * 0.35);
        var acesas = Math.round(Math.max(0, Math.min(1, prog)) * palavras.length);
        for (var i = 0; i < palavras.length; i++) palavras[i].style.opacity = i < acesas ? "1" : "0.55"; // 0,55 ainda passa no contraste mínimo (4,5:1)
      }
    }
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  window.addEventListener("scroll", pede, { passive: true });
  window.addEventListener("resize", pede);
  quadro();

  // Números dos mandamentos entram quando aparecem
  if ("IntersectionObserver" in window && !calmo) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -15% 0px" });
    mands.forEach(function (m) { io.observe(m); });
  } else { mands.forEach(function (m) { m.classList.add("visto"); }); }

  // Competências: os degraus descem um a um quando aparecem
  var comp = $(".competencias");
  if (comp) {
    if ("IntersectionObserver" in window && !calmo) {
      var ioC = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { comp.classList.add("visto"); ioC.disconnect(); } });
      }, { rootMargin: "0px 0px -15% 0px" });
      ioC.observe(comp);
    } else { comp.classList.add("visto"); }
  }

  // Checklist: o risco cruza "Não 3, nem 30." quando o título aparece
  var checkGrito = $(".check__grito");
  if (checkGrito) {
    if ("IntersectionObserver" in window && !calmo) {
      // risca quando o título chega perto do meio da tela; some e risca de novo quando ele sai e volta
      var ioG = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) checkGrito.classList.add("visto"); });
      }, { rootMargin: "0px 0px -35% 0px" });
      ioG.observe(checkGrito);
      var ioFora = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (!e.isIntersecting) checkGrito.classList.remove("visto"); });
      });
      ioFora.observe(checkGrito);
    } else { checkGrito.classList.add("visto"); }
  }

  // Endereços curtos (/paci27-manual/checklist etc.) chegam com #: rola até o trecho
  if (location.hash && $(location.hash)) {
    setTimeout(function () { var a = $(location.hash); if (a) a.scrollIntoView({ block: "start" }); }, 60);
  }
})();
