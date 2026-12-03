/* Memorial Drafting Desk for Word: task pane. Requires Word API 1.3; footnote features use Word API 1.5 when available. */
(function () {
  const { esc, short, labels, renumberMap, CATN } = MDD;
  const $ = s => document.querySelector(s);
  const uid = () => Math.random().toString(36).slice(2, 10);
  let ST = MDD.blankState(), LIBX = [], tab = 'check', regCat = 'ex', lastParas = [], lastCheck = null;
  const LIB = [
    { id: 'b1', lang: 'en', title: 'Treaty interpretation: VCLT Article 31', text: 'Pursuant to Article 31(1) of the VCLT, which reflects customary international law, the Treaty "shall be interpreted in good faith in accordance with the ordinary meaning to be given to the terms of the treaty in their context and in the light of its object and purpose."^[VCLT, Article 31(1) (CL-__).]' },
    { id: 'b2', lang: 'en', title: 'Burden of proof', text: 'Each party bears the burden of proving the facts on which it relies (*actori incumbit probatio*). Having raised [the objection], the [Respondent] bears the burden of establishing the facts on which that objection rests.' },
    { id: 'b3', lang: 'en', title: 'ICSID Article 25(1) requirements', text: 'The Tribunal’s jurisdiction depends on the cumulative requirements of Article 25(1) of the ICSID Convention: (i) a legal dispute (ii) arising directly out of an investment (iii) between a Contracting State and a national of another Contracting State (iv) which the parties have consented in writing to submit to the Centre. Each requirement is satisfied here, as shown below.' },
    { id: 'b4', lang: 'en', title: 'Full reparation', text: 'Under customary international law, as reflected in Article 31 of the ILC Articles, the [Respondent] must make full reparation for the injury caused by its internationally wrongful acts. Reparation must, as far as possible, "wipe out all the consequences of the illegal act and re-establish the situation which would, in all probability, have existed if that act had not been committed."^[*Factory at Chorzów* (Germany v. Poland), Merits, 1928 PCIJ Series A, No. 17, p. 47 (CL-__).]' },
    { id: 'b5', lang: 'en', title: 'Compound interest', text: 'The [Claimant] requests pre-award and post-award interest at [rate], compounded [annually], from [valuation date] until the date of full payment. Only compound interest restores the [Claimant] to the position it would have occupied had it retained the use of the funds of which it was deprived.' },
    { id: 'b6', lang: 'en', title: 'Reservation of rights', text: 'The [Claimant] reserves its right to supplement, amend or modify its claims, arguments and requests for relief, and to adduce further evidence, as permitted by the applicable rules and the Tribunal’s directions.' },
    { id: 'b7', lang: 'en', title: 'Non-admission', text: 'To the extent any allegation in the [Counter-Memorial] is not expressly addressed in this [Reply], it is denied. Nothing in this submission should be read as an admission.' },
    { id: 'b8', lang: 'en', title: 'Unsupported assertion', text: 'The [Respondent]’s assertion at paragraph [__] of its [Counter-Memorial] is unsupported by any document or witness evidence. It should be disregarded.' },
    { id: 'b9', lang: 'en', title: 'Costs', text: 'Order the [Respondent] to bear all costs of the arbitration, including the fees and expenses of the Tribunal and [the Centre], and the [Claimant]’s legal fees and expenses, together with interest thereon.' },
    { id: 'a1', lang: 'ar', title: 'حفظ الحقوق', text: 'تحتفظ [المدعية] بحقها في استكمال طلباتها ودفوعها أو تعديلها، وفي تقديم أدلة إضافية، وفقاً للقواعد الواجبة التطبيق وما تصدره هيئة التحكيم من توجيهات.' },
    { id: 'a2', lang: 'ar', title: 'عدم التسليم', text: 'كل ما لم يُرَد عليه صراحةً في هذه المذكرة من ادعاءات [المدعى عليها] يُعد منكراً، ولا يجوز تفسير أي مما ورد فيها على أنه إقرار به.' },
    { id: 'a3', lang: 'ar', title: 'عبء الإثبات', text: 'من المستقر عليه أن على كل طرف إثبات الوقائع التي يستند إليها (البينة على من ادعى)، ومن ثم يقع على [المدعى عليها] عبء إثبات الوقائع التي يقوم عليها دفعها.' },
    { id: 'a4', lang: 'ar', title: 'المصروفات', text: 'إلزام [المدعى عليها] بكامل مصروفات التحكيم، بما فيها أتعاب هيئة التحكيم ومصروفاتها والرسوم الإدارية لـ[المركز]، وأتعاب المحاماة والمصروفات التي تكبدتها [المدعية]، مع الفوائد المستحقة عليها.' }];
  const TPL = {
    en: { memorial: ['Introduction', 'The Parties', 'Procedural History', 'Statement of Facts', 'Jurisdiction', 'Merits', 'Quantum', 'Request for Relief'],
      counter: ['Introduction', 'Procedural History', 'Response to the Statement of Facts', 'Objections to Jurisdiction and Admissibility', 'Response on the Merits', 'Response on Quantum', 'Request for Relief'],
      reply: ['Introduction', 'Reply on the Facts', 'Jurisdiction', 'Merits', 'Quantum', 'Request for Relief'],
      rejoinder: ['Introduction', 'Rejoinder on the Facts', 'Objections to Jurisdiction', 'Response on the Merits', 'Response on Quantum', 'Request for Relief'],
      phb: ['Introduction', 'Evidence at the Hearing', 'Questions from the Tribunal', 'Jurisdiction', 'Merits', 'Quantum', 'Costs', 'Request for Relief'] },
    ar: { memorial: ['مقدمة', 'الأطراف', 'الإجراءات', 'الوقائع', 'الاختصاص', 'الموضوع', 'التعويض', 'الطلبات الختامية'],
      counter: ['مقدمة', 'الإجراءات', 'الرد على الوقائع', 'الدفوع بعدم الاختصاص وعدم القبول', 'الرد في الموضوع', 'الرد بشأن التعويض', 'الطلبات الختامية'],
      reply: ['مقدمة', 'الرد بشأن الوقائع', 'الاختصاص', 'الموضوع', 'التعويض', 'الطلبات الختامية'],
      rejoinder: ['مقدمة', 'التعقيب بشأن الوقائع', 'الدفوع بعدم الاختصاص', 'الرد في الموضوع', 'الرد بشأن التعويض', 'الطلبات الختامية'],
      phb: ['مقدمة', 'الأدلة المقدمة في جلسة المرافعة', 'أسئلة هيئة التحكيم', 'الاختصاص', 'الموضوع', 'التعويض', 'المصروفات', 'الطلبات الختامية'] } };
  const TPLN = { memorial: 'Memorial', counter: 'Counter-Memorial', reply: 'Reply', rejoinder: 'Rejoinder', phb: 'Post-Hearing Brief' };

  /* ---------- helpers ---------- */
  const api15 = () => Office.context.requirements.isSetSupported('WordApi', '1.5');
  let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => t.style.display = 'none', 4000); }
  function status(m) { $('#status').textContent = m; }
  async function run(fn, okMsg) {
    try { const r = await Word.run(fn); if (okMsg) toast(okMsg); return r; }
    catch (e) { console.error(e); toast('Word could not complete that: ' + (e.message || e)); return null; }
  }
  let saveT;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      Office.context.document.settings.set('mdd', ST);
      Office.context.document.settings.saveAsync(r => status(r.status === Office.AsyncResultStatus.Succeeded ? 'Stored in this document' : 'Could not store data'));
    }, 300);
  }
  function load() {
    const s = Office.context.document.settings.get('mdd');
    if (s) ST = Object.assign(MDD.blankState(), s, { po: Object.assign(MDD.blankState().po, s.po || {}) });
    try { LIBX = JSON.parse(localStorage.getItem('mdd-lib') || '[]'); } catch (e) { LIBX = []; }
  }
  const saveLib = () => { try { localStorage.setItem('mdd-lib', JSON.stringify(LIBX)); } catch (e) { } };
  function splitFn(s) { // same syntax as the Desk: ^[footnote]
    const out = []; let i = 0, buf = ''; s = String(s || '');
    while (i < s.length) {
      if (s[i] === '^' && s[i + 1] === '[') { let d = 1, j = i + 2; while (j < s.length && d) { if (s[j] === '[') d++; else if (s[j] === ']') d--; j++; }
        if (d === 0) { if (buf) out.push({ fn: false, v: buf }); buf = ''; out.push({ fn: true, v: s.slice(i + 2, j - 1) }); i = j; continue; } }
      buf += s[i]; i++;
    }
    if (buf) out.push({ fn: false, v: buf }); return out;
  }
  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

  /* ---------- reading the document ---------- */
  async function readDoc() {
    return run(async ctx => {
      const ps = ctx.document.body.paragraphs;
      ps.load('items/text,items/styleBuiltIn,items/outlineLevel,items/isListItem,items/tableNestingLevel');
      await ctx.sync();
      const lists = ps.items.map(p => { if (!p.isListItem) return null; const li = p.listItemOrNullObject; li.load('listString'); return li; });
      let fns = null;
      if (api15()) fns = ps.items.map(p => { const c = p.footnotes; c.load('items/body/text'); return c; });
      await ctx.sync();
      const out = []; let body = 0;
      ps.items.forEach((p, pi) => {
        const text = (p.text || '').replace(/[\u0002\u0005]/g, '').trim();
        const f = fns ? fns[pi].items.map(n => n.body.text) : [];
        if (!text && !f.length) return;
        const hb = /^Heading([1-3])$/.exec(p.styleBuiltIn || '');
        const level = hb ? +hb[1] : (p.outlineLevel >= 1 && p.outlineLevel <= 3 && p.tableNestingLevel === 0 ? p.outlineLevel : 0);
        const ls = lists[pi] && !lists[pi].isNullObject ? String(lists[pi].listString || '').replace(/[.)]\s*$/, '') : '';
        if (!level) body++;
        out.push({ pi, text, level, fns: f, ref: level ? 'heading “' + short(text, 28) + '”' : (ls && /\d/.test(ls) ? '¶' + ls : 'paragraph ' + body) });
      });
      return out;
    });
  }
  async function goTo(pi) {
    await run(async ctx => { const ps = ctx.document.body.paragraphs; ps.load('items'); await ctx.sync(); if (ps.items[pi]) ps.items[pi].select(); await ctx.sync(); });
  }

  /* ---------- renumbering inside the document (body and footnotes) ---------- */
  async function applyMap(map) {
    const keys = Object.keys(map); if (!keys.length) return 0;
    return run(async ctx => {
      const bodies = [ctx.document.body];
      if (api15()) { const f = ctx.document.body.footnotes; f.load('items'); await ctx.sync(); f.items.forEach(n => bodies.push(n.body)); }
      const tok = k => 'MDDTOK' + keys.indexOf(k) + 'Z';
      const pass1 = [];
      for (const b of bodies) for (const k of keys) { const r = b.search('<' + k + '>', { matchWildcards: true, matchCase: true }); r.load('items'); pass1.push([k, r]); }
      await ctx.sync();
      let n = 0;
      for (const [k, r] of pass1) for (const it of r.items) { it.insertText(tok(k), 'Replace'); n++; }
      await ctx.sync();
      const pass2 = [];
      for (const b of bodies) for (const k of keys) { const r = b.search(tok(k), { matchCase: true }); r.load('items'); pass2.push([k, r]); }
      await ctx.sync();
      for (const [k, r] of pass2) for (const it of r.items) it.insertText(map[k], 'Replace');
      await ctx.sync();
      return n;
    });
  }
  async function withRenumber(fn, what) {
    const before = labels(ST.reg); fn(); const map = renumberMap(before, labels(ST.reg));
    for (const r of ST.reb) r.note = MDD.rewriteText(r.note || '', map);
    save(); render();
    const n = await applyMap(map);
    toast(`${what}. ${n || 0} reference${n === 1 ? '' : 's'} in the document updated.`);
  }

  /* ---------- inserting ---------- */
  function citeText(r, l) {
    if (r.cat === 'ex') return `${r.title}${r.date ? ', ' + fmtDate(r.date) : ''} (${l}).`;
    if (r.cat === 'ws' || r.cat === 'er') return `${r.title}, ¶ __ (${l}).`;
    return `${r.title} (${l}).`;
  }
  async function insertCite(id, asFn) {
    const l = labels(ST.reg)[id], r = ST.reg.find(x => x.id === id);
    if (asFn && !api15()) return toast('Footnotes need Microsoft 365, Word 2021 or later, or Word on the web.');
    await run(async ctx => {
      const sel = ctx.document.getSelection();
      if (asFn) sel.insertFootnote(citeText(r, l));
      else { const t = sel.insertText(l, 'End'); t.select('End'); }
      await ctx.sync();
    }, asFn ? 'Footnote inserted' : l + ' inserted');
  }
  async function insertClause(c) {
    const parts = splitFn(c.text), main = parts.filter(p => !p.fn).map(p => p.v).join(''), notes = parts.filter(p => p.fn).map(p => p.v.replace(/\*/g, ''));
    const plain = main.replace(/\*/g, ''), italics = [...main.matchAll(/\*([^*]+)\*/g)].map(m => m[1]);
    await run(async ctx => {
      const sel = ctx.document.getSelection();
      const p = sel.paragraphs.getLast().insertParagraph(plain + (notes.length && !api15() ? ' [' + notes.join('; ') + ']' : ''), 'After');
      for (const it of italics) { const rs = p.search(it, { matchCase: true }); rs.load('items'); await ctx.sync(); rs.items.forEach(x => x.font.italic = true); }
      if (notes.length && api15()) for (const n of notes) p.getRange('Content').insertFootnote(n);
      p.select('End');
      await ctx.sync();
    }, 'Clause inserted. Fill in the bracketed parts.');
  }
  async function insertIndex(cat) {
    const L = labels(ST.reg), items = ST.reg.filter(r => (cat === 'wit' ? (r.cat === 'ws' || r.cat === 'er') : r.cat === cat) && r.side === ST.side);
    if (!items.length) return toast('No items of ours in that register yet.');
    const ar = ST.lang === 'ar';
    const values = [[ar ? 'الرقم' : 'No.', ar ? 'الوصف' : 'Description', ar ? 'التاريخ' : 'Date']].concat(items.map(r => [L[r.id], r.title, r.date ? fmtDate(r.date) : '']));
    await run(async ctx => {
      const sel = ctx.document.getSelection();
      const t = sel.paragraphs.getLast().insertTable(values.length, 3, 'After', values);
      t.headerRowCount = 1; t.getBorder('All').type = 'Single';
      await ctx.sync();
    }, 'Index inserted');
  }
  async function insertTemplate(kind, atEnd) {
    const heads = TPL[ST.lang === 'ar' ? 'ar' : 'en'][kind];
    await run(async ctx => {
      let anchor = atEnd ? null : ctx.document.getSelection().paragraphs.getLast();
      const body = ctx.document.body;
      for (const h of heads) {
        const hp = anchor ? anchor.insertParagraph(h, 'After') : body.insertParagraph(h, 'End');
        hp.styleBuiltIn = 'Heading1';
        const bp = hp.insertParagraph('', 'After'); bp.styleBuiltIn = 'Normal';
        anchor = bp;
      }
      await ctx.sync();
    }, 'Headings inserted with Word’s Heading 1 style');
  }

  /* ---------- rebuttal links (hidden content controls) ---------- */
  async function linkReb(id) {
    const r = ST.reb.find(x => x.id === id);
    await run(async ctx => {
      const sel = ctx.document.getSelection(); sel.load('text'); await ctx.sync();
      if (!sel.text.trim()) { toast('First select the passage in the document that answers this argument.'); return; }
      const cc = sel.insertContentControl(); cc.tag = 'mdd-reb-' + id; cc.title = 'Answers ' + short(r.ref, 40); cc.appearance = 'Hidden';
      await ctx.sync(); r.linked = (r.linked || 0) + 1; if (r.st === 'open') r.st = 'partial'; save(); render(); toast('Passage linked');
    });
  }
  async function gotoReb(id) {
    await run(async ctx => { const c = ctx.document.contentControls.getByTag('mdd-reb-' + id); c.load('items'); await ctx.sync();
      if (!c.items.length) { toast('No linked passage found; it may have been deleted.'); return; } c.items[0].select(); await ctx.sync(); });
  }
  async function unlinkReb(id) {
    await run(async ctx => { const c = ctx.document.contentControls.getByTag('mdd-reb-' + id); c.load('items'); await ctx.sync(); c.items.forEach(x => x.delete(true)); await ctx.sync(); });
    const r = ST.reb.find(x => x.id === id); r.linked = 0; save(); render();
  }

  /* ---------- views ---------- */
  const TABS = [['check', 'Check'], ['reg', 'Register'], ['reb', 'Rebuttals'], ['lib', 'Clauses'], ['setup', 'Setup']];
  function render() {
    $('#tabs').innerHTML = TABS.map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" data-a="tab" data-v="${k}">${t}</button>`).join('');
    $('#main').innerHTML = ({ check: vCheck, reg: vReg, reb: vReb, lib: vLib, setup: vSetup })[tab]();
  }
  function vCheck() {
    const C = lastCheck, lim = +ST.po.words || 0;
    const d = ST.po.deadline ? Math.ceil((new Date(ST.po.deadline + 'T23:59') - new Date()) / 864e5) : null;
    return `<div class="row"><button class="pri" data-a="runCheck">Check this document</button>${!api15() ? '<span class="note">Footnotes are not read in this version of Word.</span>' : ''}</div>
    ${C ? `<div class="card" style="margin-top:10px"><div class="row" style="justify-content:space-between"><div><div class="note">Words${ST.po.fnCount ? ' incl. footnotes' : ''}</div><div class="big">${C.words.toLocaleString('en-GB')}</div><div class="note">${lim ? 'of ' + lim.toLocaleString('en-GB') : 'no limit set'}</div></div>
      <div><div class="note">Days to filing</div><div class="big">${d === null ? '—' : d}</div></div></div>
      <p style="margin:8px 0 0"><span class="chip bad">${C.issues.filter(i => i.sev === 'bad').length} to fix</span> <span class="chip warn">${C.issues.filter(i => i.sev === 'warn').length} to review</span></p></div>
      ${C.issues.map(i => `<div class="iss" ${i.i != null ? `data-a="go" data-i="${i.i}" title="Go to this place"` : ''}><span class="chip ${i.sev}">${i.sev === 'bad' ? 'Fix' : i.sev === 'warn' ? 'Review' : 'Note'}</span><div><div class="note">${esc(i.area)}</div>${esc(i.msg)}</div></div>`).join('') || '<p>No issues found.</p>'}`
      : `<p class="note">Reads the open document, including footnotes, and flags citations missing from the register, unverified authorities, factual paragraphs with no evidence cited, defined-term problems, unanswered arguments and breaches of the word limit. Click an issue to jump to it.</p><p class="note">Headings are recognised by Word’s Heading styles or outline levels. A Heading 1 containing “Facts” or «الوقائع» marks a facts section.</p>`}`;
  }
  function vReg() {
    const L = labels(ST.reg), items = ST.reg.filter(r => r.cat === regCat);
    return `<div class="seg">${Object.entries(CATN).map(([k, t]) => `<button class="${regCat === k ? 'on' : ''}" data-a="cat" data-v="${k}">${t}</button>`).join('')}</div>
    ${items.map(r => `<div class="it"><div class="n">${L[r.id]}${r.side !== ST.side ? '<div class="note">theirs</div>' : ''}</div><div>
      <input dir="auto" data-f="title" data-id="${r.id}" value="${esc(r.title)}" aria-label="Title">
      <div class="row" style="margin-top:4px"><button data-a="cite" data-id="${r.id}" title="Insert the number at the cursor">Cite</button><button data-a="fn" data-id="${r.id}" title="Insert a footnote citing this item">Footnote</button>
      ${r.cat === 'auth' ? `<label style="display:flex;gap:4px;margin:0;align-items:center"><input type="checkbox" data-f="verified" data-id="${r.id}" ${r.verified ? 'checked' : ''} style="width:auto;min-height:0">verified</label>` : ''}
      <span style="flex:1"></span><button class="x" data-a="mv" data-d="-1" data-id="${r.id}" title="Move up">↑</button><button class="x" data-a="mv" data-d="1" data-id="${r.id}" title="Move down">↓</button><button class="x" data-a="insB" data-id="${r.id}" title="Insert new item before">+</button><button class="x" data-a="del" data-id="${r.id}" title="Delete">✕</button></div></div></div>`).join('') || '<p class="note">No items yet.</p>'}
    <h2>Add to ${CATN[regCat].toLowerCase()}</h2>
    <label>Title<input id="nT" dir="auto"></label><div class="row"><label style="flex:1">Date<input id="nD" type="date"></label><label style="flex:1">Side<select id="nS"><option value="${ST.side}">Ours</option><option value="${ST.side === 'C' ? 'R' : 'C'}">Theirs</option></select></label></div>
    <button class="pri" data-a="add">Add</button>
    <label style="margin-top:12px">Bulk add, one per line (optionally <code>YYYY-MM-DD | title</code>)<textarea id="bulk" rows="3" dir="auto"></textarea></label><button data-a="bulk">Add all</button>
    <h2>Index for filing</h2><p class="note">Inserts a table of our items after the paragraph where the cursor is.</p>
    <div class="row"><button data-a="idx" data-v="ex">Exhibits</button><button data-a="idx" data-v="auth">Authorities</button><button data-a="idx" data-v="wit">Witnesses &amp; experts</button></div>
    <p class="note">Moving, inserting or deleting an item renumbers the register and every matching reference in the document and its footnotes. Use Word’s Undo if needed.</p>`;
  }
  function vReb() {
    const S = { open: 'Unanswered', partial: 'Partly answered', answered: 'Answered', deliberate: 'Not answered (deliberate)' };
    return `<p class="note">Log each argument in the other side’s submission. Select the passage in your draft that answers it and click Link.</p>
    ${ST.reb.map(r => `<div class="card"><div class="row"><input data-f="ref" data-r="${r.id}" value="${esc(r.ref)}" style="width:100px" aria-label="Their reference"><select data-f="st" data-r="${r.id}" style="flex:1">${Object.entries(S).map(([k, t]) => `<option value="${k}" ${r.st === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <textarea rows="2" dir="auto" data-f="sum" data-r="${r.id}" style="margin-top:4px" aria-label="Their argument">${esc(r.sum)}</textarea>
      <div class="row" style="margin-top:4px"><select data-f="pri" data-r="${r.id}" style="width:auto">${['high', 'medium', 'low'].map(k => `<option ${r.pri === k ? 'selected' : ''}>${k}</option>`).join('')}</select>
      <button data-a="link" data-id="${r.id}">Link selection</button>${r.linked ? `<button data-a="gotoReb" data-id="${r.id}">Go to answer</button><button class="x" data-a="unlink" data-id="${r.id}">Unlink</button>` : ''}<span style="flex:1"></span><button class="x" data-a="delReb" data-id="${r.id}">✕</button></div></div>`).join('') || '<p class="note">Nothing logged yet.</p>'}
    <button class="pri" data-a="addReb">Add argument</button>`;
  }
  function vLib() {
    const all = LIB.concat(LIBX);
    return `<p class="note">Inserted after the paragraph where the cursor is. Footnotes in a clause become real Word footnotes.</p>
    ${all.map(c => `<div class="card" dir="${c.lang === 'ar' ? 'rtl' : 'ltr'}"><b>${esc(c.title)}</b><div class="note" style="margin:4px 0">${esc(short(c.text.replace(/\^\[[^\]]*\]/g, ''), 160))}</div><div class="row"><button data-a="clause" data-id="${c.id}">Insert</button>${c.custom ? `<button class="x" data-a="delClause" data-id="${c.id}">Delete</button>` : ''}</div></div>`).join('')}
    <h2>Save your own</h2><button data-a="saveSel">Save selected text as a clause</button>`;
  }
  function vSetup() {
    const F = (l, f, v, t) => `<label>${l}<input data-s="${f}" value="${esc(v)}" type="${t || 'text'}" dir="auto"></label>`;
    return `<h2 style="margin-top:0">Matter</h2>${F('Matter name', 'name', ST.name)}${F('Claimant', 'cl', ST.cl)}${F('Respondent', 're', ST.re)}
    <label>We act for<select data-s="side"><option value="C" ${ST.side === 'C' ? 'selected' : ''}>Claimant (C-, CL-, CWS-, CER-)</option><option value="R" ${ST.side === 'R' ? 'selected' : ''}>Respondent (R-, RL-, RWS-, RER-)</option></select></label>
    <label>Language of the submission<select data-s="lang"><option value="en" ${ST.lang === 'en' ? 'selected' : ''}>English</option><option value="ar" ${ST.lang === 'ar' ? 'selected' : ''}>Arabic</option></select></label>
    <h2>Procedural Order No. 1</h2><label>Word limit<input data-p="words" type="number" min="0" value="${esc(ST.po.words)}"></label><label>Filing deadline<input data-p="deadline" type="date" value="${esc(ST.po.deadline)}"></label>
    <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-p="fnCount" ${ST.po.fnCount ? 'checked' : ''} style="width:auto;min-height:0">Footnotes count towards the limit</label>
    <h2>Defined terms to police</h2><p class="note">Definitions such as (the “Treaty”) are found automatically. Add a term to catch variants, e.g. Treaty → BIT, the Agreement.</p>
    ${ST.terms.map(t => `<div class="row" style="margin-bottom:4px"><input data-t="term" data-id="${t.id}" value="${esc(t.term)}" placeholder="Term" style="flex:1" dir="auto"><input data-t="variants" data-id="${t.id}" value="${esc(t.variants)}" placeholder="Variants, comma separated" style="flex:2" dir="auto"><button class="x" data-a="delTerm" data-id="${t.id}">✕</button></div>`).join('')}
    <button data-a="addTerm">Add term</button>
    <h2>Skeleton headings</h2><div class="row"><select id="tplK" style="flex:1">${Object.entries(TPLN).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select><button data-a="tpl">Insert at cursor</button></div>
    <h2>Bring in data from the Desk</h2><p class="note">In the Memorial Drafting Desk, use Export &amp; backup → Download backup, then choose the file here. The register, rebuttals, terms and limits of one matter are copied into this document.</p>
    <input type="file" id="deskFile" accept=".json,application/json"><div id="deskPick"></div>
    <p class="note" style="margin-top:14px">Everything in this panel is stored inside this Word document, so it travels with the file. Save the document to keep changes.</p>`;
  }

  /* ---------- events ---------- */
  document.addEventListener('input', e => {
    const t = e.target, v = t.type === 'checkbox' ? t.checked : t.value;
    if (t.dataset.f && t.dataset.id) { const r = ST.reg.find(x => x.id === t.dataset.id); if (r) r[t.dataset.f] = v; save(); }
    else if (t.dataset.f && t.dataset.r) { const r = ST.reb.find(x => x.id === t.dataset.r); if (r) r[t.dataset.f] = v; save(); }
    else if (t.dataset.s) { ST[t.dataset.s] = v; save(); if (t.tagName === 'SELECT') render(); }
    else if (t.dataset.p) { ST.po[t.dataset.p] = v; save(); }
    else if (t.dataset.t) { const x = ST.terms.find(z => z.id === t.dataset.id); if (x) x[t.dataset.t] = v; save(); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'deskFile' && t.files[0]) t.files[0].text().then(s => {
      let d; try { d = JSON.parse(s); } catch (_) { return toast('That file is not a Desk backup.'); }
      const ms = Object.values(d.matters || {}); if (!ms.length) return toast('No matters found in that file.');
      window.__desk = ms;
      $('#deskPick').innerHTML = '<label>Matter<select id="deskM">' + ms.map((m, i) => `<option value="${i}">${esc(m.name)}</option>`).join('') + '</select></label><button class="pri" data-a="deskImport">Copy into this document</button>';
    });
  });
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const a = el.dataset.a, id = el.dataset.id;
    const A = {
      tab: () => { tab = el.dataset.v; render(); },
      runCheck: async () => { el.disabled = true; status('Reading document…'); const p = await readDoc(); el.disabled = false; status(''); if (!p) return; lastParas = p; lastCheck = MDD.checkDoc(p, ST); render(); },
      go: () => { const p = lastParas[+el.dataset.i]; if (p) goTo(p.pi); },
      cat: () => { regCat = el.dataset.v; render(); },
      cite: () => insertCite(id, false), fn: () => insertCite(id, true),
      mv: () => { const d = +el.dataset.d, i = ST.reg.findIndex(r => r.id === id), r = ST.reg[i]; let j = i + d;
        while (j >= 0 && j < ST.reg.length && !(ST.reg[j].cat === r.cat && ST.reg[j].side === r.side)) j += d;
        if (j < 0 || j >= ST.reg.length) return; withRenumber(() => { [ST.reg[i], ST.reg[j]] = [ST.reg[j], ST.reg[i]]; }, 'Moved and renumbered'); },
      insB: () => { const r = ST.reg.find(x => x.id === id); const title = ($('#nT') || {}).value || '';
        if (!title.trim()) { toast('Type the new item’s title in “Add” below first, then click + on the item it should precede.'); $('#nT') && $('#nT').focus(); return; }
        withRenumber(() => { ST.reg.splice(ST.reg.indexOf(r), 0, { id: uid(), cat: r.cat, side: r.side, title: title.trim(), date: $('#nD').value, verified: r.cat !== 'auth', notes: '' }); }, 'Inserted and renumbered'); },
      del: () => { const r = ST.reg.find(x => x.id === id); if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Delete?'; return; }
        withRenumber(() => { ST.reg = ST.reg.filter(x => x !== r); }, 'Deleted and renumbered; citations of it are marked [DELETED]'); },
      add: () => { const t = $('#nT').value.trim(); if (!t) return toast('Type a title'); ST.reg.push({ id: uid(), cat: regCat, side: $('#nS').value, title: t, date: $('#nD').value, verified: regCat !== 'auth', notes: '' }); save(); render(); toast('Added as ' + labels(ST.reg)[ST.reg[ST.reg.length - 1].id]); },
      bulk: () => { const lines = $('#bulk').value.split('\n').map(s => s.trim()).filter(Boolean); for (const l of lines) { const m = l.match(/^(\d{4}-\d{2}-\d{2})\s*\|\s*(.+)$/); ST.reg.push({ id: uid(), cat: regCat, side: ST.side, title: m ? m[2] : l, date: m ? m[1] : '', verified: regCat !== 'auth', notes: '' }); } save(); render(); toast(`Added ${lines.length}`); },
      idx: () => insertIndex(el.dataset.v),
      addReb: () => { ST.reb.push({ id: uid(), ref: '', sum: '', pri: 'medium', st: 'open', note: '' }); save(); render(); },
      delReb: () => { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Delete?'; return; } ST.reb = ST.reb.filter(x => x.id !== id); save(); render(); },
      link: () => linkReb(id), gotoReb: () => gotoReb(id), unlink: () => unlinkReb(id),
      clause: () => insertClause(LIB.concat(LIBX).find(c => c.id === id)),
      delClause: () => { LIBX = LIBX.filter(c => c.id !== id); saveLib(); render(); },
      saveSel: async () => { const t = await run(async ctx => { const s = ctx.document.getSelection(); s.load('text'); await ctx.sync(); return s.text; });
        if (!t || !t.trim()) return toast('Select some text in the document first.');
        LIBX.push({ id: uid(), lang: /[؀-ۿ]/.test(t) ? 'ar' : 'en', title: short(t.trim(), 50), text: t.trim(), custom: true }); saveLib(); render(); toast('Saved to your clauses'); },
      addTerm: () => { ST.terms.push({ id: uid(), term: '', def: '', variants: '' }); save(); render(); },
      delTerm: () => { ST.terms = ST.terms.filter(t => t.id !== id); save(); render(); },
      tpl: () => insertTemplate($('#tplK').value, false),
      deskImport: () => { const M = window.__desk[+$('#deskM').value]; ST = Object.assign(ST, MDD.fromDesk(M)); save(); render(); toast('Copied “' + M.name + '” into this document'); }
    };
    if (A[a]) A[a]();
  });

  Office.onReady(info => {
    if (info.host !== Office.HostType.Word) { $('#main').innerHTML = '<p>This add-in works in Microsoft Word.</p>'; return; }
    if (!Office.context.requirements.isSetSupported('WordApi', '1.3')) { $('#main').innerHTML = '<p>This version of Word is too old for the add-in. Microsoft 365, Word 2019 or later, or Word on the web is needed.</p>'; return; }
    load(); render();
  });
})();
