(() => {
  "use strict";

  const P = window.PARTY;
  const SB = window.SUPABASE || {};
  let GIFTS = window.GIFTS || [];
  const demo = !(SB.url && SB.anonKey);

  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;   // sempre textContent: nome digitado por convidado nunca vira HTML
    return n;
  };
  const pad = (n) => String(n).padStart(2, "0");

  // ---------- guardado só no navegador de quem está vendo ----------
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignora */ } }
  };

  // ---------- toast ----------
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
  }

  // =====================================================
  //  Backend: Supabase via fetch (sem biblioteca) ou DEMO
  // =====================================================
  function supaApi() {
    const base = SB.url.replace(/\/+$/, "") + "/rest/v1";
    const headers = { apikey: SB.anonKey, Authorization: "Bearer " + SB.anonKey, "Content-Type": "application/json" };
    async function req(path, opts = {}) {
      const r = await fetch(base + path, { ...opts, headers: { ...headers, ...(opts.headers || {}) } });
      if (!r.ok) throw new Error(r.status + " " + (await r.text()));
      const t = await r.text();
      return t ? JSON.parse(t) : null;
    }
    const rpc = (fn, args) => req("/rpc/" + fn, { method: "POST", body: JSON.stringify(args) });
    return {
      listRsvps: () => req("/rsvps?select=name,going&order=created_at.asc"),
      saveRsvp: (name, going) => rpc("save_rsvp", { p_name: name, p_going: going }),
      listGifts: () => req("/gifts?select=id,cat,store,url,title,price,img,taken&order=pos.asc,id.asc"),      claim: (id) => rpc("claim_gift", { p_id: id }),
      release: (id) => rpc("release_gift", { p_id: id })
    };
  }

  function demoApi() {
    const seed = [{ name: "Maria", going: true }, { name: "João", going: true }, { name: "Ana", going: false }];
    const rs = () => ls.get("pudim_demo_rsvps", seed);
    const tk = () => ls.get("pudim_demo_taken", []);
    return {
      async listRsvps() { return rs(); },
      async saveRsvp(name, going) {
        const l = rs().filter((r) => r.name.toLowerCase() !== name.toLowerCase());
        l.push({ name, going });
        ls.set("pudim_demo_rsvps", l);
      },
      async listGifts() { const t = tk(); return (window.GIFTS || []).map((g) => ({ ...g, taken: t.includes(g.id) })); },      async claim(id) {
        const t = tk();
        if (t.includes(id)) return false;
        t.push(id); ls.set("pudim_demo_taken", t);
        return true;
      },
      async release(id) { ls.set("pudim_demo_taken", tk().filter((x) => x !== id)); }
    };
  }

  const api = demo ? demoApi() : supaApi();
  if (demo) $("#demoBanner").hidden = false;

  // =====================================================
  //  Cabeçalho, info, calendário, contagem
  // =====================================================
  const [Y, M, D] = P.dataISO.split("-").map(Number);
  const hasTime = /^\d{2}:\d{2}$/.test(P.horaInicio || "");
  const hasEnd = /^\d{2}:\d{2}$/.test(P.horaFim || "");
  const startDate = new Date(`${P.dataISO}T${hasTime ? P.horaInicio : "00:00"}:00${P.fusoOffset}`);
  let endDate;
  if (hasTime) {
    endDate = hasEnd ? new Date(`${P.dataISO}T${P.horaFim}:00${P.fusoOffset}`) : new Date(startDate.getTime() + 3 * 3600e3);
    if (endDate <= startDate) endDate = new Date(startDate.getTime() + 3 * 3600e3);
  } else {
    endDate = new Date(startDate.getTime() + 24 * 3600e3);
  }
  const eventTitle = P.nome ? `aniversário do ${P.nome}` : "birthday party";

  $("#logoTop").textContent = P.idade ? `${P.idade} YEARS` : (P.nome ? P.nome : "BDAY");
  $("#tagline").textContent = P.tagline || "";

  $("#meName").textContent = P.nome || "aniversariante";
  $("#meStatus").textContent = P.status || "";

  $("#footDate").textContent = `${pad(D)}/${pad(M)}`;
  document.title = `${eventTitle} 🍮`;

  (function renderInfo() {
    const weekday = new Date(Date.UTC(Y, M - 1, D)).toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" });
    const hora = hasTime ? P.horaInicio + (hasEnd ? " - " + P.horaFim : "") : "A DEFINIR";
    const local = P.endereco + (P.referencia ? ` (${P.referencia})` : "");
    const rows = [
      ["DATA:", `${pad(D)}/${pad(M)}/${Y} (${weekday})`],
      ["HORÁRIO:", hora],
      ["LOCAL:", local],
      ["COMIDA:", P.comida]
    ].filter((r) => r[1]);
    const box = $("#infoBox");
    rows.forEach(([k, v]) => {
      const row = el("div");
      row.append(el("dt", null, k), el("dd", null, v));
      box.append(row);
    });
  })();

  (function calendarLinks() {
    const enc = encodeURIComponent;
    let dates, icsStart, icsEnd;
    const ymd = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
    if (hasTime) {
      const hm = (s) => s.replace(":", "") + "00";
      const eh = hasEnd ? P.horaFim : `${pad(Math.min(Number(P.horaInicio.slice(0, 2)) + 3, 23))}:${P.horaInicio.slice(3)}`;
      dates = `${Y}${pad(M)}${pad(D)}T${hm(P.horaInicio)}/${Y}${pad(M)}${pad(D)}T${hm(eh)}`;
      const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      icsStart = `DTSTART:${z(startDate)}`;
      icsEnd = `DTEND:${z(endDate)}`;
    } else {
      const next = new Date(Date.UTC(Y, M - 1, D + 1));
      dates = `${ymd(new Date(Date.UTC(Y, M - 1, D)))}/${ymd(next)}`;
      icsStart = `DTSTART;VALUE=DATE:${ymd(new Date(Date.UTC(Y, M - 1, D)))}`;
      icsEnd = `DTEND;VALUE=DATE:${ymd(next)}`;
    }
    $("#btnGcal").href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${enc(eventTitle)}&dates=${dates}&ctz=America/Manaus&location=${enc(P.endereco)}&details=${enc(P.comida || "")}`;

    const esc = (s) => String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//festinha//PT", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      `UID:festinha-${P.dataISO}@pudim`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
      icsStart, icsEnd, `SUMMARY:${esc(eventTitle)}`, `LOCATION:${esc(P.endereco)}`, `DESCRIPTION:${esc(P.comida || "")}`,
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    $("#btnIcs").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  })();

  (function countdown() {
    const digits = $("#cdDigits"), label = $("#cdLabel");
    const set = (id, n) => { $(id).textContent = pad(n); };
    function tick() {
      const now = Date.now();
      if (now >= endDate.getTime()) {
        label.textContent = "";
        digits.replaceChildren(el("div", "lcd-msg", "A FESTA JÁ ROLOU 🍮"));
        clearInterval(timer);
        return;
      }
      if (now >= startDate.getTime()) {
        label.textContent = "";
        digits.replaceChildren(el("div", "lcd-msg", "A FESTA TÁ ROLANDO! 🎉"));
        return;
      }
      let s = Math.floor((startDate.getTime() - now) / 1000);
      set("#cdD", Math.floor(s / 86400)); s %= 86400;
      set("#cdH", Math.floor(s / 3600)); s %= 3600;
      set("#cdM", Math.floor(s / 60));
      set("#cdS", s % 60);
    }
    const timer = setInterval(tick, 1000);
    tick();
  })();

  // =====================================================
  //  Presença
  // =====================================================
  const cleanName = (s) => s.replace(/\s+/g, " ").trim().slice(0, 40);
  const nameInput = $("#rsvpName"), btnYes = $("#btnYes"), btnNo = $("#btnNo"), btnSend = $("#btnSend");
  let going = null;

  function refreshSendState() { btnSend.disabled = !(cleanName(nameInput.value) && going !== null); }
  function setGoing(v) {
    going = v;
    btnYes.setAttribute("aria-pressed", String(v === true));
    btnNo.setAttribute("aria-pressed", String(v === false));
    refreshSendState();
  }
  btnYes.addEventListener("click", () => setGoing(true));
  btnNo.addEventListener("click", () => setGoing(false));
  nameInput.addEventListener("input", refreshSendState);

  const saved = ls.get("pudim_me", null);
  if (saved && saved.name) { nameInput.value = saved.name; setGoing(saved.going); }

  $("#rsvpForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = cleanName(nameInput.value);
    if (!name || going === null) return;
    btnSend.disabled = true;
    try {
      await api.saveRsvp(name, going);
      ls.set("pudim_me", { name, going });
      toast(going ? "Presença confirmada! 🥳" : "Poxa, vamos sentir sua falta 😢");
      await refreshRsvps();
    } catch (err) {
      console.error(err);
      toast("Não consegui enviar. Tenta de novo? 🙏");
    } finally {
      refreshSendState();
    }
  });

  async function refreshRsvps() {
    let list;
    try { list = await api.listRsvps(); } catch (err) { console.error(err); return; }
    const fill = (ul, arr, cnt) => {
      ul.replaceChildren();
      if (!arr.length) ul.append(el("li", "none", "ninguém ainda…"));
      arr.forEach((r) => ul.append(el("li", null, r.name)));
      $(cnt).textContent = arr.length;
    };
    fill($("#listYes"), list.filter((r) => r.going), "#cntYes");
    fill($("#listNo"), list.filter((r) => !r.going), "#cntNo");
  }

  // =====================================================
  //  Presentes
  // =====================================================
  const CATS = [
    ["todos", "✨ Todos"], ["pompompurin", "🍮 Pompompurin"], ["livros", "📚 Livros"], ["arte", "🎨 Arte"], ["geral", "🎁 Geral"]
  ];
  const EMOJI = { pompompurin: "🍮", livros: "📖", arte: "🎨", geral: "🎁" };
  let filter = "todos";
  let taken = new Set();
  let mine = new Set(ls.get("pudim_mine", []));

  (P.dicas || []).forEach((d) => $("#dicas").append(el("li", null, d)));

  function renderChips() {
    const box = $("#chips");
    box.replaceChildren();
    CATS.forEach(([key, text]) => {
      if (key !== "todos" && !GIFTS.some((g) => g.cat === key)) return;
      const b = el("button", "chip", text);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(filter === key));
      b.addEventListener("click", () => { filter = key; renderChips(); renderGifts(); });
      box.append(b);
    });
  }

  function giftCard(g) {
    const isMine = mine.has(g.id);
    const isTaken = taken.has(g.id) && !isMine;   // escolhido por outra pessoa
    const card = el("article", "gift" + (isMine ? " mine" : "") + (isTaken ? " taken" : ""));
    
    const thumb = el("div", "thumb");
    if (g.img) {
      const img = el("img");
      img.src = g.img; img.alt = ""; img.loading = "lazy";
      img.addEventListener("error", () => { thumb.replaceChildren(document.createTextNode(EMOJI[g.cat] || "🎁")); });
      thumb.append(img);
    } else {
      thumb.textContent = EMOJI[g.cat] || "🎁";
    }
    card.append(thumb, el("span", "store", g.store || "Loja"));

    card.append(g.title ? el("h3", null, g.title) : el("h3", "untitled", "Ver detalhes na loja"));
    card.append(el("p", "price", g.price || ""));

    const link = el("a", "btn", "🔗 Ver na loja");
    link.href = g.url; link.target = "_blank"; link.rel = "noopener noreferrer";
    card.append(link);

    if (isMine) {
      card.append(el("div", "tag", "✔ Você vai dar esse!"));
      const undo = el("button", "btn", "Desfazer");
      undo.type = "button";
      undo.addEventListener("click", () => onRelease(g, undo));
      card.append(undo);
    } else if (isTaken) {
      const done = el("button", "btn", "🍮 Já escolhido");
      done.type = "button"; done.disabled = true;
      const stamp = el("img", "stamp");
      stamp.src = "img/pompompurin-reservado.png"; stamp.alt = "Presente já escolhido"; stamp.loading = "lazy";
      card.append(done, stamp);
    } else {  
      const go = el("button", "btn primary", "🎁 Vou dar esse!");
      go.type = "button";
      go.addEventListener("click", () => onClaim(g, go));
      card.append(go);
    }
    return card;
  }

  function renderGifts() {
    const grid = $("#giftGrid");
    const list = GIFTS.filter((g) => filter === "todos" || g.cat === filter);
    const free = list.filter((g) => !taken.has(g.id) || mine.has(g.id));   // disponíveis (e os meus) primeiro
    const gone = list.filter((g) => taken.has(g.id) && !mine.has(g.id));   // já escolhidos, apagadinhos no fim
    const visible = [...free, ...gone];
    grid.replaceChildren(...visible.map(giftCard));

    //$("#giftEmpty").hidden = visible.length > 0;
  }

  async function refreshGifts() {
    try {
      const rows = await api.listGifts();
      if (rows.length) { GIFTS = rows; renderChips(); }   // vazio = migração não rodou: segue com o gifts.js
      taken = new Set(rows.filter((r) => r.taken).map((r) => r.id));

      // se alguém desfez/limpou no banco, tira da minha lista também
      mine = new Set([...mine].filter((id) => taken.has(id)));
      ls.set("pudim_mine", [...mine]);
    } catch (err) {
      console.error(err);
      if (!$("#giftGrid").children.length) toast("Não consegui carregar a lista agora 😕");
    }
    renderGifts();
  }

  async function onClaim(g, btn) {
    btn.disabled = true;
    try {
      const ok = await api.claim(g.id);
      if (ok) {
        mine.add(g.id); ls.set("pudim_mine", [...mine]);
        toast("okie dokie! ficou apagadinho pros outros 🎁");
      } else {
        toast("ishhh, alguém escolheu esse já rs 😅");
      }
    } catch (err) {
      console.error(err);
      toast("deu pau aqui ao marcar, marque de novo gay plsss? 🙏");
    }
    await refreshGifts();
  }

  async function onRelease(g, btn) {
    btn.disabled = true;
    try {
      await api.release(g.id);
      mine.delete(g.id); ls.set("pudim_mine", [...mine]);
      toast("undone — o presente voltou pra lista");
    } catch (err) {
      console.error(err);
      toast("não consegui desfazer. tente de novo? 🙏");
    }
    await refreshGifts();
  }

  // ---------- purinzinhos sobem quando a pessoa chega no fim da página ----------
  const scene = $(".scene");
  if (scene) {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { scene.classList.add("in"); io.disconnect(); }
      }, { threshold: 0.2 });
      io.observe(scene);
    } else {
      scene.classList.add("in");
    }
  }

  // ---------- start ----------
  renderChips();
  renderGifts();
  refreshGifts();
  refreshRsvps();
  setInterval(() => { if (!document.hidden) { refreshGifts(); refreshRsvps(); } }, 45000);
})();
