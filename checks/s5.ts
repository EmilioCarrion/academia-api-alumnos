// Comprobación de la práctica de la sesión 5.
// Uso, con la API arrancada (npm run dev) y el seed ejecutado:  npx tsx checks/s5.ts
// Ejecútalo una vez: el último bloque agota los intentos de login de tu IP
// durante 15 min (reinicia la API para resetear el contador, vive en memoria).
import { API, call, ensureApiUp, expectStatus, finish, ko, ok, section } from './lib.js';

await ensureApiUp();
const login = async (email: string) => {
  const res = await call('POST', '/auth/login', { body: { email, password: 'Passw0rd!' } });
  if (res.status === 429) { console.error('El limitador de login te ha bloqueado (429): reinicia la API (Ctrl+C y npm run dev) y vuelve a ejecutar.'); process.exit(1); }
  return res.body?.token as string;
};
const sub = (token: string) => JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).sub;
const [marta, luis, sara, admin] = await Promise.all(['marta', 'luis', 'sara', 'admin'].map((u) => login(`${u}@academia.dev`)));
if (!marta || !luis) { console.error('No se pudo hacer login con los usuarios del seed: ejecuta npm run seed.'); process.exit(1); }

section('Helmet');
const h = (await call('GET', '/courses')).headers;
h.get('x-content-type-options') === 'nosniff' ? ok('X-Content-Type-Options: nosniff') : ko('falta X-Content-Type-Options');
h.get('x-powered-by') ? ko('sigue saliendo X-Powered-By') : ok('sin X-Powered-By');

section('CORS');
const allowed = await fetch(`${API}/courses`, { headers: { Origin: 'http://localhost:5173' } });
allowed.headers.get('access-control-allow-origin') === 'http://localhost:5173' ? ok('origen permitido recibe Allow-Origin') : ko('origen permitido sin Allow-Origin');
const evil = await fetch(`${API}/courses`, { headers: { Origin: 'https://evil.example' } });
evil.headers.get('access-control-allow-origin') ? ko('origen no permitido recibe Allow-Origin') : ok('origen no permitido no recibe Allow-Origin');

section('Mass assignment y exposición de datos (API3)');
const list = (await call('GET', '/courses')).body;
const courseId = list?.[0]?.id;
await expectStatus('PATCH con campo inventado → 400', 400, 'PATCH', `/courses/${courseId}`, { token: marta, body: { price: 20, instructorId: 999 } });
await expectStatus('PATCH con campos válidos → 200', 200, 'PATCH', `/courses/${courseId}`, { token: marta, body: { price: 20 } });
JSON.stringify(list).includes('"password"') ? ko('el listado expone el hash del instructor') : ok('el listado no expone datos sensibles del instructor');

section('BOLA en /users/:id/enrollments (API1)');
await expectStatus('Luis ve las suyas → 200', 200, 'GET', `/users/${sub(luis)}/enrollments`, { token: luis });
await expectStatus('Luis ve las de Sara → 403', 403, 'GET', `/users/${sub(sara)}/enrollments`, { token: luis });
await expectStatus('ADMIN ve las de Sara → 200', 200, 'GET', `/users/${sub(sara)}/enrollments`, { token: admin });

section('Inyección y comodines en la búsqueda');
await expectStatus('búsqueda normal → 200', 200, 'GET', '/courses/search?q=Type');
const inj = await expectStatus("búsqueda con ' OR '1'='1 → 200", 200, 'GET', `/courses/search?q=${encodeURIComponent("' OR '1'='1")}`);
Array.isArray(inj.body) && inj.body.length === 0 ? ok('el payload se trata como texto, no como SQL') : ko(`el payload devolvió resultados: ${JSON.stringify(inj.body).slice(0, 120)}`);
const wild = await expectStatus('búsqueda q=%% → 200', 200, 'GET', `/courses/search?q=${encodeURIComponent('%%')}`);
Array.isArray(wild.body) && wild.body.length === 0 ? ok('% y _ se escapan: no devuelven todo el catálogo') : ko(`q=%% devolvió resultados: ${JSON.stringify(wild.body).slice(0, 120)}`);

section('Rate limit en login (API4)');
for (let i = 0; i < 5; i++) await call('POST', '/auth/login', { body: { email: 'marta@academia.dev', password: 'mala' } });
await expectStatus('6º intento fallido → 429', 429, 'POST', '/auth/login', { body: { email: 'marta@academia.dev', password: 'mala' } });

finish();
