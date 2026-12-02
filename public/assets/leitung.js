// Dashboard für Rektorat (ganzer Schulträger) und Schulleitung (eigene Schule):
// Reiter Erhebungen (mit eigenen Fragen pro Erhebung), Auswertung und Schulen/Zugänge.
(function () {
  'use strict';
  const { $, $$, esc, date, api, download, copyText, confirmButton } = UI;
  let ctx = null;          // { role, traeger, schools, rounds, vorgabe }
  let campaigns = [];
  let an = { src: '', compare: '', school: '', zyklus: '' };

  const isRektorat = () => ctx && ctx.role === 'traeger';
  const linkFor = (l) => `${location.origin}/t/${l.token}`;
  const byId = (id) => campaigns.find((c) => c.id === id);
  const linkById = (id) => campaigns.flatMap((c) => c.links.map((l) => ({ ...l, campaign: c }))).find((l) => l.id === id);
  const orgName = () => (isRektorat() ? ctx.traeger.name : (ctx.schools[0] ? ctx.schools[0].name : ''));
  // Absender in E-Mail-Vorlagen: Name der angemeldeten Person (falls erfasst) und Funktion
  function signature() {
    const u = window.StaffUser || {};
    const name = u.display_name && u.display_name !== u.username ? u.display_name + '\n' : '';
    return name + (isRektorat() ? 'Rektorat/Hauptschulleitung ' + ctx.traeger.name : 'Schulleitung ' + orgName());
  }

  /* ---------- Reiter mit eigener Adresse (Zurück-Knopf funktioniert) ----------
   * #erhebungen[/id] · #auswertung[/quelle] · #team. Alte Adresse #fragen/id führt zur Karte der Erhebung. */
  const TABS = ['erhebungen', 'auswertung', 'team'];
  let currentHash = location.hash, skipGuard = false;
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    let [tab, ...rest] = h.split('/');
    let id = rest.join('/');
    if (tab === 'fragen') { tab = 'erhebungen'; if (byId(id)) openQ = id; history.replaceState(null, '', '#erhebungen' + (id ? '/' + id : '')); }
    const name = TABS.includes(tab) ? tab : 'erhebungen';
    $$('.tabs a').forEach((a) => a.setAttribute('aria-current', a.dataset.tab === name ? 'page' : 'false'));
    TABS.forEach((t) => { $('#tab-' + t).hidden = t !== name; });
    currentHash = location.hash;
    if (name === 'erhebungen') {
      if (openQ && byId(id)) renderCampaigns();
      const card = id && document.getElementById('camp-' + id);
      if (card) { card.scrollIntoView({ block: 'start' }); return; }
    }
    if (name === 'auswertung') openAnalysis(id);
    if (name === 'team') loadTeam();
    window.scrollTo({ top: 0 });
  }
  // Ungespeicherte eigene Fragen: vor dem Verlassen nachfragen
  const leaveOk = () => !Block.isDirty() || confirm('Die eigenen Fragen haben ungespeicherte Änderungen. Ohne Speichern verlassen?');
  window.addEventListener('hashchange', () => {
    if (skipGuard) { skipGuard = false; return; }
    const stay = Block.isDirty() && !location.hash.startsWith('#erhebungen') && !leaveOk();
    if (stay) { skipGuard = true; location.hash = currentHash; return; }
    if (Block.isDirty() && !location.hash.startsWith('#erhebungen')) { Block.discard(); openQ = null; }
    route();
  });
  window.addEventListener('beforeunload', (e) => { if (Block.isDirty()) { e.preventDefault(); e.returnValue = ''; } });

  // Reihenfolge: offene vor geschlossenen, Vorgabe des AVS zuerst, dann neueste
  function sortCampaigns(list) {
    return list.slice().sort((a, b) => (a.status === 'open' ? 0 : 1) - (b.status === 'open' ? 0 : 1)
      || (a.round_id ? 0 : 1) - (b.round_id ? 0 : 1) || String(b.created_at).localeCompare(String(a.created_at)));
  }
  async function loadCampaigns() {
    campaigns = sortCampaigns(await api('GET', 'leitung/campaigns'));
    renderCampaigns();
    fillSelects();
    fillCreateForm();
  }

  /* ---------- Erhebungen ---------- */
  document.addEventListener('click', (e) => {
    $$('details[data-menu][open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  });
  let openQ = null;       // Erhebung, deren eigene Fragen aufgeklappt sind
  let pastOpen = false;
  let introOpen = false;  // Einleitung «Das können Sie hier tun» aufgeklappt   // Bereich «Frühere Erhebungen» aufgeklappt

  /* Schulhäuser einer Erhebung als Übersicht: eine Zeile pro Schulhaus mit Stand und Rücklauf.
   * Die URL selbst wird nicht angezeigt (niemand liest oder tippt sie); sie steckt in «Link kopieren»,
   * in den E-Mail-Vorlagen und beim QR-Code. Unter jeder Zeile liegt ein Bereich für die Vorlagen. */
  function quoteHTML(l) {
    if (!l.expected) return `<button class="btn quiet small" type="button" data-expected="${l.id}">Anzahl Lehrpersonen eintragen</button>`;
    const quote = Math.min(100, Math.round(100 * l.submitted / l.expected));
    return `<span class="q-line"><b>${quote} %</b> <span class="muted">von ${l.expected}</span> <button class="btn quiet small" type="button" data-expected="${l.id}" aria-label="Anzahl Lehrpersonen für ${esc(l.school_name)} ändern">ändern</button></span>
      <span class="bar" aria-hidden="true"><span style="width:${quote}%"></span></span>`;
  }
  // Rektorat: «E-Mail an die Schulleitung» zuerst, weil meist die Schulleitung den Link weitergibt
  function menuHTML(l, c) {
    const item = (attr, title, sub) => `<button class="menu-item" type="button" ${attr}="${l.id}"><b>${title}</b><span>${sub}</span></button>`;
    return `<details class="menu" data-menu>
        <summary class="btn quiet small">E-Mail oder QR-Code <span aria-hidden="true">▾</span></summary>
        <div class="menu-list">
          ${isRektorat() ? item('data-slmail', 'E-Mail an die Schulleitung', 'Sie leitet den Link an ihre Lehrpersonen weiter') : ''}
          ${item('data-mail', 'E-Mail an die Lehrpersonen', 'Fertiger Text mit Link, zum Anpassen')}
          ${c && c.due_date ? item('data-remind', 'Erinnerung an die Lehrpersonen', 'Einige Tage vor dem Zieldatum verschicken') : ''}
          ${item('data-qr', 'QR-Code', 'Zum Ausdrucken oder für eine Präsentation')}
        </div></details>`;
  }
  function schoolsTable(c) {
    const open = c.status === 'open';
    const cols = open ? 5 : 4;
    const rows = c.links.map((l) => `
      <tr class="s-row" data-link="${l.id}">
        <th scope="row">${esc(l.school_name)}</th>
        <td class="num" data-label="Abgeschlossen">${l.submitted}</td>
        <td class="num" data-label="In Bearbeitung">${l.drafts}</td>
        <td class="quote" data-label="Rücklauf" data-quote="${l.id}">${quoteHTML(l)}</td>
        ${open ? `<td class="act"><button class="btn ${c.links.length === 1 ? '' : 'secondary '}small" type="button" data-copy="${l.id}" aria-label="Teilnahmelink kopieren: ${esc(l.school_name)}">Teilnahmelink kopieren</button>${menuHTML(l, c)}</td>` : ''}
      </tr>
      ${l.expected && l.submitted + l.drafts > l.expected ? `<tr class="s-note"><td colspan="${cols}"><p class="box box--warning small" role="note">Über diesen Link wurden mehr Teilnahmen gestartet (${l.submitted + l.drafts}), als Lehrpersonen erwartet werden (${l.expected}). Möglicherweise wurde der Link über die eigenen Lehrpersonen hinaus weitergegeben. Bei Bedarf die Anzahl anpassen oder die Erhebung schliessen und neu eröffnen.</p></td></tr>` : ''}
      ${open ? `<tr class="s-share"><td colspan="${cols}"><div class="share" data-share="${l.id}" hidden></div></td></tr>` : ''}`).join('');
    return `<table class="schools">
      <caption class="sr-only">Schulhäuser dieser Erhebung</caption>
      <thead><tr><th scope="col">Schulhaus</th><th scope="col" class="num">Abgeschlossen</th><th scope="col" class="num">In Bearbeitung</th><th scope="col">Rücklauf</th>${open ? '<th scope="col"><span class="sr-only">Link weitergeben</span></th>' : ''}</tr></thead>
      <tbody>${rows}</tbody>
      ${c.links.length > 1 ? `<tfoot><tr class="s-total"><th scope="row">Total <span class="muted">· ${c.links.length} Schulhäuser</span></th><td class="num" data-label="Abgeschlossen">${c.submitted}</td><td class="num" data-label="In Bearbeitung">${c.drafts}</td><td></td>${open ? '<td></td>' : ''}</tr></tfoot>` : ''}</table>`;
  }

  // Schulhäuser des Trägers, die noch in eine laufende Erhebung aufgenommen werden können
  function missingSchools(c) {
    if (!isRektorat() || c.status !== 'open' || !c.manageable || !c.byTraeger) return []; // Erhebungen einer Schulleitung bleiben bei ihrer Schule
    const inCamp = new Set(c.links.map((l) => l.school_id));
    if (c.round_id) { const inRound = schoolsInRound(c.round_id); return ctx.schools.filter((s) => !inCamp.has(s.id) && !inRound.has(s.id)); }
    const ready = readyForOwn();
    return ctx.schools.filter((s) => !inCamp.has(s.id) && ready.has(s.id));
  }
  const schoolsInRound = (rid) => new Set(campaigns.filter((c) => c.round_id === rid).flatMap((c) => c.links.map((l) => l.school_id)));
  // Eigene Erhebung erst nach der Vorgabe: Schulhaus hat an der aktuellen Vorgabe teilgenommen, und diese Erhebung ist abgeschlossen
  // (gleiche Regel prüft der Server)
  const readyForOwn = () => new Set(ctx.vorgabe ? campaigns.filter((c) => c.round_id === ctx.vorgabe && c.status === 'closed').flatMap((c) => c.links.map((l) => l.school_id)) : []);
  const vorgabeTitle = () => (ctx.rounds.find((r) => r.id === ctx.vorgabe) || {}).title || 'Vorgabe AVS';

  function dueHTML(c) {
    if (c.status !== 'open') return '';
    if (!c.due_date) return c.manageable ? ` · <button class="btn quiet small" type="button" data-due="${c.id}">Zieldatum setzen</button>` : '';
    const past = UI.duePast(c.due_date);
    return ` · <span class="due ${past ? 'past' : ''}">Ausfüllen bis ${esc(UI.dueShort(c.due_date))}${past ? ' (vorbei)' : ''}</span>${c.manageable ? ` <button class="btn quiet small" type="button" data-due="${c.id}">ändern</button>` : ''}`;
  }

  function cardHTML(c) {
    const n = Block.count(c);
    // «durch …» nur, wenn die Erhebung nicht von der angemeldeten Ebene selbst stammt
    const who = c.byTraeger ? (isRektorat() ? '' : ' durch Rektorat/Hauptschulleitung') : ` durch Schulleitung ${esc(c.owner_school_name || '')}`;
    const missing = missingSchools(c);
    const early = c.status === 'open' && c.manageable !== false && !c.submitted; // Fragen sind noch änderbar
    const qState = !c.manageable ? 'legt Rektorat/Hauptschulleitung fest' : c.submitted > 0 ? 'nicht mehr änderbar (bereits Teilnahmen)' : 'änderbar bis zur ersten Teilnahme';
    return `<article class="camp-card ${c.status}" id="camp-${c.id}" data-id="${c.id}">
      <div class="camp-head"><span class="row" style="gap:10px"><h3>${esc(c.title)}</h3>${c.round_id ? `<span class="status round">Vorgabe AVS</span>` : ''}</span>
        <span class="status ${c.status}">${c.status === 'open' ? 'offen' : 'geschlossen'}</span></div>
      <div class="camp-meta" data-meta="${c.id}">Eröffnet am ${date(c.created_at)}${who}${c.closed_at ? ' · geschlossen am ' + date(c.closed_at) : ''}${dueHTML(c)}</div>
      ${n || early ? `<details class="camp-questions${!n && early ? ' prompt' : ''}" data-q="${c.id}" ${openQ === c.id ? 'open' : ''}>
        ${!n && early
          // Noch keine Fragen und noch änderbar: auffälliger, weil es nur vor der ersten abgeschlossenen Teilnahme geht
          ? `<summary><span class="cq-prompt"><b>Eigene Fragen</b> <span class="muted small">(freiwillig)</span>
              <span class="small muted cq-prompt-sub">Nur möglich, bevor die erste Lehrperson abschliesst, also am besten vor dem Verteilen der Links.</span></span>
              <span class="btn secondary small cq-prompt-btn">Eigene Fragen hinzufügen</span></summary>`
          : `<summary>Eigene Fragen <span class="muted small">· ${n ? n + (n === 1 ? ' Frage' : ' Fragen') : 'keine'} · ${qState}</span></summary>`}
        <div class="q-box" id="q-box-${c.id}"></div>
      </details>` : ''}
      ${schoolsTable(c)}
      ${missing.length ? `<div class="add-school" data-addschool="${c.id}"><button class="btn quiet small" type="button" data-addopen="${c.id}">Schulhaus aufnehmen</button>
        <span class="small muted">${missing.length === 1 ? esc(missing[0].name) + ' ist' : missing.length + ' Schulhäuser sind'} noch nicht dabei.</span></div>` : ''}
      <div class="camp-actions">
        <a class="btn" href="#auswertung/c:${c.id}">Auswertung ansehen</a>
        ${c.manageable ? `<span class="confirm camp-close" data-toggle="${c.id}"></span>` : ''}
      </div>
    </article>`;
  }

  /* Erste Schritte (Rektorat ohne Erhebung): kurze Standanzeige, der Weg führt über den Assistenten.
   * Die Checkliste ist die Rückfallebene für alle, die den Assistenten abbrechen oder einzeln nacharbeiten. */
  async function renderSteps() {
    const box = $('#start-steps');
    if (campaigns.length || !isRektorat()) { box.innerHTML = ''; $('#camp-intro').hidden = false; return; }
    $('#camp-intro').hidden = true;
    let t = null;
    try { t = await api('GET', 'leitung/team'); } catch { /* ohne Zahlen weiter */ }
    const n = ctx.schools.length;
    const mitLeitung = t ? ctx.schools.filter((s) => t.users.some((u) => u.role === 'leitung' && u.school_id === s.id) || t.invites.some((i) => i.role === 'leitung' && i.school_id === s.id)).length : 0;
    // Jede Zeile sagt, was zu tun ist und was daraus folgt – nicht nur den Stand
    const schritte = [
      { fertig: n > 0, titel: 'Rahmen festlegen',
        was: 'Getrennt pro Schulhaus oder gesamt für den ganzen Schulträger. Diese Entscheidung kommt zuerst.',
        stand: n ? 'getrennt pro Schulhaus' : 'noch offen' },
      { fertig: n > 0, titel: 'Schulhäuser erfassen',
        was: 'Namen eintragen. Jedes Schulhaus erhält einen eigenen Teilnahmelink und eine eigene Auswertung. Entfällt bei einer Gesamterhebung.',
        stand: n ? ctx.schools.map((x) => esc(x.name)).join(', ') : 'noch keine erfasst' },
      { fertig: n > 0 && mitLeitung === n, titel: 'Zugänge für die Schulleitungen',
        was: 'Freiwillig. Mit eigenem Zugang verteilt die Schulleitung den Link selbst und sieht die Auswertung ihres Schulhauses. Dafür brauchen Sie deren E-Mail-Adressen.',
        stand: !n ? 'nach den Schulhäusern' : `${mitLeitung} von ${n} ${n === 1 ? 'Schulhaus' : 'Schulhäusern'}` },
      { fertig: false, titel: 'Erhebung eröffnen',
        was: 'Danach finden Sie die Teilnahmelinks für die Lehrpersonen bei der Erhebung.', stand: 'noch nicht eröffnet' },
    ];
    const jetzt = schritte.findIndex((x) => !x.fertig);
    const zeile = (x, i) =>
      `<li class="${x.fertig ? 'done' : ''}${i === jetzt ? ' now' : ''}"><span class="ck" aria-hidden="true">${x.fertig ? '✓' : i + 1}</span>
        <span><b>${x.titel}</b>${i === jetzt ? ' <span class="now-tag">jetzt</span>' : ''}
          <span class="st">${x.was}</span><span class="st stand">Stand: ${x.stand}</span></span></li>`;
    box.innerHTML = `<section class="panel first-steps stack" style="gap:16px" aria-labelledby="h-steps">
      <div class="stack" style="gap:6px">
        <p class="eyebrow">Schritt ${jetzt + 1} von ${schritte.length}</p>
        <h3 id="h-steps">Selbsteinschätzung einrichten</h3>
        <p style="max-width:74ch">Zuerst entscheiden Sie, ob jedes Schulhaus eine eigene Auswertung erhalten soll oder ob Sie alle Lehrpersonen gemeinsam auswerten.
          Danach führt Sie der Assistent Schritt für Schritt bis zur eröffneten Erhebung.</p></div>
      <ul class="ck-list">${schritte.map(zeile).join('')}</ul>
      <div class="row" style="gap:14px;align-items:center">
        <button class="btn" type="button" id="btn-wizard">Jetzt einrichten</button>
        <span class="small muted">Dauert etwa zwei Minuten. Abbrechen ist jederzeit möglich, Erfasstes bleibt erhalten.</span>
      </div>
    </section>`;
    $('#btn-wizard').addEventListener('click', () => Wizard.open({
      schools: () => ctx.schools.map((s) => ({ ...s, hatLeitung: !!t && (t.users.some((u) => u.role === 'leitung' && u.school_id === s.id) || t.invites.some((i) => i.role === 'leitung' && i.school_id === s.id)) })),
      traegerName: () => ctx.traeger.name,
      vorgabe: () => ctx.rounds.find((r) => r.active) || null,
      refresh: async () => { await refreshCtx(); try { t = await api('GET', 'leitung/team'); } catch { /* ohne Zahlen weiter */ } },
      reload: () => loadCampaigns(),
      from: () => signature(),
    }));
  }

  // Läuft bereits eine Erhebung, soll das Formular nicht zu einer zweiten verleiten
  function setCreateHint(openCount) {
    const sum = $('#create-sum');
    if (sum) sum.innerHTML = openCount
      ? '<b>Weitere Erhebung eröffnen</b> <span class="small muted">· nur für einen anderen Zeitpunkt oder Zweck</span>'
      : `<b>Neue Erhebung eröffnen</b>${isRektorat() && !campaigns.length ? ' <span class="small muted">· statt mit «Jetzt einrichten»</span>' : ''}`;
    const el = $('#create-hint');
    if (!el) return;
    el.hidden = !openCount;
    if (openCount) {
      el.textContent = openCount === 1
        ? 'Eine Erhebung läuft bereits. Eine zusätzliche brauchen Sie nur, wenn Sie zu einem anderen Zeitpunkt oder zu einem anderen Zweck erheben möchten. Für weitere Schulhäuser genügt «Schulhaus aufnehmen» in der laufenden Erhebung.'
        : `Es laufen bereits ${openCount} Erhebungen. Eine zusätzliche brauchen Sie nur, wenn Sie zu einem anderen Zeitpunkt oder zu einem anderen Zweck erheben möchten.`;
    }
  }

  function renderCampaigns() {
    const list = $('#camp-list');
    renderSteps();
    if (!campaigns.length) {
      // Beim Rektorat führt der Assistent. Die Schulleitung soll nicht vorschnell selbst eröffnen: Meist eröffnet das Rektorat
      // für alle Schulhäuser, und an der Vorgabe des AVS nimmt jedes Schulhaus nur einmal teil. Das Formular bleibt darum zu.
      $('#create-box').open = false;
      setCreateHint(0);
      list.innerHTML = isRektorat() ? '' : `<p class="muted" style="max-width:74ch">Für Ihr Schulhaus läuft noch keine Erhebung. Eröffnet Rektorat bzw. Hauptschulleitung eine, erscheint sie hier mit dem Link für Ihre Lehrpersonen. Fragen Sie dort nach, bevor Sie selbst eine eröffnen: An der Vorgabe des AVS nimmt jedes Schulhaus nur einmal teil.</p>`;
      return;
    }
    const open = campaigns.filter((c) => c.status === 'open');
    setCreateHint(open.length);
    const past = campaigns.filter((c) => c.status !== 'open');
    if (openQ && !byId(openQ)) openQ = null;
    if (openQ && past.some((c) => c.id === openQ)) pastOpen = true;
    list.innerHTML = (open.length ? open.map(cardHTML).join('') : `<p class="muted">Zurzeit ist keine Erhebung offen. Unten mit «Neue Erhebung eröffnen» eine neue beginnen.</p>`) +
      (past.length ? `<details class="past" id="past-box" ${pastOpen || !open.length ? 'open' : ''}><summary>Frühere Erhebungen (${past.length})</summary>
        <div class="stack">${past.map(cardHTML).join('')}</div></details>` : '');
    const pb = $('#past-box');
    if (pb) pb.addEventListener('toggle', () => { pastOpen = pb.open; });

    $$('[data-copy]').forEach((b) => b.addEventListener('click', () => copyText(linkFor(linkById(b.dataset.copy)), b, `Teilnahmelink für ${linkById(b.dataset.copy).school_name} kopiert`)));
    // Menü «E-Mail oder QR-Code»: höchstens eines offen, schliesst nach der Auswahl
    $$('details[data-menu]').forEach((d) => {
      d.addEventListener('toggle', () => { if (d.open) $$('details[data-menu][open]').forEach((x) => { if (x !== d) x.open = false; }); });
      d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); } });
      d.querySelectorAll('.menu-item').forEach((b) => b.addEventListener('click', () => { d.open = false; }));
    });
    $$('[data-mail]').forEach((b) => b.addEventListener('click', () => showMail(linkById(b.dataset.mail))));
    $$('[data-remind]').forEach((b) => b.addEventListener('click', () => showReminder(linkById(b.dataset.remind))));
    $$('[data-slmail]').forEach((b) => b.addEventListener('click', () => showLeaderMail(linkById(b.dataset.slmail))));
    $$('[data-qr]').forEach((b) => b.addEventListener('click', () => showQR(linkById(b.dataset.qr))));
    $$('[data-expected]').forEach((b) => b.addEventListener('click', () => editExpected(linkById(b.dataset.expected))));
    $$('[data-due]').forEach((b) => b.addEventListener('click', () => editDue(byId(b.dataset.due))));
    $$('[data-addopen]').forEach((b) => b.addEventListener('click', () => addSchool(byId(b.dataset.addopen))));
    $$('[data-toggle]').forEach((el) => {
      const c = byId(el.dataset.toggle);
      if (c.status === 'open') {
        const q = c.drafts > 0
          ? `Erhebung schliessen? ${c.drafts} Person${c.drafts === 1 ? ' ist' : 'en sind'} noch in Bearbeitung und ${c.drafts === 1 ? 'kann' : 'können'} danach nicht mehr abschliessen.`
          : 'Erhebung schliessen? Danach sind keine neuen Teilnahmen mehr möglich.';
        confirmButton(el, 'Erhebung schliessen', q, 'Ja, schliessen', () => toggle(c, 'closed'), 'btn quiet');
      } else {
        el.innerHTML = '<button class="btn quiet" type="button">Wieder öffnen</button>';
        el.firstChild.addEventListener('click', () => toggle(c, 'open'));
      }
    });
    // Eigene Fragen: immer nur ein Editor offen; ungespeicherte Änderungen nur nach Rückfrage verwerfen
    $$('details.camp-questions > summary').forEach((sm) => sm.addEventListener('click', (e) => {
      e.preventDefault();
      const d = sm.parentElement, id = d.dataset.q;
      if (d.open) {
        if (Block.currentId() === id && !leaveOk()) return;
        if (Block.currentId() === id) Block.discard();
        d.open = false; openQ = null;
        return;
      }
      if (Block.currentId() && Block.currentId() !== id && !leaveOk()) return;
      if (Block.currentId() !== id) Block.discard();
      $$('details.camp-questions[open]').forEach((x) => { x.open = false; });
      openQ = id; d.open = true;
      mountQuestions(id);
    }));
    if (openQ) mountQuestions(openQ);
  }
  function mountQuestions(id, msg) {
    const box = $('#q-box-' + id);
    if (!box) return;
    Block.open(id, { box, campaigns: () => campaigns,
      reload: async (cid, m) => { openQ = cid; await loadCampaigns(); const b = $(`#q-box-${cid} #ed-msg`); if (b) { b.className = 'small ok'; b.textContent = m; } } });
    if (msg) { const b = box.querySelector('#ed-msg'); if (b) { b.className = 'small ok'; b.textContent = msg; } }
  }
  async function toggle(c, status) { await api('PATCH', 'leitung/campaigns/' + c.id, { status }); loadCampaigns(); }

  function editExpected(l) {
    const box = $(`[data-quote="${l.id}"]`);
    box.innerHTML = `<span class="inline-edit"><label class="small" for="exp-${l.id}">Anzahl Lehrpersonen</label>
      <input type="text" inputmode="numeric" id="exp-${l.id}" value="${l.expected || ''}">
      <button class="btn secondary small" type="button">Speichern</button><span class="error small"></span></span>`;
    const inp = box.querySelector('input');
    inp.focus();
    const saveIt = async () => {
      try { await api('PATCH', 'leitung/links/' + l.id, { expected: inp.value.trim() || null }); loadCampaigns(); }
      catch (err) { box.querySelector('.error').textContent = err.message; }
    };
    box.querySelector('button').addEventListener('click', saveIt);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveIt(); } });
  }

  function editDue(c) {
    const meta = $(`[data-meta="${c.id}"]`);
    meta.innerHTML = `<span class="inline-edit"><label class="small" for="due-${c.id}">Ausfüllen bis</label>
      <input type="date" id="due-${c.id}" value="${esc(c.due_date || '')}" style="width:auto">
      <button class="btn secondary small" type="button" data-s>Speichern</button>
      ${c.due_date ? '<button class="btn quiet small" type="button" data-r>Kein Zieldatum</button>' : ''}
      <button class="btn quiet small" type="button" data-c>Abbrechen</button><span class="error small"></span></span>`;
    const inp = meta.querySelector('input');
    inp.focus();
    const put = async (v) => {
      try { await api('PATCH', 'leitung/campaigns/' + c.id, { dueDate: v }); loadCampaigns(); }
      catch (err) { meta.querySelector('.error').textContent = err.message; }
    };
    meta.querySelector('[data-s]').addEventListener('click', () => put(inp.value || null));
    const r = meta.querySelector('[data-r]'); if (r) r.addEventListener('click', () => put(null));
    meta.querySelector('[data-c]').addEventListener('click', renderCampaigns);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); put(inp.value || null); } });
  }

  function addSchool(c) {
    const box = $(`[data-addschool="${c.id}"]`);
    const miss = missingSchools(c);
    box.innerHTML = `<label class="small" for="add-${c.id}"><b>Schulhaus aufnehmen</b></label>
      <select id="add-${c.id}" style="width:auto">${miss.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
      <button class="btn secondary small" type="button" data-s>Aufnehmen</button><button class="btn quiet small" type="button" data-c>Abbrechen</button>
      <span class="small muted">Das Schulhaus erhält einen eigenen Link für diese Erhebung.</span><span class="error small"></span>`;
    box.querySelector('[data-s]').addEventListener('click', async () => {
      try { await api('POST', `leitung/campaigns/${c.id}/links`, { schoolId: box.querySelector('select').value }); loadCampaigns(); }
      catch (err) { box.querySelector('.error').textContent = err.message; }
    });
    box.querySelector('[data-c]').addEventListener('click', renderCampaigns);
  }

  /* ---------- E-Mail-Vorlagen der Mailkette (Entscheid 2.12.2026, docs/mailkette.md) ----------
   * Ab Rektorat/Hauptschulleitung per du, Lehrpersonen als Gruppe. Die Knöpfe heissen in den Texten genau wie im Tool. */
  const kantonal = (c) => !!c.round_id;
  const gruss = () => `Liebe Grüsse\n${signature()}`;
  // Mail 4: an die Lehrpersonen. forward = Weiterleitungsteil in Mail 3: Fragen an die eigene Schulleitung, ohne Unterschrift
  const mailSubject = (l) => UI.betreff(l.campaign.due_date ? `Bitte bis ${UI.dueShort(l.campaign.due_date)} ausfüllen` : 'Bitte ausfüllen');
  function mailText(l, forward) {
    const c = l.campaign;
    const intro = kantonal(c)
      ? `Unsere Schule nimmt an der kantonalen Erhebung «${UI.PRODUKT}» teil.`
      : `Unsere Schule führt die Erhebung «${c.title}» durch, eine Selbsteinschätzung zu «${UI.PRODUKT}». Es ist eine eigene Erhebung unserer Schule, nicht die kantonale Erhebung des AVS. Die Ergebnisse sehen nur wir.`;
    const bis = c.due_date ? `Bitte bis ${UI.dueLong(c.due_date)} ausfüllen. ` : '';
    return `Liebe Lehrpersonen

${intro} Ihr schätzt ein, wie ihr digitale Technologien im Unterricht und im Berufsalltag einsetzt. Die Ergebnisse helfen uns, passende Weiterbildungen zu planen. Es ist keine Beurteilung.

So geht es (etwa 20 Minuten, am besten am Computer):

1. Link öffnen: ${linkFor(l)}
2. Zyklus angeben und auf «Selbsteinschätzung starten» klicken.
3. Persönlichen Code sichern. Das Tool erzeugt ihn automatisch, ein Login oder Passwort braucht es nicht.
4. Fragebogen ausfüllen. Die Antworten werden laufend gespeichert, ihr könnt jederzeit unterbrechen. Zum Weitermachen öffnet ihr denselben Link, klickt auf «Weiter mit Code» und gebt euren Code ein. Ohne Code geht es nicht weiter.

Am Schluss seht ihr euer persönliches Kompetenzprofil mit euren Stärken, euren Entwicklungsfeldern und passenden Weiterbildungsthemen.

Die Teilnahme ist anonym. Schulleitung und Rektorat/Hauptschulleitung sehen nur zusammengefasste Ergebnisse, keine einzelnen Profile.

${bis}${forward ? 'Bei Fragen meldet euch bei eurer Schulleitung.' : 'Bei Fragen meldet euch bei mir.'}
Antworten auf häufige Fragen: ${location.origin}/hilfe${forward ? '' : '\n\n' + gruss()}`;
  }
  // Mail 7: Erinnerung an die Lehrpersonen. Die Teilnahme ist anonym, darum an alle, mit allen drei Fällen.
  const reminderSubject = (l) => UI.betreff(`Erinnerung, bitte bis ${UI.dueShort(l.campaign.due_date)} ausfüllen`);
  function reminderText(l) {
    const c = l.campaign;
    const bis = UI.dueLong(c.due_date);
    const intro = kantonal(c)
      ? `Die Selbsteinschätzung «${UI.PRODUKT}» läuft noch bis ${bis}.`
      : `Unsere Schule führt die Erhebung «${c.title}» durch, eine eigene Erhebung unserer Schule und nicht die kantonale Erhebung des AVS. Sie läuft noch bis ${bis}.`;
    return `Liebe Lehrpersonen

${intro} Herzlichen Dank allen, die bereits teilgenommen haben. Für euch ist damit alles erledigt.

Falls ihr noch nicht begonnen habt, öffnet bitte den folgenden Link, gebt euren Zyklus an und klickt auf «Selbsteinschätzung starten»:
${linkFor(l)}

Falls ihr schon angefangen habt, öffnet ihr denselben Link, klickt auf «Weiter mit Code» und gebt euren persönlichen Code ein. Ist der Code nicht mehr auffindbar, beginnt ihr am besten einfach neu.

Das Ausfüllen dauert etwa 20 Minuten, und die Teilnahme ist anonym. Bei Fragen meldet euch bei mir.

${gruss()}`;
  }
  function sharePanel(l) {
    $$('[data-share]').forEach((p) => { if (p.dataset.share !== l.id) p.hidden = true; });
    const p = $(`[data-share="${l.id}"]`);
    p.hidden = false;
    return p;
  }
  /* Vorlage mit Feldern An/Betreff/Text; «Im E-Mail-Programm öffnen» als Hauptaktion. */
  function mailPanel(p, key, o) {
    p.innerHTML = `<div class="row" style="justify-content:space-between"><h4 style="margin:0">${o.heading}</h4><button class="btn quiet small" type="button" data-close>Schliessen</button></div>
      ${o.note ? `<p class="small muted">${o.note}</p>` : ''}
      ${o.to !== undefined ? `<div class="field"><label for="${key}-to" class="small">An</label><input type="text" id="${key}-to" value="${esc(o.to)}" placeholder="${esc(o.toPlaceholder || '')}"></div>` : ''}
      <div class="field"><label for="${key}-subj" class="small">Betreff</label><input type="text" id="${key}-subj" value="${esc(o.subject)}"></div>
      <div class="field"><label for="${key}-body" class="small">Text</label><textarea id="${key}-body">${esc(o.body)}</textarea></div>
      <div class="row"><a class="btn" data-mailto href="#">Im E-Mail-Programm öffnen</a><button class="btn quiet" type="button" data-copytext>Text kopieren</button></div>`;
    const upd = () => {
      const toEl = $(`#${key}-to`);
      const rcpt = toEl ? toEl.value.split(/[,;\s]+/).filter(Boolean).map((a) => a.replace(/[?&#%]/g, encodeURIComponent)).join(',') : '';
      p.querySelector('[data-mailto]').href = 'mailto:' + rcpt + '?subject=' + encodeURIComponent($(`#${key}-subj`).value) + '&body=' + encodeURIComponent($(`#${key}-body`).value);
    };
    upd();
    p.querySelectorAll('input, textarea').forEach((x) => x.addEventListener('input', upd));
    p.querySelector('[data-copytext]').addEventListener('click', (e) => copyText($(`#${key}-body`).value, e.currentTarget));
    p.querySelector('[data-close]').addEventListener('click', () => { p.hidden = true; });
  }
  function showMail(l) {
    mailPanel(sharePanel(l), `mail-${l.id}`, {
      heading: `E-Mail an die Lehrpersonen${isRektorat() ? ' von ' + esc(l.school_name) : ''}`,
      note: `Text bei Bedarf anpassen, dann im E-Mail-Programm öffnen.${l.campaign.due_date ? '' : ' Ohne Zieldatum steht keines im Betreff; es lässt sich bei der Erhebung unter «Zieldatum» setzen.'}`,
      subject: mailSubject(l), body: mailText(l),
    });
  }
  function showReminder(l) {
    mailPanel(sharePanel(l), `rem-${l.id}`, {
      heading: `Erinnerung an die Lehrpersonen${isRektorat() ? ' von ' + esc(l.school_name) : ''}`,
      note: 'Einige Tage vor dem Zieldatum verschicken. Weil die Teilnahme anonym ist, geht die Erinnerung an alle; der Text spricht darum auch jene an, die schon fertig sind.',
      subject: reminderSubject(l), body: reminderText(l),
    });
  }
  /* E-Mail des Rektorats an die Schulleitung eines Schulhauses.
   * Mit Zugang: kurzer Hinweis, dass die Erhebung eröffnet ist (Link und Vorlagen findet sie nach der Anmeldung).
   * Ohne Zugang (Mail 3): kurze Notiz plus die E-Mail an die Lehrpersonen zum Weiterleiten.
   * Eingeladen, Zugang noch nicht eingerichtet: Die Einladung enthält den Auftrag in der Regel schon (Mail 2),
   * darum zuerst ein Hinweis statt der Vorlage. Der Einladungslink steht nie in diesen Mails, weil sie weitergeleitet werden. */
  function leaderMail(l, leaders, all) {
    const c = l.campaign;
    const one = all.length === 1 ? all[0] : null;
    const v = one ? UI.vorname(one.name) : '';
    const hallo = `Hallo${v ? ' ' + v : ''}`;
    // Nur der Name: Viele heissen schon «Schulhaus …» («Dein Schulhaus Schulhaus Nord» vermeiden)
    const school = l.school_name || 'Dein Schulhaus';
    const kern = kantonal(c) ? `${school} nimmt an der kantonalen Erhebung «${UI.PRODUKT}» teil.` : `${school} führt die Erhebung «${c.title}» durch.`;
    const abgrenzung = kantonal(c) ? '' : ' Es ist eine eigene Erhebung unseres Schulträgers, nicht die kantonale Erhebung des AVS. Die Ergebnisse sieht nur unser Schulträger.';
    const satz = kern + abgrenzung;
    if (leaders.length) {
      // Mail 3a: Schulleitung mit Zugang, neue Erhebung
      const eroeffnet = c.links.length > 1 ? ` Ich habe sie für alle Schulhäuser eröffnet, ${school} hat einen eigenen Link.` : ' Ich habe sie eröffnet.';
      return {
        subject: UI.betreff(`Erhebung eröffnet für ${l.school_name}`),
        body: `${hallo}

${kern}${eroeffnet}${abgrenzung}

Deine Aufgaben:

1. Hier anmelden: ${location.origin}/leitung
2. Bei der Erhebung unter «E-Mail oder QR-Code» die «E-Mail an die Lehrpersonen» öffnen und an die Lehrpersonen deines Schulhauses schicken.${c.due_date ? ` Die Lehrpersonen füllen bis ${UI.dueLong(c.due_date)} aus.` : ''}${c.due_date ? '\n3. Einige Tage vor Ablauf der Erhebung dort die «Erinnerung an die Lehrpersonen» verschicken.' : ''}

Dort siehst du auch den Rücklauf und später die Auswertung deines Schulhauses. Bei Fragen melde dich bei mir.

${gruss()}`,
      };
    }
    // Mail 3: ohne Zugang, Notiz plus Mail 4 zum Weiterleiten (dort Fragen an die Schulleitung, ohne Unterschrift)
    return {
      subject: UI.betreff(`Bitte an die Lehrpersonen von ${l.school_name} weiterleiten`),
      body: `${hallo}

${satz} Bitte leite die Nachricht unten an alle Lehrpersonen deines Schulhauses weiter. Rücklauf und Auswertung bekommst du von mir. Bei Fragen melde dich bei mir.

${gruss()}

———— Zum Weiterleiten · Betreff: ${mailSubject(l)} ————

${mailText(l, true)}`,
    };
  }
  function showLeaderMail(l, force) {
    const p = sharePanel(l);
    const school = ctx.schools.find((s) => s.id === l.school_id) || {};
    const all = school.leaders || [];
    const leaders = all.filter((x) => !x.invited); // mit eigenem Zugang
    const pending = !leaders.length && all.some((x) => x.invited && !x.expired);
    if (pending && !force) {
      p.innerHTML = `<div class="row" style="justify-content:space-between"><h4 style="margin:0">E-Mail an die Schulleitung von ${esc(l.school_name)}</h4><button class="btn quiet small" type="button" data-close>Schliessen</button></div>
        <div class="box box--info stack" style="gap:8px"><p><b>Die Schulleitung ist eingeladen.</b> Ihre Einladung enthält den Auftrag bereits, wenn sie im Assistenten «Jetzt einrichten» oder nach dem Eröffnen dieser Erhebung verschickt wurde. Eine zusätzliche E-Mail braucht es dann nicht.</p>
          <p class="small">Ist die Einladung nicht angekommen, unter <a href="#team">Schulen und Zugänge</a> «Erneut senden». Soll die Schulleitung den Link trotzdem gleich weiterleiten, die E-Mail zum Weiterleiten verwenden.</p>
          <div><button class="btn secondary small" type="button" data-force>E-Mail zum Weiterleiten erstellen</button></div></div>`;
      p.querySelector('[data-close]').addEventListener('click', () => { p.hidden = true; });
      p.querySelector('[data-force]').addEventListener('click', () => showLeaderMail(l, true));
      return;
    }
    const to = all.map((x) => x.email).filter(Boolean).join(', '); // auch offene Einladungen
    const m = leaderMail(l, leaders, all);
    mailPanel(p, `slm-${l.id}`, {
      heading: `E-Mail an die Schulleitung von ${esc(l.school_name)}`,
      note: leaders.length
        ? 'Die Schulleitung hat einen eigenen Zugang und findet Link und Vorlagen nach der Anmeldung.'
        : `Die Schulleitung hat keinen eigenen Zugang. Die Vorlage enthält darum die E-Mail an die Lehrpersonen zum Weiterleiten.${to ? '' : ' Die Adresse tragen Sie selbst ein oder laden die Schulleitung unter <a href="#team">Schulen und Zugänge</a> ein.'}`,
      to, toPlaceholder: 'E-Mail der Schulleitung', subject: m.subject, body: m.body,
    });
  }
  function showQR(l) {
    const p = sharePanel(l);
    let svg = '';
    try {
      const qr = qrcode(0, 'M');
      qr.addData(linkFor(l));
      qr.make();
      svg = qr.createSvgTag(6, 4);
    } catch { svg = '<p class="error">Der QR-Code konnte nicht erstellt werden.</p>'; }
    p.innerHTML = `<div class="row" style="justify-content:space-between"><h4 style="margin:0">QR-Code für «${esc(l.campaign.title)}» · ${esc(l.school_name)}</h4><button class="btn quiet small" type="button" data-close>Schliessen</button></div>
      <div class="qr-box"><div class="qr" aria-label="QR-Code zum Link der Erhebung" role="img">${svg}</div>
        <div class="stack" style="gap:10px;max-width:46ch"><p class="small">Für Aushang, Präsentation oder Konferenz. Den Link immer mit abdrucken, damit er auch ohne Scanner nutzbar ist:</p>
          <p class="small"><code>${esc(linkFor(l))}</code></p>
          <p class="small">Der Fragebogen lässt sich am besten am Computer ausfüllen. Wer mit dem Handy beginnt, kann mit dem persönlichen Code später am Computer weiterfahren.</p>
          <div class="row"><button class="btn secondary" type="button" data-png>Als Bild speichern (PNG)</button><button class="btn quiet" type="button" data-svg>Als SVG speichern</button></div></div></div>`;
    p.querySelector('[data-close]').addEventListener('click', () => { p.hidden = true; });
    const svgEl = p.querySelector('.qr svg');
    const fname = `QR_${(l.campaign.title + '_' + l.school_name).replace(/[^\wäöüÄÖÜ-]+/g, '_')}`;
    p.querySelector('[data-svg]').addEventListener('click', () => download(fname + '.svg', svgEl.outerHTML, 'image/svg+xml'));
    p.querySelector('[data-png]').addEventListener('click', () => {
      const img = new Image();
      img.onload = () => {
        const size = 800;
        const cv = document.createElement('canvas');
        cv.width = size; cv.height = size;
        const cx = cv.getContext('2d');
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, size, size);
        cx.imageSmoothingEnabled = false;
        cx.drawImage(img, 0, 0, size, size);
        cv.toBlob((blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname + '.png'; document.body.appendChild(a); a.click(); a.remove(); });
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgEl.outerHTML);
    });
  }

  /* Formular «Neue Erhebung»
   * Die Vorgabe des AVS ist vorgewählt, solange noch ein Schulhaus fehlt; Schulhäuser, die daran schon
   * teilnehmen, sind ausgegraut. So entsteht der Fehler «bereits eröffnet» gar nicht erst. */
  let formBuilt = false;
  function fillCreateForm() {
    if (formBuilt && $('#create-box').open) return; // offenes Formular nicht unter den Händen neu aufbauen
    formBuilt = true;
    const active = ctx.rounds.filter((r) => r.active);
    const mine = isRektorat() ? ctx.schools.map((s) => s.id) : [ctx.schools[0] && ctx.schools[0].id];
    const free = (r) => { const used = schoolsInRound(r.id); return mine.filter((id) => !used.has(id)).length; };
    const ready = readyForOwn();
    const inVorgabe = ctx.vorgabe ? schoolsInRound(ctx.vorgabe) : new Set();
    const ownOk = mine.some((id) => ready.has(id));
    const ownWhy = !ctx.vorgabe ? 'erst nach der Vorgabe AVS'
      : isRektorat() ? 'erst, wenn ein Schulhaus die Vorgabe AVS abgeschlossen hat' : 'erst, wenn Ihr Schulhaus die Vorgabe AVS abgeschlossen hat';
    $('#camp-round-field').hidden = false;
    $('#camp-round').innerHTML = active.map((r) => {
      const f = free(r);
      return `<option value="${r.id}" ${f ? '' : 'disabled'}>${esc(r.title)} (Vorgabe AVS)${f ? '' : isRektorat() ? ' – alle Schulhäuser nehmen bereits teil' : ' – Ihr Schulhaus nimmt bereits teil'}</option>`;
    }).join('') + `<option value="" ${ownOk ? '' : 'disabled'}>Eigene, zusätzliche Erhebung${ownOk ? '' : ' – ' + ownWhy}</option>`;
    const first = active.find((r) => free(r));
    $('#camp-round').value = first ? first.id : ownOk ? '' : (active[0] ? active[0].id : '');
    const nothing = !first && !ownOk; // nichts wählbar: Vorgabe läuft überall, eigene noch nicht möglich
    const noSchool = isRektorat() && !ctx.schools.length;
    $('#form-campaign button[type=submit]').disabled = noSchool || nothing;
    if (noSchool) $('#camp-schools').innerHTML = '<p class="small"><b>Zuerst ein Schulhaus erfassen</b> (oben unter «Erste Schritte»).</p>';
    else if (isRektorat()) {
      $('#camp-schools').innerHTML = ctx.schools.map((s) => `<label class="check small"><input type="checkbox" value="${s.id}" checked><span>${esc(s.name)}<span class="muted" data-note hidden></span></span></label>`).join('');
    }
    const syncRound = () => {
      const r = active.find((x) => x.id === $('#camp-round').value);
      $('#camp-title').placeholder = r ? r.title : 'z. B. Herbst 2026';
      $('#camp-round-hint').textContent = nothing
        ? `Die Vorgabe AVS läuft. Eine eigene, zusätzliche Erhebung ist möglich, sobald die Erhebung «${vorgabeTitle()}» ${isRektorat() ? 'für ein Schulhaus' : 'für Ihr Schulhaus'} abgeschlossen ist.`
        : r ? 'Vom AVS vorgegeben. Jedes Schulhaus nimmt einmal teil. Der Titel ist freiwillig.'
        : 'Zusätzlich zur Vorgabe AVS, zum Beispiel ein Jahr später zum Vergleich. Möglich für Schulhäuser, die an der Vorgabe teilgenommen haben und deren Erhebung abgeschlossen ist.';
      const used = r ? schoolsInRound(r.id) : new Set();
      $$('#camp-schools input').forEach((i) => {
        const off = r ? used.has(i.value) : !ready.has(i.value);
        i.disabled = off; if (off) i.checked = false; else if (!i.dataset.touched) i.checked = true;
        const note = i.closest('label').querySelector('[data-note]');
        note.hidden = !off;
        note.textContent = r ? ' · nimmt bereits teil' : inVorgabe.has(i.value) ? ' · Vorgabe AVS noch offen' : ' · nimmt an der Vorgabe AVS noch nicht teil';
      });
    };
    $('#camp-round').onchange = syncRound;
    $$('#camp-schools input').forEach((i) => i.addEventListener('change', () => { i.dataset.touched = '1'; }));
    syncRound();
    $('#camp-schools-field').hidden = !isRektorat();
    $('#camp-due').min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    // Der Text sagt, wozu die Seite da ist und was hier möglich ist (Beschriftungen wie in der Erhebungskarte)
    $('#camp-intro').innerHTML = isRektorat()
      ? `<p>Hier eröffnen und verwalten Sie Erhebungen. Die Ergebnisse sehen Sie unter «Auswertung».</p>
        <details class="intro-more" id="intro-more" ${introOpen ? 'open' : ''}><summary>Das können Sie hier tun</summary>
        <ul>
          <li><b>Link weitergeben:</b> Jedes Schulhaus erhält beim Eröffnen der Erhebung einen eigenen Teilnahmelink. Sie oder die Schulleitungen geben diesen den Lehrpersonen weiter (Link kopieren, E-Mail-Vorlage oder QR-Code).</li>
          <li><b>Rücklauf verfolgen:</b> Tragen Sie pro Schulhaus die Anzahl Lehrpersonen ein. Dann sehen Sie, wie viele schon teilgenommen haben.</li>
          <li><b>Zieldatum setzen:</b> «Ausfüllen bis» erscheint für die Lehrpersonen. Die Erhebung schliesst jedoch nicht automatisch. Dies muss in jedem Fall manuell geschehen.</li>
          <li><b>Eigene Fragen ergänzen:</b> Sie können beliebig viele zusätzliche Fragen erstellen. Sobald die erste Person die Erhebung abgeschlossen hat, ist das Erstellen neuer Fragen für die jeweilige Erhebung gesperrt.</li>
          <li><b>Schliessen:</b> Nach dem Schliessen einer Erhebung sind keine neuen Teilnahmen mehr möglich. Wieder öffnen ist allerdings jederzeit möglich.</li>
          <li><b>Eigene Erhebung:</b> Zusätzlich zur durch das AVS vorgegebenen Erhebung ist es möglich, in Zukunft weitere Erhebungen vorzunehmen, sobald die Vorgabe AVS im jeweiligen Schulhaus abgeschlossen ist. So können Veränderungen über die Zeit nachverfolgt werden.</li>
        </ul>
        <p>Die Teilnahme dauert rund 20 Minuten und ist ohne Namen. Sie sehen nur zusammengefasste Ergebnisse, keine einzelnen Profile.</p></details>`
      : `<p>Hier finden Sie die Erhebungen Ihres Schulhauses und den Teilnahmelink für Ihre Lehrpersonen. Die Ergebnisse sehen Sie unter «Auswertung».</p>
        <details class="intro-more" id="intro-more" ${introOpen ? 'open' : ''}><summary>Das können Sie hier tun</summary>
        <ul>
          <li><b>Link weitergeben:</b> Ihr Schulhaus hat einen eigenen Teilnahmelink. Sie geben ihn den Lehrpersonen weiter (Link kopieren, E-Mail-Vorlage oder QR-Code).</li>
          <li><b>Rücklauf verfolgen:</b> Tragen Sie die Anzahl Lehrpersonen Ihres Schulhauses ein. Dann sehen Sie, wie viele schon teilgenommen haben.</li>
          <li><b>Erhebungen von Rektorat/Hauptschulleitung:</b> Zieldatum, eigene Fragen und das Schliessen legt das Rektorat bzw. die Hauptschulleitung fest.</li>
          <li><b>Eigene Erhebung:</b> Möglich, sobald Ihr Schulhaus an der Vorgabe AVS teilgenommen hat und diese Erhebung abgeschlossen ist. Zieldatum, eigene Fragen und das Schliessen legen Sie selbst fest. Bei einer späteren Erhebung sehen die Lehrpersonen mit ihrem Code den Vergleich zum letzten Mal.</li>
        </ul>
        <p>Die Teilnahme dauert rund 20 Minuten und ist ohne Namen. Sie sehen nur zusammengefasste Ergebnisse, keine einzelnen Profile.</p></details>`;
    const im = $('#intro-more');
    if (im) im.addEventListener('toggle', () => { introOpen = im.open; });
  }
  $('#create-box').addEventListener('toggle', () => { if (!$('#create-box').open) { formBuilt = false; fillCreateForm(); } });

  function sourcesList() {
    const list = campaigns.map((c) => ({ value: 'c:' + c.id, label: c.title + (c.status === 'closed' ? ' (geschlossen)' : '') }));
    if (isRektorat()) {
      // Vorgabe des AVS als Ganzes: nur sinnvoll, wenn die Schulhäuser daran in mehreren Erhebungen teilnehmen
      ctx.rounds.forEach((r) => {
        const n = campaigns.filter((c) => c.round_id === r.id).length;
        if (n > 1) list.unshift({ value: 'r:' + r.id, label: `${r.title}: alle Schulen (${n} Erhebungen)` });
      });
    }
    return list;
  }
  const sourceTitle = (v) => (sourcesList().find((x) => x.value === v) || { label: '' }).label.replace(/ \(geschlossen\)$/, '');
  // Standard in der Auswertung: die Erhebung mit Ergebnissen, offene und kantonale zuerst, sonst die mit den meisten Teilnahmen
  function defaultSource() {
    const best = campaigns.slice().sort((a, b) => (b.submitted > 0) - (a.submitted > 0)
      || (a.status === 'open' ? 0 : 1) - (b.status === 'open' ? 0 : 1)
      || (a.round_id ? 0 : 1) - (b.round_id ? 0 : 1) || b.submitted - a.submitted)[0];
    return 'c:' + best.id;
  }

  function fillSelects() {
    const withBlock = campaigns.filter((c) => Block.count(c));
    $('#camp-copy-field').hidden = !withBlock.length;
    $('#camp-copy').innerHTML = `<option value="">Ohne eigene Fragen beginnen</option>` + withBlock.map((c) => `<option value="${c.id}">Eigene Fragen von «${esc(c.title)}» übernehmen</option>`).join('');
    $('#an-campaign').innerHTML = sourcesList().map((x) => `<option value="${x.value}">${esc(x.label)}</option>`).join('');
  }

  $('#form-campaign').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('#camp-msg').textContent = '';
    try {
      const body = { title: $('#camp-title').value, roundId: $('#camp-round-field').hidden ? undefined : ($('#camp-round').value || undefined),
        copyBlockFrom: $('#camp-copy').value || undefined, dueDate: $('#camp-due').value || undefined };
      if (isRektorat()) body.schoolIds = $$('#camp-schools input:checked').map((i) => i.value);
      if (isRektorat() && !body.schoolIds.length) { $('#camp-msg').textContent = 'Bitte mindestens ein Schulhaus auswählen.'; return; }
      await api('POST', 'leitung/campaigns', body);
      $('#camp-title').value = ''; $('#camp-due').value = '';
      $('#create-box').open = false;
      await loadCampaigns();
    } catch (err) { $('#camp-msg').textContent = err.message; }
  });

  /* ---------- Auswertung ---------- */
  function openAnalysis(src) {
    $('#an-filters').hidden = !campaigns.length;
    if (!campaigns.length) { $('#an-out').innerHTML = '<p class="muted">Noch keine Erhebung vorhanden. Unter <a href="#erhebungen">Erhebungen</a> eine eröffnen.</p>'; return; }
    const list = sourcesList();
    const pick = list.find((x) => x.value === src) || list.find((x) => x.value === an.src) || list.find((x) => x.value === defaultSource());
    if (an.src !== pick.value) an = { src: pick.value, compare: '', school: '', zyklus: '' };
    $('#an-campaign').value = pick.value;
    loadAnalysis();
  }
  $('#an-campaign').addEventListener('change', (e) => { location.hash = 'auswertung/' + e.target.value; });

  async function loadAnalysis() {
    const list = sourcesList();
    $('#an-compare').innerHTML = `<option value="">Kein Vergleich</option>` + list.filter((x) => x.value !== an.src).map((x) => `<option value="${x.value}" ${x.value === an.compare ? 'selected' : ''}>${esc(x.label)}</option>`).join('');
    const params = (src) => '?source=' + encodeURIComponent(src) + (an.school ? '&school=' + encodeURIComponent(an.school) : '') + (an.zyklus ? '&zyklus=' + encodeURIComponent(an.zyklus) : '');
    const out = $('#an-out');
    out.innerHTML = '<p class="muted">Wird geladen …</p>';
    let data, cmp = null;
    try {
      data = await api('GET', 'leitung/aggregate' + params(an.src));
      if (an.compare) { try { cmp = await api('GET', 'leitung/aggregate' + params(an.compare)); } catch { cmp = { tooFew: true }; } }
    } catch (err) {
      if (err.status === 403 && (an.school || an.zyklus)) { an.school = ''; an.zyklus = ''; return loadAnalysis(); }
      out.innerHTML = `<p class="error">${esc(err.message)}</p>`; return;
    }
    // Filter nur für Gruppen anbieten, die der Server freigibt
    $('#an-school-field').hidden = !isRektorat() || !data.multiSchool;
    $('#an-school').innerHTML = `<option value="">Alle Schulen</option>` + (data.schools || []).map((s) => `<option value="${s.id}" ${s.id === an.school ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
    $('#an-school').disabled = !(data.schools || []).length;
    $('#an-zyklus').innerHTML = `<option value="">Alle Zyklen</option>` + data.zyklen.map((z) => `<option ${z.zyklus === an.zyklus ? 'selected' : ''}>${esc(z.zyklus)}</option>`).join('');
    $('#an-zyklus').disabled = !data.zyklen.length && !an.zyklus;
    const schoolName = an.school ? ((data.schools || []).find((s) => s.id === an.school) || {}).name : '';
    const filterText = [schoolName, an.zyklus].filter(Boolean).join(' · ');
    const c = an.src.startsWith('c:') ? byId(an.src.slice(2)) : null;
    Analysis.render(out, data, cmp, {
      title: sourceTitle(an.src),
      cmpTitle: an.compare ? sourceTitle(an.compare) : '',
      org: isRektorat() ? (schoolName ? `${schoolName} · ${ctx.traeger.name}` : ctx.traeger.name) : orgName(),
      filterText,
      profileTitle: isRektorat() && !an.school && data.multiSchool ? 'Profil des Schulträgers' : 'Profil der Schule',
      groups: [['zyklen', 'Zyklen im Vergleich', ''], ['schulen', 'Schulen im Vergleich', 'Dient der Planung der Weiterbildung, nicht als Rangliste.']],
      showCustom: true,
      tooFewHint: c && c.status === 'open' ? `<p class="small">Den Link unter <a href="#erhebungen/${c.id}">Erhebungen</a> an die Lehrpersonen weitergeben.</p>` : '',
    });
  }
  $('#an-compare').addEventListener('change', (e) => { an.compare = e.target.value; loadAnalysis(); });
  $('#an-school').addEventListener('change', (e) => { an.school = e.target.value; an.zyklus = ''; loadAnalysis(); });
  $('#an-zyklus').addEventListener('change', (e) => { an.zyklus = e.target.value; loadAnalysis(); });

  /* ---------- Schulen und Zugänge (Selbstverwaltung) ----------
   * Rektorat/Hauptschulleitung: ein Kasten pro Schulhaus (fetter Name, Zyklen, Menü «Bearbeiten»), darin die
   * Schulleitung mit Status und den häufigen Aktionen direkt dahinter; Seltenes (Umbenennen, Zyklen, Entfernen,
   * Zurückziehen, neues Passwort, Löschen) steht in Menüs. Oben eine Übersicht; Schulhäuser alphabetisch,
   * solche mit Handlungsbedarf orange markiert. Darunter «Rektorat und Verwaltung» für die Trägerebene.
   * Schulleitung: Personen für das eigene Schulhaus (z. B. Co-Leitung).
   * Jede Person erscheint genau einmal, offene Einladungen stehen bei den Personen. */
  const zyklenText = (z) => (z.length === 3 ? 'Zyklus 1–3' : z.length === 1 ? z[0] + ' (fest)' : z.join(', ').replace(/, Zyklus /g, ', '));
  const ZYKLEN_FOR = { primar: ['Zyklus 1', 'Zyklus 2'], sek: ['Zyklus 3'], gesamt: ['Zyklus 1', 'Zyklus 2', 'Zyklus 3'] };

  const mailHint = () => (ctx.mail ? 'Die Einladung geht per E-Mail an die angegebene Adresse. Ohne Adresse erhalten Sie einen Link zum Weitergeben.'
    : 'Danach öffnen Sie die Einladung in Ihrem E-Mail-Programm und verschicken sie selbst. Die Person legt Benutzername und Passwort selbst fest.');

  // Kleines Menü (gleiches Muster wie «E-Mail oder QR-Code» bei den Erhebungen)
  const menu = (label, items, aria) => `<details class="menu" data-menu><summary class="btn quiet small"${aria ? ` aria-label="${esc(aria)}"` : ''}>${label} <span aria-hidden="true">▾</span></summary>
      <div class="menu-list">${items.join('')}</div></details>`;
  const mItem = (attr, id, title, sub) => `<button class="menu-item" type="button" ${attr}="${id}"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</button>`;
  const mOff = (title, sub) => `<div class="menu-item is-off" aria-disabled="true"><b>${title}</b><span>${sub}</span></div>`;

  // Eine Zeile pro Person mit Zugang bzw. pro offener Einladung; Aktionen direkt hinter dem Status
  function personRow(u, manage) {
    const name = u.display_name || u.username;
    const meta = [u.display_name && u.display_name !== u.username ? 'Benutzername ' + u.username : '', u.email, u.last_login ? 'zuletzt angemeldet ' + date(u.last_login) : 'noch nie angemeldet'].filter(Boolean);
    return `<li class="person"><div class="person-main"><b>${esc(name)}</b>${u.self ? '<span class="status open">Sie</span>' : UI.userChip(u)}
        ${manage ? `<span class="person-acts">${menu('Mehr', [mItem('data-ureset', u.id, 'Link für neues Passwort', 'Gilt 24 Stunden'), mItem('data-udel', u.id, 'Zugang löschen', 'Die Person kann sich nicht mehr anmelden')], 'Mehr zu ' + name)}</span>` : ''}
        <span class="small muted person-meta">${meta.map(esc).join(' · ')}</span></div></li>`;
  }
  function inviteRow(i) {
    const who = i.name || i.email || 'Ohne Namen';
    const meta = [i.name && i.email ? i.email : '', i.expired ? '' : 'Einladung gültig bis ' + date(i.expires_at)].filter(Boolean);
    return `<li class="person"><div class="person-main"><span>${esc(who)}</span>${UI.inviteChip(i)}
        <span class="person-acts"><button class="btn quiet small" type="button" data-irenew="${i.id}">Erneut senden</button>${menu('Mehr', [mItem('data-idel', i.id, 'Einladung zurückziehen', 'Der Link wird ungültig')], 'Mehr zu ' + who)}</span>
        ${meta.length ? `<span class="small muted person-meta">${meta.map(esc).join(' · ')}</span>` : ''}</div></li>`;
  }

  // Stand der Schulleitung pro Schulhaus: aktiv (Zugang), eingeladen (gültige Einladung), abgelaufen, keine
  function leadState(s, t) {
    if (t.users.some((u) => u.role === 'leitung' && u.school_id === s.id)) return 'aktiv';
    const inv = t.invites.filter((i) => i.role === 'leitung' && i.school_id === s.id);
    return inv.some((i) => !i.expired) ? 'eingeladen' : inv.length ? 'abgelaufen' : 'keine';
  }
  function summaryHTML(t) {
    const n = { aktiv: 0, eingeladen: 0, abgelaufen: 0, keine: 0 };
    t.schools.forEach((s) => { n[leadState(s, t)]++; });
    const total = t.schools.length;
    if (n.aktiv === total) return `<p class="team-sum"><b>${total === 1 ? 'Das Schulhaus hat' : `Alle ${total} Schulhäuser haben`} eine Schulleitung mit Zugang.</b></p>`;
    const parts = [n.aktiv && `${n.aktiv} mit Zugang`, n.eingeladen && `${n.eingeladen} eingeladen, noch kein Zugang`,
      n.abgelaufen && `${n.abgelaufen} Einladung abgelaufen`, n.keine && `${n.keine} ohne Schulleitung`].filter(Boolean);
    return `<p class="team-sum"><b>${total} Schulhäuser</b> · ${parts.join(' · ')}</p>`;
  }

  function schoolItem(s, t, kind) {
    const leads = t.users.filter((u) => u.role === 'leitung' && u.school_id === s.id);
    const inv = t.invites.filter((i) => i.role === 'leitung' && i.school_id === s.id);
    const state = leadState(s, t);
    const any = leads.length || inv.length;
    const edit = [mItem('data-rename', s.id, 'Umbenennen'),
      kind === 'sek' ? '' : mItem('data-zyk', s.id, 'Zyklen ändern', 'Welche Zyklen die Lehrpersonen wählen können'),
      s.links ? mOff('Entfernen', 'Nicht möglich: an Erhebungen beteiligt. Nur über das AVS.') : mItem('data-sdel', s.id, 'Entfernen', 'Schulhaus aus der Liste löschen')];
    return `<li class="school-card${state === 'keine' || state === 'abgelaufen' ? ' needs' : ''}" data-school="${s.id}">
      <div class="school-main"><span class="school-title"><b class="team-name">${esc(s.name)}</b>${kind === 'sek' ? '' : ` <span class="small muted">${esc(zyklenText(s.zyklen))}</span>`}</span>
        <span class="school-acts">${menu('Bearbeiten', edit, 'Schulhaus ' + s.name + ' bearbeiten')}</span></div>
      <div class="school-confirm" hidden></div>
      ${any ? `<ul class="list-plain person-list">${leads.map((u) => personRow(u, true)).join('')}${inv.map(inviteRow).join('')}</ul>` : '<p class="school-empty">Noch keine Schulleitung</p>'}
      <div><button class="btn ${any ? 'quiet' : 'secondary'} small" type="button" data-slinv="${s.id}">${any ? '+ Weitere Schulleitung einladen' : 'Schulleitung einladen'}</button></div>
      <form class="school-inv" data-slform="${s.id}" hidden>
        <div class="row" style="align-items:flex-end">
          <div class="field"><label for="sl-name-${s.id}" class="small">Name</label><input type="text" id="sl-name-${s.id}" style="width:220px"></div>
          <div class="field"><label for="sl-mail-${s.id}" class="small">E-Mail</label><input type="text" id="sl-mail-${s.id}" inputmode="email" autocomplete="off" style="width:260px"></div>
        </div>
        <p class="small muted">${mailHint()}</p>
        <div class="row" style="gap:8px"><button class="btn small" type="submit">${ctx.mail ? 'Einladung senden' : 'Einladung erstellen'}</button><button class="btn quiet small" type="button" data-slcancel="${s.id}">Abbrechen</button><span class="error small" role="alert"></span></div>
      </form>
      <div class="box box--success" data-sinv="${s.id}" hidden></div></li>`;
  }

  async function loadTeam() {
    const box = $('#tab-team');
    let t;
    try { t = await api('GET', 'leitung/team'); } catch (err) { box.innerHTML = `<p class="error">${esc(err.message)}</p>`; return; }
    const R = isRektorat();
    const kind = t.kind || 'gesamt';
    const manage = (u) => !u.self && (R || u.role === 'leitung');
    // Rektorat: unten nur die Trägerebene (Schulleitungen stehen beim Schulhaus); Schulleitung: alle Personen ihres Schulhauses
    const people = R ? t.users.filter((u) => u.role === 'traeger') : t.users;
    const peopleInv = R ? t.invites.filter((i) => i.role === 'traeger') : t.invites;
    const schools = [...t.schools].sort((a, b) => a.name.localeCompare(b.name, 'de')); // alphabetisch (Entscheid 5.10.): kein Springen nach dem Einladen
    box.innerHTML = `
      <div class="stack" style="gap:6px"><h2>${R ? 'Schulen und Zugänge' : 'Zugänge'}</h2>
        <p class="muted small" style="max-width:74ch">${R
          ? 'Hier erfassen Sie die Schulhäuser und laden die Schulleitungen und weitere Personen ein. Eingeladene legen Benutzername und Passwort selbst fest.'
          : 'Hier laden Sie weitere Personen für dieses Schulhaus ein, zum Beispiel eine Co-Leitung. Eingeladene legen Benutzername und Passwort selbst fest.'}</p></div>

      ${R ? `<section class="stack" style="gap:12px" aria-labelledby="h-schools">
        <h3 id="h-schools">Schulhäuser</h3>
        ${t.schools.length ? summaryHTML(t)
          : '<p class="small muted" style="max-width:74ch">Mit eigenem Zugang sieht die Schulleitung Rücklauf und Auswertung ihres Schulhauses und gibt den Teilnahmelink selbst an ihre Lehrpersonen weiter. Wer keine Aufteilung nach Schulhaus braucht, erfasst nur einen Eintrag für die ganze Schule.</p>'}
        <ul class="list-plain school-list">${schools.map((s) => schoolItem(s, t, kind)).join('')}</ul>
        <div><button class="btn secondary small" type="button" id="team-school-toggle" ${t.schools.length ? '' : 'hidden'}>Schulhaus hinzufügen</button></div>
        <form class="school-inv" id="form-team-school" ${t.schools.length ? 'hidden' : ''}>
          <div class="row" style="align-items:flex-end">
            <div class="field"><label for="team-school-new" class="small">Name des Schulhauses</label><input type="text" id="team-school-new" placeholder="z. B. Schulhaus Dorf" style="width:260px"></div>
            <button class="btn small" type="submit">Hinzufügen</button>${t.schools.length ? '<button class="btn quiet small" type="button" id="team-school-cancel">Abbrechen</button>' : ''}
          </div><span class="error small" id="team-school-msg" role="alert"></span>
        </form>
      </section>` : ''}

      <section class="stack" style="gap:12px" aria-labelledby="h-users">
        <h3 id="h-users">${R ? 'Rektorat und Verwaltung' : 'Personen mit Zugang'}</h3>
        ${R ? '<p class="small muted" style="max-width:74ch">Personen mit Zugang für alle Schulhäuser. Sie haben dieselben Rechte wie Rektorat bzw. Hauptschulleitung.</p>' : ''}
        <div class="school-card team-card">
        <ul class="list-plain person-list team-people">${people.map((u) => personRow(u, manage(u))).join('')}${peopleInv.map(inviteRow).join('')}</ul>
        <div class="box box--success" id="team-inv-out" hidden></div>
        <div><button class="btn secondary small" type="button" id="inv-toggle">Person einladen</button></div>
        <form class="stack school-inv" id="form-invite" style="gap:10px;max-width:760px" hidden>
          <p class="small muted" style="max-width:74ch">${R
            ? 'Zum Beispiel eine Stellvertretung oder die Schulverwaltung. Schulleitungen laden Sie oben beim jeweiligen Schulhaus ein.'
            : 'Zum Beispiel eine Co-Leitung. Sie erhält dieselben Rechte für dieses Schulhaus.'}</p>
          <div class="row" style="align-items:flex-end">
            <div class="field"><label for="inv-name" class="small">Name</label><input type="text" id="inv-name" style="width:240px"></div>
            <div class="field"><label for="inv-email" class="small">E-Mail</label><input type="text" id="inv-email" inputmode="email" autocomplete="off" style="width:280px"></div>
          </div>
          <p class="small muted">${mailHint()}</p>
          <div class="row" style="gap:8px"><button class="btn small" type="submit">${ctx.mail ? 'Einladung senden' : 'Einladung erstellen'}</button><button class="btn quiet small" type="button" id="inv-cancel">Abbrechen</button><span class="error small" id="inv-msg" role="alert"></span></div>
        </form>
        </div>
      </section>`;

    // Menüs: höchstens eines offen, Escape schliesst, Auswahl schliesst
    $$('details[data-menu]', box).forEach((d) => {
      d.addEventListener('toggle', () => { if (d.open) $$('details[data-menu][open]').forEach((x) => { if (x !== d) x.open = false; }); });
      d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); } });
      d.querySelectorAll('button.menu-item').forEach((b) => b.addEventListener('click', () => { d.open = false; }));
    });
    // Rückfrage an Ort und Stelle (statt der Aktionen), Abbrechen zeichnet die Seite neu
    const ask = (host, question, yes, onYes) => {
      host.hidden = false;
      host.innerHTML = `<span class="small"><b>${esc(question)}</b></span> <button class="btn danger small" type="button" data-a="yes">${esc(yes)}</button> <button class="btn quiet small" type="button" data-a="no">Abbrechen</button><span class="error small" role="alert"></span>`;
      host.querySelector('[data-a=yes]').addEventListener('click', async () => { try { await onYes(); } catch (err) { host.querySelector('.error').textContent = err.message; } });
      host.querySelector('[data-a=no]').addEventListener('click', loadTeam);
      host.querySelector('[data-a=no]').focus();
    };
    UI.bindChips(box);
    const out = $('#team-inv-out');
    const from = () => signature();
    const roleText = (i) => (i.role === 'traeger' ? 'für alle Schulhäuser von ' + ctx.traeger.name : 'Schulleitung ' + (i.school_name || ''));
    // Laufende Erhebung eines Schulhauses (Vorgabe zuerst): Die Einladung an die Schulleitung enthält dann den Auftrag
    const campaignFor = (sid) => {
      const c = campaigns.find((x) => x.status === 'open' && x.links.some((l) => l.school_id === sid));
      return c ? { title: c.title, due_date: c.due_date, round_id: c.round_id, schools: c.links.length } : null;
    };
    const mailOpts = (o) => ({ ...o, du: true, vonRektorat: isRektorat(), from: from(), campaign: /^Schulleitung\b/.test(o.roleText || '') ? campaignFor(o.schoolId) : null });
    // Rückmeldung beim Schulhaus, wenn es um eine Schulleitung geht (Rektoratssicht), sonst unter der Personenliste
    const panelFor = (x) => (x.role === 'leitung' && R && $(`[data-sinv="${x.school_id}"]`)) || out;
    // Aufklappbare Formulare: Schaltfläche verschwindet, solange das Formular offen ist
    const toggle = (btn, form, cancel) => {
      btn.addEventListener('click', () => { form.hidden = false; btn.hidden = true; form.querySelector('input').focus(); });
      if (cancel) cancel.addEventListener('click', () => { form.hidden = true; btn.hidden = false; btn.focus(); });
    };
    if (R) {
      toggle($('#team-school-toggle'), $('#form-team-school'), $('#team-school-cancel'));
      $('#form-team-school').addEventListener('submit', async (e) => {
        e.preventDefault(); $('#team-school-msg').textContent = '';
        try { await api('POST', 'leitung/schools', { name: $('#team-school-new').value }); await refreshCtx(); loadTeam(); }
        catch (err) { $('#team-school-msg').textContent = err.message; }
      });
      $$('[data-rename]').forEach((b) => b.addEventListener('click', () => {
        const main = b.closest('li').querySelector('.school-main'); const s = t.schools.find((x) => x.id === b.dataset.rename);
        main.innerHTML = `<span class="inline-edit"><label class="sr-only" for="ren-${s.id}">Neuer Name</label><input type="text" id="ren-${s.id}" value="${esc(s.name)}" style="width:260px;max-width:100%">
          <button class="btn secondary small" type="button">Speichern</button><button class="btn quiet small" type="button">Abbrechen</button><span class="error small"></span></span>`;
        const [save, cancel] = main.querySelectorAll('button');
        main.querySelector('input').focus();
        save.addEventListener('click', async () => { try { await api('PATCH', 'leitung/schools/' + s.id, { name: main.querySelector('input').value }); await refreshCtx(); loadTeam(); } catch (err) { main.querySelector('.error').textContent = err.message; } });
        cancel.addEventListener('click', loadTeam);
      }));
      $$('[data-zyk]').forEach((b) => b.addEventListener('click', () => {
        const main = b.closest('li').querySelector('.school-main'); const s = t.schools.find((x) => x.id === b.dataset.zyk);
        main.innerHTML = `<fieldset class="zyk-edit"><legend class="small"><b>Zyklen ${esc(s.name)}</b></legend>
          <div class="inline-edit">${(ZYKLEN_FOR[kind] || ZYKLEN_FOR.gesamt).map((z) => `<label class="check small"><input type="checkbox" value="${z}" ${s.zyklen.includes(z) ? 'checked' : ''}><span>${z}</span></label>`).join('')}
          <button class="btn secondary small" type="button">Speichern</button><button class="btn quiet small" type="button">Abbrechen</button><span class="error small"></span></div>
          <p class="small muted">Bei einem Zyklus ist er für die Lehrpersonen fest eingestellt. Bei mehreren wählen sie selbst, auch «zyklusübergreifend».</p></fieldset>`;
        const [save, cancel] = main.querySelectorAll('button');
        save.addEventListener('click', async () => {
          try { await api('PATCH', 'leitung/schools/' + s.id, { zyklen: [...main.querySelectorAll('input:checked')].map((i) => i.value) }); await refreshCtx(); loadTeam(); }
          catch (err) { main.querySelector('.error').textContent = err.message; }
        });
        cancel.addEventListener('click', loadTeam);
      }));
      $$('[data-sdel]').forEach((b) => b.addEventListener('click', () => {
        const s = t.schools.find((x) => x.id === b.dataset.sdel);
        ask(b.closest('li.school-card').querySelector('.school-confirm'), `Schulhaus «${s.name}» entfernen?`, 'Ja, entfernen',
          async () => { await api('DELETE', 'leitung/schools/' + s.id); await refreshCtx(); loadTeam(); });
      }));
      // Schulleitung direkt beim Schulhaus einladen
      $$('[data-slinv]').forEach((b) => toggle(b, $(`[data-slform="${b.dataset.slinv}"]`), $(`[data-slcancel="${b.dataset.slinv}"]`)));
      $$('[data-slform]').forEach((f) => f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const sid = f.dataset.slform, school = t.schools.find((x) => x.id === sid);
        const body = { role: 'leitung', schoolId: sid, name: $(`#sl-name-${sid}`).value, email: $(`#sl-mail-${sid}`).value };
        const msg = f.querySelector('.error');
        if (!body.email.trim() && !body.name.trim()) { msg.textContent = 'Bitte mindestens Name oder E-Mail angeben.'; return; }
        try {
          const r = await api('POST', 'leitung/invitations', body);
          await loadTeam();
          UI.inviteResult($(`[data-sinv="${sid}"]`), r, mailOpts({ email: body.email.trim(), name: body.name.trim(), roleText: 'Schulleitung ' + school.name, schoolId: sid }));
        } catch (err) { msg.textContent = err.message; }
      }));
    }
    $$('[data-ureset]').forEach((b) => b.addEventListener('click', async () => {
      const u = t.users.find((x) => x.id === b.dataset.ureset), panel = panelFor(u);
      try { const r = await api('POST', `leitung/users/${u.id}/reset`); UI.invitePanel(panel, { ...r, reset: true, du: true, name: u.display_name, from: from() }); }
      catch (err) { panel.hidden = false; panel.textContent = err.message; }
    }));
    $$('[data-udel]').forEach((b) => b.addEventListener('click', () => {
      const u = t.users.find((x) => x.id === b.dataset.udel);
      ask(b.closest('.person-acts'), `Zugang von ${u.display_name || u.username} löschen?`, 'Ja, löschen',
        async () => { await api('DELETE', 'leitung/users/' + u.id); await refreshCtx(); loadTeam(); });
    }));
    $$('[data-irenew]').forEach((b) => b.addEventListener('click', async () => {
      const i = t.invites.find((x) => x.id === b.dataset.irenew);
      try {
        const r = await api('POST', `leitung/invitations/${i.id}/renew`);
        await loadTeam();
        UI.inviteResult(panelFor(i), r, mailOpts({ email: i.email, name: i.name, roleText: roleText(i), schoolId: i.school_id, renewed: true }));
      } catch (err) { const p = panelFor(i); p.hidden = false; p.textContent = err.message; }
    }));
    $$('[data-idel]').forEach((b) => b.addEventListener('click', () => {
      ask(b.closest('.person-acts'), 'Einladung zurückziehen?', 'Ja, zurückziehen',
        async () => { await api('DELETE', 'leitung/invitations/' + b.dataset.idel); await refreshCtx(); loadTeam(); });
    }));
    toggle($('#inv-toggle'), $('#form-invite'), $('#inv-cancel'));
    $('#form-invite').addEventListener('submit', async (e) => {
      e.preventDefault(); $('#inv-msg').textContent = '';
      const body = R ? { name: $('#inv-name').value, email: $('#inv-email').value, role: 'traeger' }
        : { name: $('#inv-name').value, email: $('#inv-email').value, role: 'leitung', schoolId: ctx.schools[0].id };
      if (!body.email.trim() && !body.name.trim()) { $('#inv-msg').textContent = 'Bitte mindestens Name oder E-Mail angeben.'; return; }
      try {
        const r = await api('POST', 'leitung/invitations', body);
        await loadTeam();
        UI.inviteResult($('#team-inv-out'), r, mailOpts({ email: body.email.trim(), name: body.name.trim(), roleText: roleText({ role: body.role, school_name: R ? '' : orgName() }), schoolId: body.schoolId }));
      } catch (err) { $('#inv-msg').textContent = err.message; }
    });
  }
  async function refreshCtx() { ctx = await api('GET', 'leitung/context'); formBuilt = false; fillCreateForm(); renderCampaigns(); }

  Staff.start(['traeger', 'leitung'], async () => {
    try {
      ctx = await api('GET', 'leitung/context');
      // Rolle immer ausschreiben: Rektorat (ganzer Träger) oder Schulleitung (ein Schulhaus)
      $('#school-name').textContent = isRektorat() ? `Rektorat/Hauptschulleitung · ${ctx.traeger.name}` : `Schulleitung · ${orgName()}${ctx.traeger.name !== orgName() ? ' · ' + ctx.traeger.name : ''}`;
      $('#tab-team-link').textContent = isRektorat() ? 'Schulen und Zugänge' : 'Zugänge';
      await loadCampaigns();
    } catch (err) { $('#camp-list').innerHTML = `<p class="error">${esc(err.message)}</p>`; }
    route();
  });
})();
