import { client, checker, adminClient, teacher, SUBS } from './lib.mjs';
import { readFileSync, mkdtempSync, mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

// Fassung Zyklus 1 (Entscheide 01.12.2026): Einlesen von Spalte F, Zuordnung, Pflicht, Sperre, «neu beginnen»
const require = createRequire(import.meta.url);
const DKCore = require('../lib/core.cjs');
const ROOT = new URL('..', import.meta.url).pathname;
const ITEMS = JSON.parse(readFileSync(join(ROOT, 'lib/items.json'), 'utf8'));
const allAnswers = (v = 3) => Object.fromEntries(SUBS.map((s) => [s.id, v]));

export function einlesen() {
  const { ok, res } = checker('Fassung Zyklus 1: Einlesen');
  // Excel frisch einlesen (in einem leeren Ordner) und mit der eingecheckten items.json vergleichen
  const dir = mkdtempSync(join(tmpdir(), 'dk-items-'));
  mkdirSync(join(dir, 'data'));
  copyFileSync(join(ROOT, 'data/excel_to_json.py'), join(dir, 'data/excel_to_json.py'));
  copyFileSync(join(ROOT, 'data/items_master.xlsx'), join(dir, 'data/items_master.xlsx'));
  execFileSync('python3', ['data/excel_to_json.py'], { cwd: dir, stdio: 'ignore' });
  const fresh = JSON.parse(readFileSync(join(dir, 'data/items.json'), 'utf8'));
  ok(JSON.stringify(fresh) === JSON.stringify(ITEMS), 'items.json entspricht der Excel (Spalten E und F eingelesen)');
  const subs = ITEMS.areas.flatMap((a) => a.subareas);
  const levels = subs.flatMap((s) => s.levels);
  ok(ITEMS.areas.length === 6 && subs.length === 22 && levels.length === 132, 'Gleiche Struktur: 6 Bereiche, 22 Teilbereiche, 132 Aussagen');
  ok(levels.filter((l) => l.z1).length >= 80 && subs.filter((s) => s.introZ1).length === 17, 'Eigene Aussagen und 17 Einleitungen für Zyklus 1');
  ok(levels.every((l) => !l.z1 || (l.z1.rich !== l.rich && l.z1.text === l.z1.rich.replace(/\*\*/g, ''))), 'Nur abweichende Texte als Fassung Zyklus 1 gespeichert, Fettdruck übernommen');
  ok(!JSON.stringify(ITEMS).includes('ß'), 'Kein «ß» in den Texten');
  // Heutige Fassung = Spalte E, unverändert
  const std = DKCore.forFassung(ITEMS, 'standard');
  const z1 = DKCore.forFassung(ITEMS, 'z1');
  ok(std.areas.every((a, i) => a.subareas.every((s, j) => s.intro === ITEMS.areas[i].subareas[j].intro && s.levels.every((l, k) => l.rich === ITEMS.areas[i].subareas[j].levels[k].rich))), 'Heutige Fassung zeigt Spalte E');
  const s31 = z1.areas[2].subareas[0];
  ok(s31.intro === ITEMS.areas[2].subareas[0].introZ1 && s31.intro !== ITEMS.areas[2].subareas[0].intro, 'Fassung Zyklus 1: eigene Einleitung (3.1)');
  ok(z1.areas.every((a, i) => a.subareas.every((s, j) => s.levels.every((l, k) => {
    const o = ITEMS.areas[i].subareas[j].levels[k];
    return l.itemId === o.itemId && l.rich === (o.z1 ? o.z1.rich : o.rich);
  }))), 'Fassung Zyklus 1: eigene Aussage, sonst Spalte E; gleiche Item-IDs');
  ok(std.version !== z1.version && z1.version === ITEMS.fassungen.z1.version && std.version === ITEMS.version, 'Eigene Instrumentversion pro Fassung');
  ok(DKCore.forFassung(ITEMS, undefined).fassung === 'standard', 'Ohne Angabe: heutige Fassung (ältere Teilnahmen und Dateien)');
  // Zuordnung
  const F = DKCore.fassungFor;
  ok(F({ zyklus: 'Zyklus 1' }) === 'z1' && F({ zyklus: 'Zyklus 2' }) === 'standard' && F({ zyklus: 'Zyklus 3' }) === 'standard', 'Zyklus 1 → Fassung Zyklus 1, Zyklus 2 und 3 → heutige Fassung');
  ok(F({ zyklus: 'Zyklusübergreifend', hauptzyklus: 'Zyklus 1' }) === 'z1' && F({ zyklus: 'Zyklusübergreifend', hauptzyklus: 'Zyklus 3' }) === 'standard', 'Zyklusübergreifend: Hauptzyklus entscheidet');
  ok(F({}) === null && F({ zyklus: 'Zyklusübergreifend' }) === null, 'Ohne Zyklus bzw. Hauptzyklus: keine Fassung');
  return res;
}

export default async function (B) {
  const { ok, expectErr, res } = checker('Fassung Zyklus 1: Server');
  const ad = await adminClient(B);
  const imp = await ad('POST', 'admin/import', { rows: [{ traeger: 'Gemeinde Lachen', kind: 'primar', name: 'Rita', email: 'rita@lachen.ch' }] });
  const rek = client(B); await rek('POST', 'invite/' + imp.rows[0].token, { username: 'rita.r', password: 'sicheres-pw-2026' });
  await rek('POST', 'leitung/schools', { name: 'Schulhaus See' });
  const { id: round } = await ad('POST', 'admin/rounds', { title: 'Vorgabe' });
  await rek('POST', 'leitung/campaigns', { roundId: round });
  const camp = (await rek('GET', 'leitung/campaigns'))[0];
  const tok = camp.links[0].token;
  await rek('PUT', `leitung/campaigns/${camp.id}/block`, { block: { title: 'Fragen', questions: [{ type: 'scale', text: 'Eigene Frage' }] } });
  const qid = (await rek('GET', 'leitung/campaigns'))[0].custom_block.questions[0].id;

  // Zuordnung beim Start
  const t1 = client(B); const s1 = await t1('POST', `c/${tok}/start`, { context: { zyklus: 'Zyklus 1' } });
  let r1 = (await t1('GET', 'me')).responses[0];
  ok(r1.fassung === 'z1' && r1.instrument_version === ITEMS.fassungen.z1.version, 'Zyklus 1: Fassung Zyklus 1 und deren Version gespeichert');
  const t2 = client(B); const s2 = await t2('POST', `c/${tok}/start`, { context: { zyklus: 'Zyklus 2' } });
  ok((await t2('GET', 'me')).responses[0].fassung === 'standard', 'Zyklus 2: heutige Fassung');
  const t3 = client(B); await t3('POST', `c/${tok}/start`, { context: { zyklus: 'Zyklusübergreifend', hauptzyklus: 'Zyklus 1' } });
  const r3 = (await t3('GET', 'me')).responses[0];
  ok(r3.fassung === 'z1' && r3.context.zyklus === 'Zyklusübergreifend' && r3.context.hauptzyklus === 'Zyklus 1', 'Zyklusübergreifend: Zyklus bleibt, Hauptzyklus bestimmt die Fassung');
  const t4 = client(B); const s4 = await t4('POST', `c/${tok}/start`, { context: { zyklus: 'Zyklusübergreifend', hauptzyklus: 'Zyklus 3' } });
  ok((await t4('GET', 'me')).responses[0].fassung === null, 'Hauptzyklus ausserhalb der Zyklen des Schulhauses wird nicht übernommen');

  // Pflicht
  await expectErr(t4('PUT', 'me/responses/' + s4.responseId, { answers: { '1.1': 3 }, context: { zyklus: 'Zyklusübergreifend' } }), 422, 'Ohne Zyklus bzw. Hauptzyklus keine Antworten');
  await expectErr(t4('POST', `me/responses/${s4.responseId}/submit`), 422, 'Ohne Zyklus kein Abschluss');
  const t5 = client(B); const s5 = await t5('POST', `c/${tok}/start`, { context: {} });
  await expectErr(t5('PUT', 'me/responses/' + s5.responseId, { answers: { '1.1': 3 }, context: {} }), 422, 'Zyklus ist Pflicht');
  await t5('PUT', 'me/responses/' + s5.responseId, { answers: {}, context: { zyklus: 'Zyklus 1' } });
  ok((await t5('GET', 'me')).responses[0].fassung === 'z1', 'Vor der ersten Antwort: Zyklus frei wählbar');
  await t5('PUT', 'me/responses/' + s5.responseId, { answers: {}, context: { zyklus: 'Zyklus 2' } });
  ok((await t5('GET', 'me')).responses[0].fassung === 'standard', 'Wechsel vor der ersten Antwort ändert die Fassung');

  // Sperre ab der ersten gespeicherten Antwort
  await t1('PUT', 'me/responses/' + s1.responseId, { answers: { '1.1': 4 }, context: { zyklus: 'Zyklus 1' } });
  const put = await t1('PUT', 'me/responses/' + s1.responseId, { answers: { '1.1': 4 }, context: { zyklus: 'Zyklus 2', funktion: 'Klassenlehrperson' } });
  r1 = (await t1('GET', 'me')).responses[0];
  ok(r1.context.zyklus === 'Zyklus 1' && r1.fassung === 'z1' && put.context.zyklus === 'Zyklus 1', 'Nach der ersten Antwort: Zyklus gesperrt');
  ok(r1.context.funktion === 'Klassenlehrperson', 'Funktion bleibt änderbar');
  // Eigene Fragen sperren nicht
  await t2('PUT', 'me/responses/' + s2.responseId, { answers: {}, context: { zyklus: 'Zyklus 2' }, custom_answers: { [qid]: 2 } });
  await t2('PUT', 'me/responses/' + s2.responseId, { answers: {}, context: { zyklus: 'Zyklus 1' }, custom_answers: { [qid]: 2 } });
  ok((await t2('GET', 'me')).responses[0].fassung === 'z1', 'Antworten auf eigene Fragen sperren den Zyklus nicht');

  // «Neu beginnen» nach dem Abschliessen
  await t1('PUT', 'me/responses/' + s1.responseId, { answers: allAnswers(2), context: { zyklus: 'Zyklus 1' }, custom_answers: { [qid]: 4 } });
  await t1('POST', `me/responses/${s1.responseId}/submit`);
  await t1('POST', `me/responses/${s1.responseId}/restart`);
  r1 = (await t1('GET', 'me')).responses[0];
  ok(r1.status === 'draft' && !r1.submitted_at && Object.keys(r1.answers).length === 0, '«Neu beginnen»: Kompetenzantworten verworfen, Teilnahme wieder offen');
  ok(r1.custom_answers[qid] === 4, '«Neu beginnen»: Antworten auf eigene Fragen bleiben');
  await t1('PUT', 'me/responses/' + s1.responseId, { answers: allAnswers(5), context: { zyklus: 'Zyklus 2' }, custom_answers: { [qid]: 4 } });
  r1 = (await t1('GET', 'me')).responses[0];
  ok(r1.context.zyklus === 'Zyklus 2' && r1.fassung === 'standard' && r1.instrument_version === ITEMS.version, 'Nach «neu beginnen»: anderer Zyklus und andere Fassung');
  await t1('POST', `me/responses/${s1.responseId}/submit`);

  // Auswertung der Schule: beide Fassungen pro Teilbereich zusammen, mit Hinweis
  let agg = await rek('GET', 'leitung/aggregate?source=c:' + camp.id);
  ok(agg.n === 1 && agg.fassungen === null, 'Nur eine Fassung: kein Hinweis');
  await teacher(B, tok, { context: { zyklus: 'Zyklus 1' } });
  agg = await rek('GET', 'leitung/aggregate?source=c:' + camp.id);
  ok(agg.n === 2 && agg.fassungen && agg.fassungen.z1 === 1 && agg.fassungen.standard === 1, 'Beide Fassungen: zusammengefasst, Anzahl pro Fassung');
  ok(agg.zyklen.length === 2, 'Filter nach Zyklus wie bisher');

  // Geschlossene Erhebung: kein «neu beginnen»
  await rek('PATCH', `leitung/campaigns/${camp.id}`, { status: 'closed' });
  await expectErr(t1('POST', `me/responses/${s1.responseId}/restart`), 409, 'Abgeschlossene Erhebung: «neu beginnen» nicht möglich');
  return res;
}
