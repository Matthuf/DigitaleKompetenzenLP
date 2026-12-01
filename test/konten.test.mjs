import { client, checker, adminClient, startServer, ADMIN } from './lib.mjs';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// AVS-Konten (Entscheid 01.12.2026): A) Stellvertretung einladen und Passwort-Link, B) Notfallzugang über Vercel
const login = async (B, username, password) => { const c = client(B); const r = await c('POST', 'auth/login', { username, password }); return { c, r }; };

export default async function (B) {
  const { ok, expectErr, res } = checker('AVS-Konten: Stellvertretung');
  const ad = await adminClient(B);
  let d = await ad('GET', 'admin/admins');
  ok(d.users.length === 1 && d.users[0].self, 'Anfangs ein AVS-Konto, als eigenes markiert');
  await expectErr(ad('POST', 'admin/admins/invitations', {}), 400, 'Einladung braucht Name oder E-Mail');
  const inv = await ad('POST', 'admin/admins/invitations', { name: 'Vera Vertretung', email: 'vera@sz.ch' });
  ok(inv.token && inv.mail.status === null, 'Einladung erstellt, Versand über das eigene E-Mail-Programm');
  const pub = client(B);
  const info = await pub('GET', 'invite/' + inv.token);
  ok(info.role === 'admin' && /AVS-Verwaltung/.test(info.roleText), 'Einladung nennt die Rolle AVS-Verwaltung');
  d = await ad('GET', 'admin/admins');
  ok(d.invitations.length === 1 && d.invitations[0].email === 'vera@sz.ch', 'Offene Einladung aufgeführt');
  const vera = client(B);
  const acc = await vera('POST', 'invite/' + inv.token, { username: 'vera.v', password: 'vera-passwort-2026' });
  ok(acc.role === 'admin', 'Einladung angenommen: Rolle AVS');
  ok(Array.isArray(await vera('GET', 'admin/traeger')), 'Stellvertretung hat Zugang zur AVS-Verwaltung');
  d = await ad('GET', 'admin/admins');
  const vId = d.users.find((u) => u.username === 'vera.v').id, meId = d.me;
  ok(d.users.length === 2 && d.invitations.length === 0, 'Zwei AVS-Konten, keine offene Einladung mehr');

  // Passwort vergessen: das andere Konto erzeugt einen Link
  await expectErr(ad('POST', `admin/admins/${meId}/reset`), 400, 'Kein Passwort-Link für das eigene Konto');
  const rs = await ad('POST', `admin/admins/${vId}/reset`);
  ok(rs.token && rs.username === 'vera.v', 'Link für neues Passwort erstellt');
  const rinfo = await client(B)('GET', 'invite/' + rs.token);
  ok(rinfo.kind === 'reset' && rinfo.username === 'vera.v', 'Link zeigt den Benutzernamen');
  const after = await client(B)('POST', 'invite/' + rs.token, { password: 'vera-neu-passwort-2026' });
  ok(after.role === 'admin', 'Neues Passwort gesetzt, Weiterleitung in die AVS-Verwaltung');
  await expectErr(vera('GET', 'admin/traeger'), 401, 'Alte Sitzung nach dem neuen Passwort beendet');
  await expectErr(login(B, 'vera.v', 'vera-passwort-2026'), 401, 'Altes Passwort gilt nicht mehr');
  const { c: vera2 } = await login(B, 'vera.v', 'vera-neu-passwort-2026');
  ok(Array.isArray(await vera2('GET', 'admin/traeger')), 'Anmeldung mit neuem Passwort');

  // Rechte und Grenzen
  const imp = await ad('POST', 'admin/import', { rows: [{ traeger: 'Gemeinde Tuggen', kind: 'primar', name: 'Toni', email: 'toni@tuggen.ch' }] });
  const rek = client(B); await rek('POST', 'invite/' + imp.rows[0].token, { username: 'toni.t', password: 'sicheres-pw-2026' });
  await expectErr(rek('GET', 'admin/admins'), 403, 'Rektorat sieht keine AVS-Konten');
  await expectErr(rek('POST', 'admin/admins/invitations', { name: 'X' }), 403, 'Rektorat kann keine AVS-Konten einladen');
  await expectErr(ad('POST', `admin/users/${vId}/reset`), 404, 'Passwort-Link für Schulen gilt nicht für AVS-Konten');
  await expectErr(ad('DELETE', `admin/admins/${meId}`), 400, 'Eigenes Konto lässt sich nicht löschen');
  await ad('DELETE', `admin/admins/${vId}`);
  d = await ad('GET', 'admin/admins');
  ok(d.users.length === 1, 'Stellvertretung gelöscht');
  await expectErr(vera2('GET', 'admin/traeger'), 401, 'Gelöschtes Konto: Sitzung sofort ungültig');
  const log = await ad('GET', 'admin/audit?limit=50');
  ok(log.some((x) => x.action === 'einladung_avs_erstellt') && log.some((x) => x.action === 'passwort_link_eingeloest'), 'Protokoll: Einladung und Passwort-Link');
  return res;
}

// Notfallzugang: mehrere Serverstarts mit derselben Datenbank (wie Redeploys auf Vercel)
export async function notfall() {
  const { ok, expectErr, res } = checker('AVS-Konten: Notfallzugang');
  const dir = mkdtempSync(join(tmpdir(), 'dk-recovery-'));
  const env = { PGLITE_DIR: join(dir, 'db') };
  const RECOVERY = 'Notfall-Zugang-2026-xyz';
  let srv = await startServer(env);
  const ad = await adminClient(srv.B);
  await ad('POST', 'admin/import', { rows: [{ traeger: 'Bezirk March', kind: 'sek', name: 'Mara', email: 'mara@march.ch' }] });
  await srv.stop();

  // Redeploy mit ADMIN_RECOVERY_PASSWORD
  srv = await startServer({ ...env, ADMIN_RECOVERY_PASSWORD: RECOVERY });
  await expectErr(login(srv.B, ADMIN.username, ADMIN.password), 401, 'Bisheriges Passwort gilt nach dem Notfallzugang nicht mehr');
  const { c, r } = await login(srv.B, ADMIN.username, RECOVERY);
  ok(r.role === 'admin' && r.mustChangePassword === true, 'Anmeldung mit dem Notfallpasswort, neues Passwort verlangt');
  await c('POST', 'auth/password', { old: RECOVERY, new: 'wieder-ein-passwort-2026' });
  ok((await c('GET', 'admin/traeger')).some((t) => t.name === 'Bezirk March'), 'Daten bleiben erhalten (Schulträger noch da)');
  ok((await c('GET', 'admin/audit?limit=50')).some((x) => x.action === 'notfallzugang_verwendet'), 'Protokoll: Notfallzugang verwendet');
  await srv.stop();

  // Weiterer Start mit derselben Variable: wirkt nicht noch einmal
  srv = await startServer({ ...env, ADMIN_RECOVERY_PASSWORD: RECOVERY });
  await expectErr(login(srv.B, ADMIN.username, RECOVERY), 401, 'Derselbe Wert wirkt nur einmal');
  ok((await login(srv.B, ADMIN.username, 'wieder-ein-passwort-2026')).r.mustChangePassword === false, 'Neues Passwort bleibt gültig');
  await srv.stop();

  // Zu kurzer Wert: nichts geändert
  srv = await startServer({ ...env, ADMIN_RECOVERY_PASSWORD: 'kurz' });
  await expectErr(login(srv.B, ADMIN.username, 'kurz'), 401, 'Zu kurzer Wert wird ignoriert');
  ok((await login(srv.B, ADMIN.username, 'wieder-ein-passwort-2026')).r.role === 'admin', 'Passwort unverändert');
  await srv.stop();
  return res;
}
