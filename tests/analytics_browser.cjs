'use strict';
// Manual, isolated browser regression. Loads the existing public Google tag only
// with --live-tag. All page assets are local and collector responses are simulated.
// CHROMIUM=/path/to/chrome node tests/analytics_browser.cjs _site --live-tag
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {mkdtempSync, readFileSync, rmSync} = require('node:fs');
const path = require('node:path');
const {setTimeout: delay} = require('node:timers/promises');

const [site, flag] = process.argv.slice(2);
assert.ok(site && flag === '--live-tag', 'Pass a built site and --live-tag to run this manual check');
const origin = 'https://workbenchcad.github.io';
const page = origin + '/learn/c01/';
const tag = 'https://www.googletagmanager.com/gtag/js?id=G-4WFLY7LMW2';
const container = 'https://www.googletagmanager.com/gtm.js?id=GTM-5RX4S7VB';
const files = new Map([
  ['/learn/c01/', ['learn/c01/index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/icon.svg', ['icon.svg', 'image/svg+xml']],
  ['/analytics-client.js', ['analytics-client.js', 'text/javascript']],
  ['/analytics-frame.html', ['analytics-frame.html', 'text/html']],
  ['/analytics-frame.js', ['analytics-frame.js', 'text/javascript']]
]);
const profile = mkdtempSync(path.resolve(__dirname, '../.wb-analytics-test-'));
const browser = spawn(process.env.CHROMIUM || 'google-chrome', [
  '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-sync',
  '--disable-background-networking', '--disable-component-update', '--disable-extensions',
  '--password-store=basic', '--use-mock-keychain', '--user-data-dir=' + profile,
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE www.googletagmanager.com',
  '--remote-debugging-pipe', 'about:blank'
], {stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe']});

let nextId = 0;
const pending = new Map();
function send(method, params, sessionId) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, {resolve, reject, method});
    browser.stdio[3].write(JSON.stringify({id, method, params, sessionId}) + '\0');
  });
}

let optedIn = false;
let tagRequests = 0;
let views = 0;
let containerRequests = 0;
let failure;
async function intercept(sessionId, {requestId, request}) {
  const url = new URL(request.url);
  const respond = (method, data = {}) => send('Fetch.' + method, {requestId, ...data}, sessionId);
  if (url.origin === origin && files.has(url.pathname)) {
    const [name, mime] = files.get(url.pathname);
    return respond('fulfillRequest', {
      responseCode: 200,
      responseHeaders: [{name: 'Content-Type', value: mime + '; charset=utf-8'}],
      body: readFileSync(path.join(site, name)).toString('base64')
    });
  }
  if (url.origin === origin) return respond('fulfillRequest', {responseCode: 404});
  assert.ok(optedIn, 'Unexpected external request without consent');
  // Verify the GTM request without executing unpublished/unreviewed container tags.
  if (request.url === container) {
    containerRequests++;
    return respond('fulfillRequest', {responseCode: 200,
      responseHeaders: [{name: 'Content-Type', value: 'text/javascript'}], body: ''});
  }
  if (request.url === tag) {
    tagRequests++;
    return respond('continueRequest');
  }
  assert.ok(url.protocol === 'https:' && url.hostname.endsWith('.google-analytics.com') &&
            url.pathname === '/g/collect', 'Unexpected external destination');
  const params = url.searchParams;
  for (const [name, value] of new URLSearchParams(request.postData)) params.append(name, value);
  assert.ok(params.get('tid') === 'G-4WFLY7LMW2' && params.get('en') === 'page_view',
            'Wrong analytics destination or event');
  assert.ok(params.get('dl') === page && params.get('dt') === 'Workbench CAD',
            'Expected the canonical lesson URL and fixed title');
  assert.ok(!params.get('dr') && !params.has('uid') && !request.headers.Referer,
            'Unexpected referrer or account identifier');
  assert.ok(!request.url.includes('synthetic-marker') && !request.postData?.includes('synthetic-marker'),
            'Page query or fragment escaped the frame boundary');
  assert.ok(params.get('gcs') === 'G101', 'Expected granted analytics consent with ad storage denied');
  views++;
  return respond('fulfillRequest', {responseCode: 204, body: ''});
}

async function attach(sessionId) {
  await send('Fetch.enable', {patterns: [{urlPattern: '*'}]}, sessionId);
  await send('Target.setAutoAttach', {
    autoAttach: true, waitForDebuggerOnStart: true, flatten: true,
    filter: [{type: 'iframe'}, {exclude: true}]
  }, sessionId);
  await send('Runtime.runIfWaitingForDebugger', {}, sessionId);
}
async function receive({id, result, error, method, params, sessionId}) {
  if (id) {
    const command = pending.get(id);
    pending.delete(id);
    if (error) command.reject(Error(command.method + ' failed'));
    else command.resolve(result);
  } else if (method === 'Target.attachedToTarget' && params.targetInfo.type === 'iframe') {
    await attach(params.sessionId);
  } else if (method === 'Fetch.requestPaused') {
    await intercept(sessionId, params);
  }
}

let buffer = '';
browser.stdio[4].setEncoding('utf8');
browser.stdio[4].on('data', chunk => {
  buffer += chunk;
  const messages = buffer.split('\0');
  buffer = messages.pop();
  for (const message of messages) {
    receive(JSON.parse(message)).catch(error => { failure = error; });
  }
});

async function check() {
  const {targetId} = await send('Target.createTarget', {url: 'about:blank'});
  const {sessionId} = await send('Target.attachToTarget', {targetId, flatten: true});
  await attach(sessionId);
  async function evaluate(expression) {
    if (failure) throw failure;
    const reply = await send('Runtime.evaluate', {expression, returnByValue: true}, sessionId);
    assert.ok(!reply.exceptionDetails, 'Consent UI operation failed');
    return reply.result.value;
  }
  async function visit() {
    await send('Page.navigate', {url: page + '?wb_analytics_debug=1&synthetic-marker#synthetic-marker'}, sessionId);
    for (let i = 0; i < 80; i++) {
      if (await evaluate("document.readyState === 'complete' && !!document.querySelector('.wb-analytics-panel')")) return;
      await delay(100);
    }
    throw Error('Consent controls unavailable');
  }
  const click = label => evaluate("[...document.querySelectorAll('button')].find(b => b.textContent === " +
                                 JSON.stringify(label) + ").click()");
  await visit();
  assert.equal(await evaluate("document.querySelectorAll('iframe').length"), 0);
  await click('Decline analytics');
  await delay(300);
  assert.equal(tagRequests, 0);
  assert.equal(containerRequests, 0);
  await click('Privacy settings');
  optedIn = true;
  await click('Allow analytics');
  await delay(10000);
  assert.equal(await evaluate("document.querySelector('iframe').getAttribute('sandbox')"), 'allow-scripts');
  assert.equal(tagRequests, 1);
  assert.equal(containerRequests, 1);
  assert.equal(views, 1, 'Expected exactly one matching browser request');
  await click('Privacy settings');
  await click('Decline analytics');
  optedIn = false;
  await visit();
  assert.equal(await evaluate("document.querySelectorAll('iframe').length"), 0);
  assert.equal(await evaluate("document.querySelector('.wb-analytics-panel').hidden"), true);
  assert.equal(tagRequests, 1);
  assert.equal(containerRequests, 1);
  assert.equal(views, 1);
  console.log('Consent, one canonical intercepted page view and withdrawal passed. GA4 receipt requires separate verification.');
}

const timeout = setTimeout(() => {
  process.exitCode = 1;
  console.error('Chrome test timed out');
  browser.kill();
}, 30000);
browser.once('error', () => {
  process.exitCode = 1;
  console.error('Chrome failed to launch. Check CHROMIUM.');
});
browser.once('close', () => {
  clearTimeout(timeout);
  for (const command of pending.values()) command.reject(Error('Chrome exited'));
  rmSync(profile, {recursive: true, force: true});
});
check().catch(error => {
  process.exitCode = 1;
  console.error(error.message);
}).finally(() => { if (browser.exitCode === null) browser.kill(); });
