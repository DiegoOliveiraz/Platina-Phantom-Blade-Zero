/* Phantom Blade Ø — Guia de Platina PS5: renderização e progresso.
   Estado salvo em localStorage; ids de checklist são compartilhados entre
   regiões e Tales, então marcar num lugar marca no outro. */
(function () {
  "use strict";
  var D = window.PBZ_DATA;
  if (window.PBZ_COVER) {
    var coverImg = document.querySelector(".cover img");
    if (coverImg) coverImg.src = window.PBZ_COVER;
    var heroBg = document.querySelector(".hero-bg");
    if (heroBg) heroBg.style.backgroundImage =
      "linear-gradient(90deg,rgba(12,14,13,.96) 0%,rgba(12,14,13,.82) 46%,rgba(12,14,13,.45) 100%),url(" + window.PBZ_COVER + ")";
  }
  var KEY = "pbz-platina-ps5-v1";
  var state = load();
  var filter = "all";
  var query = "";
  var platinumShown = false;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var s = JSON.parse(raw); if (s && s.checked) return s; }
    } catch (e) { /* armazenamento indisponível: segue em memória */ }
    return { checked: {}, history: [] };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function badgeMissable(m) {
    if (m === "confirmado") return '<span class="badge badge-missable">Perdível confirmado</span>';
    if (m === "preventivo") return '<span class="badge badge-preventive">Preventivo</span>';
    return '<span class="badge badge-safe">Não perdível</span>';
  }
  function checkItem(item) {
    var done = !!state.checked[item.id];
    var cls = (done ? "done" : "") + (item.missable ? " missable-item" : "");
    var search = (item.text + " " + (item.note || "")).replace(/<[^>]+>/g, "").toLowerCase();
    return '<li class="' + cls + '" data-item data-id="' + item.id + '" data-done="' + (done ? 1 : 0) +
      '" data-missable="' + (item.missable ? 1 : 0) + '" data-search="' + esc(search) + '">' +
      '<label><input type="checkbox" data-check="' + item.id + '"' + (done ? " checked" : "") + '>' +
      '<span class="txt">' + item.text +
      (item.missable ? " " + badgeMissable(item.missable) : "") +
      (item.note ? "<small>" + item.note + "</small>" : "") +
      "</span></label></li>";
  }
  function checklist(items) {
    return '<ul class="checklist">' + items.map(checkItem).join("") + "</ul>";
  }
  function cardSearch(parts) {
    return esc(parts.join(" ").replace(/<[^>]+>/g, "").toLowerCase());
  }

  /* ---------- Render ---------- */
  function renderHero() {
    var s = stats();
    document.getElementById("heroStats").innerHTML =
      stat(s.trophiesDone + "/36", "Troféus PS5") +
      stat(s.pct + "%", "Da platina") +
      stat(s.missablePending, "Perdíveis a garantir", true) +
      stat("1 run", "Sem rejogar");
    function stat(v, label, alert) {
      return '<div class="hero-stat' + (alert ? " alert" : "") + '"><b>' + v + "</b><span>" + label + "</span></div>";
    }
  }
  function renderDashboard() {
    var s = stats();
    var cards = [
      [s.pct + "%", "Conclusão geral", false],
      [s.trophiesDone + " / 36", "Troféus conquistados", false],
      [s.reqDone + " / " + s.reqTotal, "Requisitos concluídos", false],
      [s.reqTotal - s.reqDone, "Requisitos pendentes", false],
      [s.missablePending, "Perdíveis ainda não garantidos", true],
      [s.regionsDone + " / " + D.regions.length, "Regiões concluídas", false],
      [s.talesDone + " / " + D.tales.length, "Tales concluídas", false],
      [s.platinum ? "Ø" : (36 - s.trophiesDone) + " troféus", s.platinum ? "Platina garantida" : "Para a platina", false]
    ];
    document.getElementById("dashGrid").innerHTML = cards.map(function (c) {
      return '<div class="dash-card' + (c[2] ? " alert" : "") + '"><b>' + c[0] + "</b><span>" + c[1] + "</span></div>";
    }).join("") +
      '<div class="dash-card" style="grid-column:1/-1"><span>Progresso da rota</span>' +
      '<div class="progressbar"><i style="width:' + s.pct + '%"></i></div></div>';
    document.getElementById("rulesList").innerHTML =
      D.meta.rules.map(function (r) { return "<li>" + r + "</li>"; }).join("");
    renderHistory();
  }
  function renderHistory() {
    var box = document.getElementById("historyBox");
    if (!state.history.length) { box.innerHTML = ""; return; }
    box.innerHTML = "<b>Histórico recente</b><ul>" + state.history.slice(0, 8).map(function (h) {
      return "<li>" + esc(h) + "</li>";
    }).join("") + "</ul>";
  }
  function renderAlerts() {
    document.getElementById("alertsList").innerHTML = D.alerts.map(function (a) {
      return '<article class="card alert-card' + (a.type === "preventivo" ? " preventive" : "") +
        '" data-card data-missable="1" data-search="' + cardSearch([a.title, a.region, a.lose, a.before, a.trophy]) + '">' +
        '<div class="card-head"><div><h3>' + esc(a.title) + '</h3><div class="sub">' + esc(a.region) + "</div></div>" +
        badgeMissable(a.type) + "</div>" +
        "<p><b>O que pode ser perdido:</b> " + esc(a.lose) + "</p>" +
        "<p><b>Faça antes:</b> " + esc(a.before) + "</p>" +
        '<p class="deadline"><b>Momento limite:</b> ' + esc(a.deadline) + "<br><b>Troféu em risco:</b> " + esc(a.trophy) + "</p></article>";
    }).join("");
  }
  function safeBanner(r) {
    if (!r.safe) return "";
    return '<div class="safe-banner"><b>Até onde pode ir sem perder quest:</b> ' + esc(r.safe) + "</div>";
  }
  function renderSteps() {
    var n = 0;
    document.getElementById("stepsList").innerHTML = D.regions.map(function (r) {
      var items = r.items.map(function (it) {
        n += 1;
        var copy = { id: it.id, missable: it.missable, note: it.note,
          text: '<span class="step-num">' + n + '.</span> ' + it.text };
        return copy;
      });
      return '<article class="card" data-card data-search="' +
        cardSearch([r.nameEn, r.namePt].concat(r.items.map(function (x) { return x.text; }))) + '">' +
        '<div class="card-head"><div><h3>' + esc(r.nameEn) + '</h3><div class="sub">' + esc(r.namePt) +
        "</div></div></div>" + safeBanner(r) + checklist(items) + "</article>";
    }).join("");
  }
  function renderRegions() {
    document.getElementById("regionsList").innerHTML = D.regions.map(function (r, i) {
      var done = r.items.filter(function (it) { return state.checked[it.id]; }).length;
      return '<article class="card" data-card data-region="' + r.id + '" data-search="' +
        cardSearch([r.nameEn, r.namePt, r.summary].concat(r.items.map(function (x) { return x.text; }))) + '">' +
        '<div class="card-head"><div><h3>' + (i + 1) + ". " + esc(r.nameEn) + '</h3><div class="sub">' + esc(r.namePt) +
        '</div></div><div class="region-progress" data-region-progress="' + r.id + '">' + done + "/" + r.items.length + "</div></div>" +
        "<p>" + esc(r.summary) + "</p>" + safeBanner(r) + checklist(r.items) + "</article>";
    }).join("");
  }
  function renderTrophies() {
    var grades = [["platina", "Platina"], ["ouro", "Ouro"], ["prata", "Prata"], ["bronze", "Bronze"]];
    document.getElementById("trophiesList").innerHTML = grades.map(function (g) {
      var list = D.trophies.filter(function (t) { return t.grade === g[0]; });
      return '<h3 class="grade-title">' + g[1] + " (" + list.length + ')</h3>' + list.map(function (t) {
        var done = !!state.checked[t.id];
        return '<article class="card" data-card data-id="' + t.id + '" data-done="' + (done ? 1 : 0) +
          '" data-missable="' + (t.missable !== "nao" ? 1 : 0) + '" data-search="' +
          cardSearch([t.nameEn, t.namePt, t.req, t.where, t.cat]) + '">' +
          '<div class="card-head"><div><h3 class="' + (t.spoiler ? "spoiler" : "") + '">' + esc(t.nameEn) +
          '</h3><div class="sub">' + esc(t.namePt) + " · " + esc(t.cat) + '</div></div><div>' +
          '<span class="badge badge-' + t.grade + '">' + g[1] + "</span> " + badgeMissable(t.missable) + "</div></div>" +
          '<div class="meta-grid"><div><b>Requisito:</b> <span class="' + (t.spoiler ? "spoiler" : "") + '">' + esc(t.req) + "</span></div>" +
          "<div><b>Onde / condição:</b> " + esc(t.where) + "</div>" +
          (t.tips ? "<div><b>Dica:</b> " + esc(t.tips) + "</div>" : "") + "</div>" +
          checklist([{ id: t.id, text: "<b>Marcar troféu como conquistado</b>" }]) + "</article>";
      }).join("");
    }).join("");
  }
  function renderBosses() {
    document.getElementById("bossesList").innerHTML = D.bosses.map(function (b) {
      return '<article class="card' + (b.missable ? " alert-card" + (b.missable === "preventivo" ? " preventive" : "") : "") +
        '" data-card data-missable="' + (b.missable ? 1 : 0) + '" data-search="' +
        cardSearch([b.name, b.namePt || "", b.region, b.trophy, b.before]) + '">' +
        '<div class="card-head"><div><h3 class="' + (b.spoiler ? "spoiler" : "") + '">' + esc(b.name) +
        '</h3><div class="sub">' + (b.namePt ? esc(b.namePt) + " · " : "") + esc(b.region) + " · " + esc(b.kind) + "</div></div>" +
        (b.missable ? badgeMissable(b.missable) : "") + "</div>" +
        '<div class="meta-grid"><div><b>Troféu:</b> ' + esc(b.trophy) + "</div></div>" +
        "<p><b>Antes de derrotar:</b> " + esc(b.before) + "</p></article>";
    }).join("");
  }
  function renderTales() {
    var html = D.tales.map(function (t) {
      return '<article class="card" data-card data-search="' +
        cardSearch([t.nameEn, t.namePt, t.npc, t.trophy, t.deadline]) + '">' +
        '<div class="card-head"><div><h3>' + esc(t.nameEn) + '</h3><div class="sub">' + esc(t.namePt) +
        " · " + esc(t.npc) + "</div></div>" + badgeMissable(t.missable) + "</div>" +
        '<div class="meta-grid"><div><b>Troféu:</b> ' + esc(t.trophy) + "</div>" +
        "<div><b>Prazo:</b> " + esc(t.deadline) + "</div></div>" + checklist(t.steps) + "</article>";
    }).join("");
    html += '<div class="panel"><h3>As 11 Tales roxas do final verdadeiro</h3>' +
      "<p>Prazo geral: as 10 primeiras fechadas <b>antes de entrar na Mirage Estate</b>; " +
      "Bloodline Awakening fecha dentro da mansão, antes do sino The Last Chance. " +
      "Nomes em PT-BR das quests roxas: pendente de verificação no jogo.</p>" +
      '<ul class="rules">' + D.purpleQuests.map(function (q) {
        return "<li><b>" + esc(q.name) + "</b> (" + esc(q.namePt || "") + ") — " + esc(q.where) + ". " + esc(q.note) + "</li>";
      }).join("") + "</ul></div>";
    document.getElementById("talesList").innerHTML = html;
  }
  function renderCollectibles() {
    document.getElementById("collectiblesList").innerHTML = D.collectibles.map(function (c) {
      var done = !!state.checked[c.id];
      return '<article class="card" data-card data-id="' + c.id + '" data-done="' + (done ? 1 : 0) +
        '" data-missable="' + (c.missable !== "nao" ? 1 : 0) + '" data-search="' +
        cardSearch([c.nameEn, c.namePt, c.trophy, c.req]) + '">' +
        '<div class="card-head"><div><h3>' + esc(c.nameEn) + '</h3><div class="sub">' + esc(c.namePt) +
        " · " + esc(c.trophy) + (c.postgame ? " · pode ficar para o pós-jogo" : " · não deixar para o pós-jogo") +
        "</div></div>" + badgeMissable(c.missable) + "</div>" +
        "<p><b>Requisito:</b> " + esc(c.req) + "</p><p>" + esc(c.note) + "</p>" +
        checklist([{ id: c.id, text: "<b>Marcar como concluído</b>" }]) + "</article>";
    }).join("") +
      '<div class="panel"><h3>Fora da platina do PS5</h3><p>Sha-Chi Ambers (Âmbares de Sha-Chi) e Blackstones (Pedras Negras) são conquistas ' +
      "<b>só da Steam</b>. Eles ajudam no upgrade do personagem, mas não entram neste checklist nem no cálculo de 100%.</p></div>";
  }
  function renderEndings() {
    document.getElementById("endingsList").innerHTML = D.endings.map(function (e) {
      return '<article class="card" data-card data-search="' + cardSearch([e.name, e.namePt || '', e.trophy]) + '">' +
        '<div class="card-head"><div><h3 class="spoiler">' + esc(e.name) + '</h3><div class="sub spoiler">' +
        esc((e.namePt ? e.namePt + ' · ' : '') + e.trophy) + "</div></div></div>" +
        '<p class="spoiler"><b>Requisitos:</b> ' + esc(e.req) + "</p>" +
        '<p class="spoiler"><b>Quando é seguro avançar:</b> ' + esc(e.safe) + "</p></article>";
    }).join("");
  }
  function renderAll() {
    renderHero(); renderDashboard(); renderAlerts(); renderSteps(); renderRegions();
    renderTrophies(); renderBosses(); renderTales(); renderCollectibles(); renderEndings();
    document.getElementById("sourcesLine").textContent = D.meta.sources;
    applyFilters();
  }

  /* ---------- Estatísticas ---------- */
  function requirementIds() {
    var ids = {};
    D.regions.forEach(function (r) { r.items.forEach(function (i) { ids[i.id] = i; }); });
    D.tales.forEach(function (t) { t.steps.forEach(function (i) { ids[i.id] = i; }); });
    D.collectibles.forEach(function (c) { ids[c.id] = c; });
    return ids;
  }
  function stats() {
    var req = requirementIds();
    var reqIds = Object.keys(req);
    var reqDone = reqIds.filter(function (id) { return state.checked[id]; }).length;
    var trophiesDone = D.trophies.filter(function (t) { return state.checked[t.id]; }).length;
    var missableTrophies = D.trophies.filter(function (t) { return t.missable === "confirmado"; });
    var missablePending = missableTrophies.filter(function (t) { return !state.checked[t.id]; }).length;
    var regionsDone = D.regions.filter(function (r) {
      return r.items.every(function (i) { return state.checked[i.id]; });
    }).length;
    var talesDone = D.tales.filter(function (t) {
      return t.steps.every(function (i) { return state.checked[i.id]; });
    }).length;
    var total = reqIds.length + D.trophies.length;
    var done = reqDone + trophiesDone;
    return {
      reqTotal: reqIds.length, reqDone: reqDone, trophiesDone: trophiesDone,
      missablePending: missablePending, regionsDone: regionsDone, talesDone: talesDone,
      pct: total ? Math.round((done / total) * 100) : 0,
      platinum: trophiesDone === D.trophies.length
    };
  }

  /* ---------- Filtros e busca ---------- */
  function applyFilters() {
    document.querySelectorAll("[data-item]").forEach(function (li) {
      var show = true;
      if (filter === "pending" && li.dataset.done === "1") show = false;
      if (filter === "done" && li.dataset.done !== "1") show = false;
      if (filter === "missable" && li.dataset.missable !== "1") show = false;
      if (query && li.dataset.search.indexOf(query) === -1) show = false;
      li.classList.toggle("hidden-by-filter", !show);
    });
    document.querySelectorAll("[data-card]").forEach(function (card) {
      var show = true;
      var items = card.querySelectorAll("[data-item]");
      if (filter === "missable" && card.dataset.missable !== "1" &&
          !card.querySelector('[data-item][data-missable="1"]:not(.hidden-by-filter)')) show = false;
      if ((filter === "pending" || filter === "done") && items.length &&
          !card.querySelector("[data-item]:not(.hidden-by-filter)")) show = false;
      if ((filter === "pending" || filter === "done") && !items.length && card.dataset.done !== undefined) {
        if (filter === "pending" && card.dataset.done === "1") show = false;
        if (filter === "done" && card.dataset.done !== "1") show = false;
      }
      if (query && card.dataset.search.indexOf(query) === -1 &&
          !card.querySelector("[data-item]:not(.hidden-by-filter)")) show = false;
      card.classList.toggle("hidden-by-filter", !show);
    });
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("change", function (ev) {
    var box = ev.target.closest("[data-check]");
    if (!box) return;
    var id = box.dataset.check;
    if (box.checked) state.checked[id] = true; else delete state.checked[id];
    var label = box.closest("label").querySelector(".txt").textContent.trim().slice(0, 90);
    state.history.unshift((box.checked ? "Concluiu: " : "Desmarcou: ") + label);
    state.history = state.history.slice(0, 30);
    save();
    document.querySelectorAll('[data-check="' + id + '"]').forEach(function (other) {
      other.checked = box.checked;
      var li = other.closest("[data-item]");
      if (li) { li.dataset.done = box.checked ? "1" : "0"; li.classList.toggle("done", box.checked); }
    });
    D.regions.forEach(function (r) {
      var el = document.querySelector('[data-region-progress="' + r.id + '"]');
      if (el) el.textContent = r.items.filter(function (i) { return state.checked[i.id]; }).length + "/" + r.items.length;
    });
    renderHero(); renderDashboard(); applyFilters();
    var s = stats();
    if (s.platinum && !platinumShown) {
      platinumShown = true;
      document.getElementById("platinumOverlay").hidden = false;
    }
    if (!s.platinum) platinumShown = false;
  });
  document.querySelectorAll(".filters button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".filters button").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      filter = btn.dataset.filter;
      applyFilters();
    });
  });
  document.getElementById("search").addEventListener("input", function (ev) {
    query = ev.target.value.trim().toLowerCase();
    applyFilters();
  });
  document.getElementById("spoilerToggle").addEventListener("change", function (ev) {
    if (ev.target.checked &&
        !window.confirm("Revelar spoilers? Isso mostra nomes de chefes finais e requisitos dos finais.")) {
      ev.target.checked = false; return;
    }
    document.body.classList.toggle("show-spoilers", ev.target.checked);
  });
  document.getElementById("exportBtn").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify({ app: "pbz-platina-ps5", version: 1, exportedAt: new Date().toISOString(), state: state }, null, 2)],
      { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "phantom-blade-zero-platina-backup.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  document.getElementById("importFile").addEventListener("change", function (ev) {
    var file = ev.target.files[0];
    if (!file) return;
    file.text().then(function (text) {
      var data = JSON.parse(text);
      var imported = data.state || data;
      if (!imported || typeof imported.checked !== "object") throw new Error("formato");
      state = { checked: imported.checked || {}, history: imported.history || [] };
      save(); renderAll();
      window.alert("Backup importado. Progresso restaurado.");
    }).catch(function () { window.alert("Arquivo inválido: não consegui importar esse backup."); });
    ev.target.value = "";
  });
  document.getElementById("printBtn").addEventListener("click", function () { window.print(); });
  document.getElementById("resetBtn").addEventListener("click", function () {
    if (!window.confirm("Zerar todo o progresso marcado neste navegador? Isso não tem volta sem backup.")) return;
    state = { checked: {}, history: [] };
    save(); renderAll();
  });
  document.getElementById("overlayClose").addEventListener("click", function () {
    document.getElementById("platinumOverlay").hidden = true;
  });

  renderAll();
})();
