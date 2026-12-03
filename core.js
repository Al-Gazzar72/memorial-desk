/* Memorial Drafting Desk for Word: shared logic (no Office dependency, testable in Node). */
(function (root) {
  const PFX = { ex: { C: 'C', R: 'R' }, auth: { C: 'CL', R: 'RL' }, ws: { C: 'CWS', R: 'RWS' }, er: { C: 'CER', R: 'RER' } };
  const CATN = { ex: 'Exhibits', auth: 'Authorities', ws: 'Witnesses', er: 'Experts' };
  const CITE = /\b(?:CL|RL|CWS|RWS|CER|RER|C|R)-\d+\b/g;
  const KIND_RE = [
    ['facts', /fact|الوقائع|وقائع/i], ['jurisdiction', /jurisdiction|admissib|اختصاص|القبول/i],
    ['quantum', /quantum|damage|compensation|valuation|تعويض/i], ['relief', /relief|الطلبات الختامية/i],
    ['merits', /merits|breach|liability|موضوع/i], ['intro', /introduc|summary|مقدمة|ملخص/i]];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wc = s => (String(s || '').match(/\S+/g) || []).length;
  const short = (s, n) => { s = String(s || ''); n = n || 60; return s.length > n ? s.slice(0, n - 1) + '…' : s; };

  function labels(reg) { const out = {}, cnt = {}; for (const r of reg) { const p = PFX[r.cat][r.side]; cnt[p] = (cnt[p] || 0) + 1; out[r.id] = p + '-' + cnt[p]; } return out; }
  /* Map old label -> new label (or a [DELETED] marker) after a change to the register. */
  function renumberMap(before, after) {
    const map = {};
    for (const id in before) { const a = before[id], b = after[id]; if (b === undefined) map[a] = '[DELETED:' + a.replace('-', '‑') + ']'; else if (a !== b) map[a] = b; }
    return map;
  }
  function rewriteText(s, map) { return String(s).replace(CITE, x => map[x] || x); }
  function kindOf(text) { for (const [k, re] of KIND_RE) if (re.test(text)) return k; return 'other'; }
  const where = (paras, idx) => idx.map(i => paras[i] ? paras[i].ref : '').filter(Boolean).join(', ');

  function termData(paras, terms) {
    const found = {};
    paras.forEach((p, i) => {
      const all = p.text + ' ' + (p.fns || []).join(' ');
      for (const pm of all.matchAll(/\(([^()]{0,160})\)/g))
        for (const q of pm[1].matchAll(/[“"«]([^”"»]{1,60})[”"»]/g)) { const t = q[1].trim(); if (/^[A-Z؀-ۿ]/.test(t)) (found[t] = found[t] || { defs: [] }).defs.push(i); }
    });
    for (const t of terms || []) { if (!t.term) continue; found[t.term] = found[t.term] || { defs: [] }; found[t.term].manual = t; }
    return Object.entries(found).map(([t, o]) => {
      const re = new RegExp('(?<![\\p{L}\\p{N}])' + escRe(t) + '(?![\\p{L}\\p{N}])', 'u');
      const defs = [...new Set(o.defs)], first = defs.length ? Math.min(...defs) : Infinity, before = [], after = [];
      paras.forEach((p, i) => { const s = (p.text + ' ' + (p.fns || []).join(' ')).replace(/\([^()]{0,160}\)/g, x => x.includes(t) ? '' : x); if (re.test(s)) (i < first ? before : after).push(i); });
      const vars = [];
      for (const v of String((o.manual && o.manual.variants) || '').split(',').map(s => s.trim()).filter(Boolean)) {
        const vr = new RegExp('(?<![\\p{L}\\p{N}])' + escRe(v) + '(?![\\p{L}\\p{N}])', 'u');
        const ids = []; paras.forEach((p, i) => { if (vr.test(p.text + ' ' + (p.fns || []).join(' '))) ids.push(i); }); if (ids.length) vars.push({ v, ids });
      }
      return { t, defs, before, after, vars, manual: o.manual };
    });
  }

  /* paras: [{text, level (0 = body, 1-3 = heading), fns: [footnote texts], ref: '¶12'}]; st: add-in state */
  function checkDoc(paras, st, now) {
    const I = [], add = (sev, area, msg, i) => I.push({ sev, area, msg, i });
    let kind = 'other', words = 0;
    const L = labels(st.reg), byLabel = {}; for (const r of st.reg) byLabel[L[r.id]] = r;
    const cites = {};
    paras.forEach((p, i) => {
      if (p.level === 1) kind = kindOf(p.text);
      p.kind = kind;
      words += wc(p.text) + (st.po.fnCount ? (p.fns || []).reduce((a, f) => a + wc(f), 0) : 0);
      const found = (p.text + ' ' + (p.fns || []).join(' ')).match(CITE) || [];
      for (const x of found) (cites[x] = cites[x] || []).includes(i) || cites[x].push(i);
      if ((p.text + (p.fns || []).join(' ')).includes('[DELETED:')) add('bad', 'Citations', `${p.ref} cites an item that was deleted from the register.`, i);
      if (p.level === 0 && kind === 'facts' && wc(p.text) > 12 && !found.length && !/\[no citation\]/i.test(p.text))
        add('warn', 'Evidence', `${p.ref} states facts without an exhibit or witness reference.`, i);
    });
    const lim = +st.po.words || 0;
    if (lim) { if (words > lim) add('bad', 'Limits', `Word count ${words.toLocaleString('en-GB')} exceeds the ${lim.toLocaleString('en-GB')}-word limit by ${(words - lim).toLocaleString('en-GB')}.`); else if (words > lim * 0.9) add('warn', 'Limits', `Word count ${words.toLocaleString('en-GB')} is within 10% of the limit.`); }
    if (st.po.deadline) { const d = Math.ceil((new Date(st.po.deadline + 'T23:59') - (now || new Date())) / 864e5); if (d < 0) add('bad', 'Deadline', `The filing deadline passed ${-d} days ago.`); else if (d <= 7) add('warn', 'Deadline', `${d} days to the filing deadline.`); }
    for (const [l, idx] of Object.entries(cites)) {
      const r = byLabel[l];
      if (!r) add('bad', 'Citations', `${l} is cited at ${where(paras, idx)} but is not in the register.`, idx[0]);
      else if (r.cat === 'auth' && !r.verified) add('warn', 'Authorities', `${l} (${short(r.title, 50)}) is cited but not yet verified.`, idx[0]);
    }
    for (const r of st.reg) if (r.side === st.side && !cites[L[r.id]]) add('info', 'Register', `${L[r.id]} (${short(r.title, 50)}) is not cited in this document.`);
    for (const t of termData(paras, st.terms)) {
      if (t.before.length && t.defs.length) add('warn', 'Defined terms', `“${t.t}” is used at ${where(paras, t.before)} before it is defined at ${where(paras, t.defs)}.`, t.before[0]);
      if (t.defs.length > 1) add('warn', 'Defined terms', `“${t.t}” is defined more than once (${where(paras, t.defs)}).`, t.defs[1]);
      for (const v of t.vars) add('warn', 'Defined terms', `“${v.v}” is used at ${where(paras, v.ids)} instead of the defined term “${t.t}”.`, v.ids[0]);
    }
    for (const r of st.reb || []) if (r.st === 'open') add(r.pri === 'high' ? 'bad' : 'warn', 'Rebuttal', `Unanswered: ${r.ref} (${short(r.sum, 70)})`);
    const o = { bad: 0, warn: 1, info: 2 }; I.sort((a, b) => o[a.sev] - o[b.sev]);
    return { issues: I, words, cites, labels: L };
  }

  /* Bring one matter from a Memorial Drafting Desk backup into the add-in's state. */
  function fromDesk(M) {
    return { name: M.name, side: M.side || 'C', lang: M.lang || 'en', cl: M.cl, re: M.re, reg: (M.reg || []).map(r => ({ id: r.id, cat: r.cat, side: r.side, title: r.title, date: r.date || '', verified: !!r.verified, notes: r.notes || '' })),
      reb: (M.reb || []).map(r => ({ id: r.id, ref: r.ref, sum: r.sum, pri: r.pri, st: r.st, note: r.note || '' })), terms: M.terms || [],
      po: { words: (M.po && M.po.words) || '', deadline: (M.po && M.po.deadline) || '', fnCount: !(M.po && M.po.fnCount === false) } };
  }
  const blankState = () => ({ name: '', side: 'C', lang: 'en', cl: 'Claimant', re: 'Respondent', reg: [], reb: [], terms: [], po: { words: '', deadline: '', fnCount: true } });

  root.MDD = { PFX, CATN, CITE, esc, escRe, wc, short, labels, renumberMap, rewriteText, kindOf, termData, checkDoc, fromDesk, blankState };
  if (typeof module !== 'undefined') module.exports = root.MDD;
})(typeof window !== 'undefined' ? window : globalThis);
