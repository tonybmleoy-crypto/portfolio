import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import ts from 'typescript';

function setup({ blocked = false, readOnly = false } = {}) {
  const local = new Map(); const session = new Map(); const cookies = new Map();
  const calls = []; let now = 1_800_000_000_000; let reloads = 0; let config;
  const window = new EventTarget(); const document = new EventTarget();
  const storage = (map) => ({
    get length() { return map.size; }, key: (i) => [...map.keys()][i] ?? null,
    getItem: (key) => { if (blocked) throw Error('blocked'); return map.get(key) ?? null; },
    setItem: (key, value) => { if (blocked || readOnly) throw Error('blocked'); map.set(key, value); },
    removeItem: (key) => { if (blocked) throw Error('blocked'); map.delete(key); },
  });
  Object.assign(window, { localStorage: storage(local), sessionStorage: storage(session),
    location: { hostname: 'lopatinanton.vercel.app', pathname: '/', protocol: 'https:', search: '', reload() { reloads++; } },
    setInterval: () => 1, clearInterval() {},
  });
  Object.defineProperty(document, 'cookie', {
    get: () => [...cookies].map(([k,v])=>`${k}=${v}`).join('; '),
    set: (value) => { const [pair] = value.split(';'); const [key, data] = pair.split('='); if (value.includes('Max-Age=0')) cookies.delete(key); else cookies.set(key, data); },
  });
  const sdk = { init(key, options) { config = options; calls.push(['init']); }, capture(event, props) { calls.push(['capture', event, props]); }, opt_out_capturing() { calls.push(['opt-out']); } };
  const cache = {};
  const context = vm.createContext({window, document, Event, URL, URLSearchParams, console,
    process: { env: { NEXT_PUBLIC_POSTHOG_KEY: 'test-project', NEXT_PUBLIC_POSTHOG_HOST: 'https://eu.i.posthog.com' } },
    Date: class extends Date { static now() { return now; } },
  });
  function load(name) {
    name = name.replace(/^\.\//, '');
    if (name === 'posthog-js') return { __esModule: true, default: sdk };
    if (cache[name]) return cache[name].exports;
    const loadedModule = { exports: {} }; cache[name] = loadedModule;
    const source = fs.readFileSync(new URL(`../lib/${name}.ts`, import.meta.url), 'utf8');
    const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
    vm.runInContext(`(function(require,module,exports){${code}\n})`, context)(load, loadedModule, loadedModule.exports);
    return loadedModule.exports;
  }
  const consent = load('analytics-consent'); const analytics = load('analytics');
  return { consent, analytics, calls, local, session, cookies, window, get config() { return config; }, get reloads() { return reloads; }, advance: (ms) => now += ms };
}

test('first load and decline never initialize SDK or send custom events; old project identity is erased', () => {
  const h = setup(); h.local.set('ph_test-project_posthog', 'old identity'); h.cookies.set('ph_test-project_posthog', 'old');
  h.local.set('theme', 'dark'); h.cookies.set('unrelated', 'keep');
  h.analytics.watchAnalyticsConsent(); h.analytics.captureAnalytics('contact_intent');
  assert.deepEqual(h.calls, []);
  assert.equal(h.local.has('ph_test-project_posthog'), false); assert.equal(h.cookies.has('ph_test-project_posthog'), false);
  assert.equal(h.local.get('theme'), 'dark'); assert.equal(h.cookies.get('unrelated'), 'keep');
  h.consent.setAnalyticsConsent('denied'); h.analytics.captureAnalytics('portfolio_viewed');
  assert.deepEqual(h.calls, []); assert.equal(h.consent.getAnalyticsConsent(), 'denied');
});
test('explicit acceptance starts once, tracks only subsequent actions, and is restored on reload', () => {
  const h=setup(); h.analytics.captureAnalytics('contact_intent'); h.consent.setAnalyticsConsent('accepted');
  h.analytics.captureAnalytics('portfolio_viewed'); h.analytics.captureAnalytics('case_viewed');
  assert.deepEqual(h.calls.map(x=>x.slice(0,2)), [['init'],['capture','portfolio_viewed'],['capture','case_viewed']]);
  assert.equal(h.config.autocapture, false); assert.equal(h.config.disable_session_recording, true); assert.equal(h.config.request_batching, false);
  const next=setup(); next.local.set(h.consent.CONSENT_KEY, h.local.get(h.consent.CONSENT_KEY));
  assert.equal(next.analytics.initializeAnalytics(), true); assert.equal(next.calls.length,1);
});
test('withdrawal blocks native and explicit events, erases project storage and terminates SDK by reload', () => {
  const h=setup(); h.analytics.watchAnalyticsConsent(); h.consent.setAnalyticsConsent('accepted'); h.analytics.initializeAnalytics();
  h.local.set('ph_test-project_posthog','id'); h.session.set('ph_test-project_session','session'); h.cookies.set('ph_test-project_posthog','id');
  h.consent.setAnalyticsConsent('denied');
  assert.equal(h.calls.at(-1)[0], 'opt-out'); assert.equal(h.reloads,1);
  assert.equal(h.config.before_send({event:'$pageview',properties:{}}),null);
  assert.equal(h.local.has('ph_test-project_posthog'),false); assert.equal(h.session.size,0); assert.equal(h.cookies.size,0);
  assert.equal(h.consent.getAnalyticsConsent(),'denied');
});
test('another tab can withdraw consent and invalid or expired consent fails closed', () => {
  const h=setup(); h.consent.setAnalyticsConsent('accepted'); h.analytics.initializeAnalytics(); h.analytics.watchAnalyticsConsent();
  const record = {version:'1', choice:'denied', chosenAt:1_800_000_000_000, expiresAt:1_800_000_001_000};
  h.local.set(h.consent.CONSENT_KEY,JSON.stringify(record));
  const event=new Event('storage'); Object.defineProperty(event,'key',{value:h.consent.CONSENT_KEY}); h.window.dispatchEvent(event);
  assert.equal(h.reloads,1);
  const exp=setup(); exp.consent.setAnalyticsConsent('accepted'); exp.advance(180*86_400_000);
  assert.equal(exp.consent.getAnalyticsConsent(),null); assert.equal(exp.analytics.initializeAnalytics(),false);
  for(const value of ['garbage','null',JSON.stringify({...record,version:'old'}),JSON.stringify({...record,chosenAt:1_900_000_000_000})]){
    exp.local.set(exp.consent.CONSENT_KEY,value); assert.equal(exp.consent.getAnalyticsConsent(),null);
  }
});
test('blocked or read-only storage permits an explicit choice only within the current document', () => {
  for(const options of [{blocked:true},{readOnly:true}]){
    const h=setup(options); assert.equal(h.consent.getAnalyticsConsent(),null); h.consent.setAnalyticsConsent('accepted');
    assert.equal(h.analytics.initializeAnalytics(),true); h.consent.setAnalyticsConsent('denied'); assert.equal(h.consent.getAnalyticsConsent(),'denied');
    assert.equal(setup(options).consent.getAnalyticsConsent(),null);
  }
});
test('privacy filter limits event types, excludes private routes, and removes URL secrets and person updates', () => {
  const h=setup(); h.consent.setAnalyticsConsent('accepted'); h.analytics.initializeAnalytics();
  const result=h.config.before_send({event:'$pageview',properties:{$current_url:'https://lopatinanton.vercel.app/?token=secret&utm_source=telegram#secret', $referrer:'https://example.com/?email=secret', $set:{email:'secret'},gclid:'secret'}});
  assert.equal(result.properties.$current_url,'https://lopatinanton.vercel.app/?utm_source=telegram'); assert.equal(result.properties.$referrer,'https://example.com/');
  assert.equal(result.properties.$set,undefined); assert.equal(result.properties.gclid,undefined); assert.equal(result.properties.consent_version,'1');
  assert.equal(h.config.before_send({event:'$autocapture',properties:{}}),null);
  h.window.location.pathname='/admin'; assert.equal(h.config.before_send({event:'$pageview',properties:{}}),null);
});
