/* Orientações de viagem · PACI27
   - o mapa se endireita e aproxima de Capela do Alto conforme a rolagem
   - painel de horários com letras que viram (como nos aeroportos)
   - seletor de idade para mostrar só os documentos daquele aluno
   - linha da rota nas etapas, com a andorinha marcando onde a leitura está
   A barra de capítulo, o índice e o aviso vêm do manual.js. */
(function () {
  "use strict";
  var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  // ---------- rotas: cada uma começa um pouco depois da outra; voos param se o sistema pede calma
  $$(".mapa-br__rota").forEach(function (r, i) { r.style.setProperty("--i", i); });
  // Posição da etiqueta de Capela do Alto sobre o mapa (pelo CSSOM, que a CSP do site permite)
  $$(".rota__etiqueta[data-x]").forEach(function (et) {
    et.style.setProperty("--x", et.getAttribute("data-x") + "%");
    et.style.setProperty("--y", et.getAttribute("data-y") + "%");
  });
  var svg = $(".mapa-br");
  if (svg && calmo && svg.pauseAnimations) { svg.pauseAnimations(); $$(".mapa-br__voo").forEach(function (v) { v.style.display = "none"; }); }

  // ---------- painel de horários
  var LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚÃÕÇ0123456789/:";
  $$("[data-placa]").forEach(function (el) {
    var alvo = el.getAttribute("data-placa");
    // O leitor de tela lê o texto normal; as letras do painel são só visuais
    var texto = el.textContent.trim();
    el.textContent = "";
    var sr = document.createElement("span"); sr.className = "sr"; sr.textContent = texto;
    el.appendChild(sr);
    var caixa = document.createElement("span"); caixa.className = "placa"; caixa.setAttribute("aria-hidden", "true");
    var cs = alvo.split("").map(function (ch) {
      var c = document.createElement("span");
      c.className = "placa__c" + (ch === " " ? " placa__c--vazio" : "");
      c.textContent = ch === " " ? "" : (calmo ? ch : " ");
      caixa.appendChild(c);
      return { el: c, alvo: ch };
    });
    el.appendChild(caixa);
    el._placa = cs;
  });
  function vira(el) {
    var cs = el._placa; if (!cs || calmo) return;
    cs.forEach(function (c, i) {
      if (c.alvo === " ") return;
      var voltas = 5 + i, n = 0;
      var t = setInterval(function () {
        n++;
        c.el.textContent = n >= voltas ? c.alvo : LETRAS.charAt(Math.floor(Math.random() * LETRAS.length));
        if (n >= voltas) clearInterval(t);
      }, 50);
    });
  }
  var placas = $$("[data-placa]");
  if ("IntersectionObserver" in window && !calmo) {
    var ioP = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { vira(e.target); ioP.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -15% 0px" });
    placas.forEach(function (p) { ioP.observe(p); });
  } else { placas.forEach(function (p) { p._placa && p._placa.forEach(function (c) { c.el.textContent = c.alvo === " " ? "" : c.alvo; }); }); }

  // ---------- idade: mostra só o caso escolhido (tocar de novo mostra os dois)
  var botoes = $$(".idade__botao"), casos = $$(".idade__caso"), caixaCasos = $(".idade__casos");
  function mostra(idade) {
    botoes.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-idade") === idade ? "true" : "false"); });
    casos.forEach(function (c) { c.hidden = !!idade && c.getAttribute("data-caso") !== idade; });
    if (caixaCasos) caixaCasos.classList.toggle("idade__casos--dois", !idade);
  }
  // A escolha fica guardada neste aparelho, para quem volta à página
  var CH_IDADE = "paci27-viagem:idade";
  var leIdade = function () { try { return localStorage.getItem(CH_IDADE) || ""; } catch (e) { return ""; } };
  var gravaIdade = function (v) { try { if (v) localStorage.setItem(CH_IDADE, v); else localStorage.removeItem(CH_IDADE); } catch (e) {} };
  botoes.forEach(function (b) {
    b.addEventListener("click", function () {
      var idade = b.getAttribute("aria-pressed") === "true" ? "" : b.getAttribute("data-idade");
      mostra(idade); gravaIdade(idade);
    });
  });
  var salva = leIdade();
  mostra(salva === "14" || salva === "16" ? salva : "");

  // ---------- rolagem: mapa e linha das etapas
  var hero = $(".rota"), plano = $(".rota__plano");
  var linha = $(".etapas__linha"), feito = $("#etapas-feito"), ave = $("#etapas-ave");
  var etapas = $$(".etapa");
  var pedido = false;
  function quadro() {
    pedido = false;
    var vh = window.innerHeight;
    if (hero && plano && !calmo) {
      var r = hero.getBoundingClientRect();
      // o zoom termina cedo, enquanto Capela do Alto ainda está no meio da tela
      var y = window.scrollY || window.pageYOffset;
      var t = Math.max(0, Math.min(1, y / Math.max(1, r.height * 0.32)));
      plano.style.setProperty("--t", t.toFixed(4));
    }
    if (linha && feito) {
      var rl = linha.getBoundingClientRect();
      var alvo = vh * 0.45;
      var p = Math.max(0, Math.min(rl.height, alvo - rl.top));
      feito.style.height = p + "px";
      if (ave) ave.style.top = p + "px";
      etapas.forEach(function (e) {
        var n = $(".etapa__n", e);
        if (n) e.classList.toggle("passou", n.getBoundingClientRect().top + n.offsetHeight / 2 <= alvo);
      });
    }
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  window.addEventListener("scroll", pede, { passive: true });
  window.addEventListener("resize", pede);
  quadro();
})();
