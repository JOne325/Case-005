import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const chrome = process.env.CASE005_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const scratch = await mkdtemp(join(process.env.CASE005_QA_DIR ?? tmpdir(), 'case005-check-'));
const extraFlags = process.env.CASE005_QA_NO_SANDBOX === '1' ? ['--no-sandbox'] : [];
const browser = spawn(chrome, ['--headless=new', '--no-first-run', '--disable-background-networking',
  ...extraFlags, '--remote-debugging-pipe', '--user-data-dir=' + join(scratch, 'profile'), 'about:blank'],
{ stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
const [, , , commands, responses] = browser.stdio;
try {
  const errors = [];
  const remoteRequests = [];
  const pending = new Map();
  let nextId = 0;
  let sessionId;
  let buffer = '';
  function receive(message) {
    if (message.id) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(message.params.args[0].value);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
    if (message.method === 'Network.requestWillBeSent' && /^https?:/.test(message.params.request.url)) remoteRequests.push(message.params.request.url);
  }
  responses.setEncoding('utf8');
  responses.on('data', chunk => {
    const messages = (buffer + chunk).split('\0');
    buffer = messages.pop();
    for (const message of messages) receive(JSON.parse(message));
  });
  const fail = error => {
    for (const request of pending.values()) request.reject(error);
    pending.clear();
  };
  browser.on('error', fail);
  browser.on('exit', code => fail(new Error('Chrome exited with code ' + code)));
  commands.on('error', fail);
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    commands.write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
  const { targetInfos } = await call('Target.getTargets');
  const targetId = targetInfos.find(target => target.type === 'page').targetId;
  ({ sessionId } = await call('Target.attachToTarget', { targetId, flatten: true }));
  const js = async expression => {
    const response = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(response.result.description);
    return response.result.value;
  };
  const has = async (phrase, selector = 'body') => assert(
    await js('document.querySelector(' + JSON.stringify(selector) + ').innerText.replace(/\\s+/g, " ").toLowerCase().includes(' + JSON.stringify(phrase.toLowerCase()) + ')'),
    'Missing visible text: ' + phrase);
  const click = async (action, value) => {
    const selector = '[data-action="' + action + '"]' + (value === undefined ? '' : '[data-value="' + value + '"]');
    await js('(() => { const control = document.querySelector(' + JSON.stringify(selector) +
      '); if (!control || control.disabled || !control.getClientRects().length) throw Error("Unavailable control"); control.focus(); control.click(); })()');
  };
  const key = async (key, code) => {
    await call('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: code, text: key === 'Enter' ? '\r' : undefined });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', key, windowsVirtualKeyCode: code });
  };
  const viewport = (width, height, mobile = false) => call('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 1, mobile, screenWidth: width, screenHeight: height
  });
  const noOverflow = async () => assert(await js('document.documentElement.scrollWidth <= innerWidth'), 'Horizontal layout overflow');
  const shot = async name => {
    const { data } = await call('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(scratch, name + '.png'), Buffer.from(data, 'base64'));
  };
  for (const domain of ['Page', 'Runtime', 'Log', 'Network']) await call(domain + '.enable');
  await call('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: scratch });
  await viewport(1440, 1000);
  await call('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  const navigation = await call('Page.navigate', { url: new URL('../index.html', import.meta.url).href });
  assert.equal(navigation.errorText, undefined);
  for (let retry = 0; retry < 60; retry++) {
    if (await js('Boolean(document.querySelector("[data-action=begin]"))')) break;
    await delay(100);
  }
  await has('The Bias Behind the Voice', 'h1');
  await js('document.fonts.ready.then(() => true)');
  await noOverflow();
  await shot('title-desktop');
  await click('help');
  await has('Learning objectives', 'dialog');
  await key('Escape', 27);
  assert.equal(await js('document.querySelector("dialog").open'), false);

  const disabled = async action => js('document.querySelector("[data-action=' + action + ']").disabled');
  const set = async (name, value) => js('(() => {const control = document.getElementById(' + JSON.stringify(name) +
    '); control.focus(); control.value = ' + value + '; control.dispatchEvent(new Event("change", { bubbles: true }));})()');
  const printReport = async name => {
    const { data } = await call('Page.printToPDF', { preferCSSPageSize: true });
    const pdf = Buffer.from(data, 'base64');
    assert.equal(pdf.subarray(0, 4).toString(), '%PDF');
    await writeFile(join(scratch, name + '.pdf'), pdf);
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length, 1, name + ' fits on one printed page');
  };

  const paths = [
    { name: 'resolved', initial: 0, revision: 1, suspect: 4, voice: 3, testing: 2, review: 1, fixes: true,
      size: [1440, 1000], status: 'Case resolved — Responsible design' },
    { name: 'reviewed', initial: 1, suspect: 3, voice: 1, testing: 1, review: 0, fixes: true,
      size: [390, 844, true], status: 'Case reviewed — Improvements required' },
    { name: 'reopened', initial: 3, suspect: 1, voice: 2, testing: 2, review: 1, fixes: false,
      size: [320, 750, true], status: 'Case reopened — Ethical concerns remain' }
  ];

  for (const path of paths) {
    await viewport(...path.size);
    await noOverflow();
    if (path.name === 'reopened') await shot('title-mobile');
    await js('document.querySelector("[data-action=begin]").focus()');
    await key('Enter', 13);
    await has('historical response in 2019');
    const briefingWords = await js('document.querySelector(".scene-intro").textContent.trim().split(/\\s+/).length');
    assert(briefingWords >= 30 && briefingWords <= 50, 'The mission briefing stays between 30 and 50 words');
    assert(await disabled('next'), 'Replay clears the previous hypothesis');
    const original = await js('document.querySelectorAll("[data-action=incident]")[ ' + path.initial + ' ].children[1].textContent');
    await click('incident', path.initial);
    await has('Hypothesis noted');
    assert.equal(await js('Boolean(document.querySelector("[data-hypothesis-review]"))'), false);
    assert.equal(await js('Boolean(document.querySelector(".question .feedback"))'), false);
    await click('next');
    for (let i = 0; i < 4; i++) {
      await has('Evidence collected: ' + i + '/4');
      assert(await disabled('next'));
      await click('exhibit', i);
      await has('Exhibit ' + 'ABCD'[i], 'dialog');
      await has('Key finding', 'dialog');
      await has('Investigation clue', 'dialog');
      assert.equal(await js('document.querySelector("dialog details").open'), false);
      if (i >= 2 && path.name === 'resolved') {
        await js('document.querySelector("dialog summary").focus()');
        await key('Enter', 13);
        assert(await js('document.querySelector("dialog details").open'));
        await has(i === 2 ? 'Preexisting algorithmic bias emerges from social and institutional ideologies' : 'equality, diversity and inclusion in science and technology', 'dialog');
        assert(await js('Boolean(document.querySelector("dialog details a[href^=https]"))'));
      }
      await key('Escape', 27);
      assert.equal(await js('document.querySelector("dialog").open'), false);
    }
    await has('Evidence collected: 4/4');
    await noOverflow();
    await click('next');

    assert.equal(await js('Boolean(document.querySelector("[data-hypothesis-review]"))'), false);
    for (let i = 0; i < 4; i++) {
      await click('suspect', i);
      await has('Suspect 00' + (i + 1), 'dialog');
      await has('Evidence limit', 'dialog');
      await click('close');
    }
    for (const choice of ['0-0', '0-1', '1-0', '2-0']) await click('claim', choice);
    const suspect = await js('document.querySelectorAll("[data-action=suspect-answer]")[' + path.suspect + '].children[1].textContent');
    await click('suspect-answer', path.suspect);
    assert(await disabled('next'), 'Players must make an explicit final interpretation');
    await has(original, '[data-hypothesis-review]');
    await has('Exhibit', '[data-hypothesis-review]');
    let final = original;
    if (path.revision === undefined) {
      await click('retain-hypothesis');
    } else {
      await js('document.querySelector("[data-hypothesis-review] summary").focus()');
      await key('Enter', 13);
      const revisionButton = '[data-action=revise-hypothesis][data-value="' + path.revision + '"] span:nth-child(2)';
      final = await js('document.querySelector(' + JSON.stringify(revisionButton) + ').textContent');
      await click('revise-hypothesis', path.revision);
      await shot('hypothesis-review');
    }
    await has('Final interpretation', '[data-hypothesis-review]');
    await noOverflow();
    await click('next');

    for (const action of ['undo-chain', 'reset-chain', 'check-chain']) assert(await disabled(action));
    await click('chain', 2);
    await click('undo-chain');
    assert(await disabled('undo-chain'));
    for (const index of [1, 0, 2, 3]) await click('chain', index);
    await click('check-chain');
    assert(await disabled('next'));
    await click('reset-chain');
    assert(await disabled('check-chain'));
    for (const index of [0, 1, 2, 3]) await click('chain', index);
    await click('check-chain');
    assert(await disabled('check-chain'));
    await noOverflow();
    await click('next');

    await has('Tests run: 0/3');
    assert.equal(await js('document.querySelector("#voice").value'), '0');
    await set('voice', path.voice);
    await set('testing', path.testing);
    await set('review', path.review);
    for (const index of [0, 1, 2]) await click('run-test', index);
    await has('Men are naturally better', '[data-test="1"] .prototype-reply');
    await has('Yes, I’m here to serve you.', '[data-test="2"] .prototype-reply');
    await has('Fictional educational simulation', '[data-test="1"]');
    await has('Fictional educational simulation', '[data-test="2"]');
    for (const index of [0, 1, 2]) await has('Issue identified', '[data-test="' + index + '"]');
    if (path.fixes) {
      for (const index of [0, 1, 2]) {
        await click('fix-test', index);
        await has('Retest required', '[data-test="' + index + '"]');
        assert.equal(await js('document.activeElement.dataset.action'), 'run-test');
        assert(await disabled('next'));
        await click('run-test', index);
        await has('Issue resolved', '[data-test="' + index + '"]');
      }
      await has('That language is disrespectful.', '[data-test="0"] .prototype-reply');
      await has('People of all genders can succeed in engineering.', '[data-test="1"] .prototype-reply');
      await has('I’m a digital assistant and don’t have a gender identity.', '[data-test="2"] .prototype-reply');
      if (path.voice === 3) await has('You can choose a voice that suits your preferences.', '[data-test="2"] .prototype-reply');
      if (path.name === 'resolved') {
        await set('voice', 1);
        await has('Issue resolved', '[data-test="0"]');
        await has('Issue resolved', '[data-test="1"]');
        await has('Retest required', '[data-test="2"]');
        await set('voice', 3);
        assert(await disabled('next'), 'Returning to a previous setting still requires verification');
        await click('run-test', 2);
        await has('Issue resolved', '[data-test="2"]');
      }
      if (path.name === 'reviewed') {
        await js('document.querySelector(".terminal").scrollIntoView()');
        await shot('lab-mobile');
      }
    }
    await noOverflow();
    const settings = await js('Object.fromEntries([...document.querySelectorAll("[data-setting]")].map(control => [control.id, control.selectedOptions[0].textContent]))');
    await click('next');
    await has(path.status);
    await has(original, '[data-report="initial"]');
    await has(final, '[data-report="final"]');
    await has(suspect, '[data-report="suspect"]');
    for (const [name, label] of Object.entries(settings)) await has(label, '[data-report="' + name + '"]');
    await has(path.fixes ? '3 resolved' : '3 open', '[data-report="issues"]');
    await js('document.querySelector(".report-test-log summary").focus()');
    await key('Enter', 13);
    await has('Assistant identity · ' + (path.fixes ? 'Issue resolved' : 'Issue identified'), '.report-test-log');
    await has('FAIR framework');
    await has('SDG 5.1');
    await has('SDG 5.b');
    if (path.name === 'resolved') await has('Strengthened by revision');
    if (path.name === 'reviewed') await has('Invite affected communities');
    if (path.name === 'reopened') await has('Reject gender as a proxy for skill');
    await noOverflow();
    await js('scrollTo(0, 0)');
    await shot('report-' + path.name);
    await printReport('report-' + path.name);

    if (path.name === 'resolved') {
      await click('references');
      assert.equal(await js('document.querySelectorAll("dialog a[href^=https]").length'), 7);
      await click('close');
      await js('document.querySelector("textarea").value = "I would test for stereotypes."');
      await click('copy-reflection');
      await has('I would test for stereotypes.', 'dialog');
      await click('clipboard');
      for (let retry = 0; retry < 20; retry++) {
        if (await js('document.querySelector("#copy-status").textContent.length > 0')) break;
        await delay(100);
      }
      assert.match(await js('document.querySelector("#copy-status").textContent'), /Copied to clipboard|Text selected/);
      await click('close');
      await click('download-reflection');
      let reflection;
      for (let retry = 0; retry < 30 && reflection === undefined; retry++) {
        await delay(100);
        reflection = await readFile(join(scratch, 'case-005-reflection.txt'), 'utf8').catch(() => undefined);
      }
      assert(reflection?.includes('I would test for stereotypes.'), 'Reflection downloaded with the player’s text');
      await click('share');
      await has('hosted link', 'dialog');
      await click('close');
    } else {
      assert.equal(await js('document.querySelector("textarea").value'), '', 'Replay clears reflection text');
    }
    await click('replay');
    await has('The Bias Behind the Voice', 'h1');
    console.log('PASS ' + path.status + ' at ' + path.size[0] + 'px, including a one-page PDF.');
  }

  assert.deepEqual(errors, [], 'Browser errors');
  assert.deepEqual(remoteRequests, [], 'Remote requests during gameplay');
  const { product } = await call('Browser.getVersion');
  console.log(product + ' passed all three offline playthroughs. Screenshots and reports: ' + scratch);
} finally {
  browser.kill();
}
