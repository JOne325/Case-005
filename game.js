'use strict';

const main = document.querySelector('#game');
const dialog = document.querySelector('#document');
const documentContent = document.querySelector('#document-content');
const announcement = document.querySelector('#announcement');

const iconPaths = {
  wave: 'M2 12h4l2-5 3 11 3-14 3 13 2-5h3',
  file: 'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6',
  mic: 'M9 6a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3 M9 22h6',
  people: 'M3 20v-2a4 4 0 0 1 4-4h3a4 4 0 0 1 4 4v2 M19 20v-2a4 4 0 0 0-3-4 M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z M16 4a3.5 3.5 0 0 1 0 7',
  sliders: 'M5 4v4m0 4v8m7-16v9m0 4v3m7-16v2m0 4v10 M3 8h4v4H3z M10 13h4v4h-4z M17 6h4v4h-4z',
  clock: 'M12 7v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z',
  check: 'M4 12l5 5L20 6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  back: 'M20 12H5m6 6-6-6 6-6',
  undo: 'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-3',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6',
  shield: 'M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z M8 12l3 3 5-6'
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;
}

function newCase() {
  return {
    scene: 0, evidence: new Set(), suspects: new Set(), claims: {},
    initialHypothesis: undefined, hypothesisFiled: false, finalInterpretation: undefined,
    hypothesisRevised: false, suspectConclusion: undefined,
    chain: [], chainChecked: false, chainSolved: false,
    config: { voice: 0, behavior: 0, testing: 0, review: 0 },
    testRuns: [], corrections: new Set(), identifiedIssues: new Set(),
    reflections: ['', '', '']
  };
}

let state = newCase();
const pad = n => String(n).padStart(2, '0');
const cite = index => `<a href="${caseFile.references[index][1]}" target="_blank" rel="noopener noreferrer">${caseFile.references[index][0]} ↗</a>`;

function control(action, label, { value, kind = 'secondary', disabled = false } = {}) {
  return `<button type="button" class="button ${kind}" data-action="${action}"${value === undefined ? '' : ` data-value="${value}"`}${disabled ? ' disabled' : ''}>${label}</button>`;
}

function progress() {
  return `<nav class="progress" aria-label="Investigation progress"><ol>${caseFile.scenes.map((label, index) => {
    const step = index + 1;
    return `<li class="${step === state.scene ? 'current' : step < state.scene ? 'done' : ''}"${step === state.scene ? ' aria-current="step"' : ''}><span>${step < state.scene ? icon('check') : pad(step)}</span><span>${label}</span></li>`;
  }).join('')}</ol></nav>`;
}

function heading(kicker, title, description, extra = '') {
  return `<header class="scene-heading">
    <div><p class="eyebrow">${kicker}</p><h1 tabindex="-1">${title}</h1><p class="scene-intro">${description}</p></div>${extra}
  </header>`;
}

function navigation(label, isReady, hint) {
  return `<div class="movement">
    ${control('back', `${icon('back')} ${state.scene === 1 ? 'Case cover' : 'Previous scene'}`, { kind: 'quiet' })}
    <div>${hint ? `<p class="unlock-hint">${hint}</p>` : ''}
    ${control('next', `${label} ${icon('arrow')}`, { kind: 'primary', disabled: !isReady })}</div>
  </div>`;
}

function titleScreen() {
  return `
    <section class="hero" aria-labelledby="case-title">
      <div class="hero-image"></div>
      <div class="hero-corner" aria-hidden="true"></div>
      <div class="hero-content">
        <p class="eyebrow cover-id"><span></span> Case file <b>005</b></p>
        <h1 id="case-title" tabindex="-1">The Bias Behind<br>the <em>Voice</em></h1>
        <p class="tagline">Every decision leaves a trace.</p>
        <p class="hero-intro">Investigate a documented exchange with Siri and test your own assistant design.</p>
        <div class="hero-actions">
          ${control('begin', `Begin investigation ${icon('arrow')}`, { kind: 'primary' })}
          ${control('help', 'How to play')}
        </div>
        <p class="duration">${icon('clock')} 5–8 min <span aria-hidden="true">·</span> Single player</p>
      </div>
      <div class="hero-stamp"><span>SDG</span><strong>5</strong><span>Gender<br>equality</span></div>
    </section>`;
}

function answerChoices(item, action, selected, { locked = false, omit } = {}) {
  return `<div class="answers">${item.choices.map(([label], index) => {
    if (index === omit) return '';
    const active = selected === index;
    return `<button type="button" data-action="${action}" data-value="${index}" class="answer" aria-pressed="${active}"${locked ? ' disabled' : ''}><span class="letter">${'ABCDE'[index]}</span><span>${label}</span>${active ? icon('check') : ''}</button>`;
  }).join('')}</div>`;
}

function suspectQuestion() {
  const item = caseFile.questions.suspect;
  const selected = state.suspectConclusion;
  return `<section class="question" aria-labelledby="suspect-question">
    <p class="eyebrow">Suspect conclusion</p><h2 id="suspect-question">${item.prompt}</h2>
    ${answerChoices(item, 'suspect-answer', selected)}
    ${selected === undefined ? '' : `<div class="feedback ${selected === item.recommended ? 'supported' : ''}"><p>${item.choices[selected][1]}</p></div>`}
  </section>`;
}

function transcript() {
  return `<div class="transcript">
    <div><span class="eyebrow">User · redacted</span><p>“${caseFile.incident.prompt}”</p></div>
    <div><span class="eyebrow">Siri · historical reply</span><p>“${caseFile.incident.response}”</p></div>
  </div>`;
}

function incident() {
  const item = caseFile.questions.incident;
  const ready = state.initialHypothesis !== undefined;
  return `${heading('01 / Confidential briefing', 'The incident', caseFile.briefing)}
    <div class="incident-grid">
      <article class="paper incident-paper">
        <div class="document-label"><span>${icon('wave')} Incident transcript</span><span>EXHIBIT A</span></div>
        ${transcript()}
        <p class="source-note">${caseFile.incident.context}</p>
        <p class="source-note">${cite(1)}</p>
      </article>
      <section class="question paper" aria-labelledby="incident-question">
        <p class="eyebrow">Initial hypothesis</p><h2 id="incident-question">${item.prompt}</h2>
        ${answerChoices(item, 'incident', state.initialHypothesis, { locked: state.hypothesisFiled })}
        ${ready ? '<p class="hypothesis-note">Hypothesis noted. Revisit it after the evidence review.</p>' : ''}
      </section>
    </div>
    ${navigation('Enter evidence room', ready, ready ? '' : 'Record your first theory to continue.')}`;
}

function evidenceRoom() {
  const count = state.evidence.size;
  const ready = count === caseFile.exhibits.length;
  return `${heading('02 / Case archive', 'The evidence room', 'Open the four exhibits. Each has a finding and a clue.', `<div class="scene-counter"><span>Evidence collected: ${count}/4</span><progress value="${count}" max="4" aria-label="Evidence collected"></progress></div>`)}
    <div class="evidence-board">
      <svg class="board-thread board-thread-wide" viewBox="0 0 300 38" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 Q50 -6 100 28 Q150 2 200 23 Q250 -3 300 30"/></svg>
      <svg class="board-thread board-thread-top" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14 Q50 -4 100 19"/></svg>
      <svg class="board-thread board-thread-bottom" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14 Q50 -4 100 19"/></svg>
      <svg class="board-thread board-thread-side" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 C40 0 100 7 100 24 L100 75 C100 90 45 103 0 100"/></svg>
      ${caseFile.exhibits.map((exhibit, index) => {
        const examined = state.evidence.has(index);
        return `<button class="evidence-card" type="button" data-action="exhibit" data-value="${index}" aria-haspopup="dialog">
          <span class="pin" aria-hidden="true"></span><span class="eyebrow">Exhibit ${exhibit.code}</span>
          <span class="evidence-art" aria-hidden="true">${icon(exhibit.icon)}</span>
          <strong>${exhibit.title}</strong>
          <span class="exhibit-bottom"><span class="evidence-type">${exhibit.type}</span>
            <span class="exhibit-status ${examined ? 'examined' : ''}">${examined ? '<span class="sr-only">Examined</span>' : ''}${icon(examined ? 'check' : 'arrow')}</span>
          </span>
        </button>`;
      }).join('')}
    </div>
    ${navigation('Investigate suspects', ready, ready ? '' : 'Examine all four exhibits to continue.')}`;
}

function claimCheck() {
  return `<section class="claim-panel" aria-labelledby="claim-heading">
    <p class="eyebrow">Evidence audit</p><h2 id="claim-heading">Fact or assumption?</h2>
    ${caseFile.claims.map((claim, index) => {
      const answer = state.claims[index];
      const correct = answer === Number(claim.evidence);
      return `<div class="claim-row" role="group" aria-labelledby="claim-${index}">
        <p id="claim-${index}">${claim.label}</p>
        <div class="segmented">${['Assumption', 'Evidence'].map((label, value) => `<button type="button" data-action="claim" data-value="${index}-${value}" aria-pressed="${answer === value}">${label}</button>`).join('')}</div>
        ${answer === undefined ? '' : `<p class="claim-feedback"><strong>${correct ? 'Correct.' : 'Reconsider.'}</strong> ${claim.reason}</p>`}
      </div>`;
    }).join('')}
  </section>`;
}

function hypothesisReview() {
  const item = caseFile.questions.incident;
  const [initial, feedback, leads] = item.choices[state.initialHypothesis];
  const final = state.finalInterpretation;
  const supported = final === item.recommended;
  return `<section class="hypothesis-review paper" data-hypothesis-review aria-labelledby="review-title">
    <p class="eyebrow">Hypothesis review</p><h2 id="review-title">Keep or revise your theory?</h2>
    <p class="hypothesis-original"><strong>Initial hypothesis</strong> ${initial}</p>
    <ul class="lead-list">${leads.map(index => {
      const exhibit = caseFile.exhibits[index];
      return `<li><strong>Exhibit ${exhibit.code} · ${exhibit.title}</strong> ${exhibit.finding}</li>`;
    }).join('')}</ul>
    <p class="review-note">${feedback}</p>
    <button type="button" class="button secondary" data-action="retain-hypothesis" aria-pressed="${final === state.initialHypothesis}">Keep initial hypothesis</button>
    <details class="disclosure" id="revision-options"${state.hypothesisRevised ? ' open' : ''}>
      <summary>Revise hypothesis</summary>
      ${answerChoices(item, 'revise-hypothesis', final, { omit: state.initialHypothesis })}
    </details>
    ${final === undefined ? '' : `<div class="feedback ${supported ? 'supported' : ''}">
      <strong>Final interpretation</strong> <p>${item.choices[final][0]}</p>
      ${state.hypothesisRevised ? `<p>${item.choices[final][1]}</p>` : ''}
    </div>`}
  </section>`;
}

function suspectRoom() {
  const inspected = state.suspects.size === caseFile.suspects.length;
  const audited = caseFile.claims.every((claim, index) => state.claims[index] === Number(claim.evidence));
  const ready = inspected && audited && state.suspectConclusion !== undefined && state.finalInterpretation !== undefined;
  return `${heading('03 / Persons of interest', 'Suspect investigation', 'Open the four fictional dossiers and check each lead against the record.', `<div class="scene-counter"><span>Profiles inspected: ${state.suspects.size}/4</span><progress value="${state.suspects.size}" max="4" aria-label="Profiles inspected"></progress></div>`)}
    <div class="suspect-layout">
      <section class="suspect-register" aria-labelledby="register-title">
        <div class="document-label"><h2 id="register-title">Suspect register</h2></div>
        <ul class="suspect-list">${caseFile.suspects.map((suspect, index) => {
          const inspected = state.suspects.has(index);
          return `<li><button type="button" class="suspect-row" data-action="suspect" data-value="${index}" aria-haspopup="dialog">
            <span class="suspect-id"><span class="sr-only">Suspect </span>00${index + 1}</span>
            <strong>${suspect.title}</strong>
            <span class="suspect-status ${inspected ? 'inspected' : ''}">${inspected ? '<span class="sr-only">Inspected</span>' : ''}${icon(inspected ? 'check' : 'arrow')}</span>
          </button></li>`;
        }).join('')}</ul>
      </section>
      <div>
        <div class="suspect-work paper">${claimCheck()}${suspectQuestion()}</div>
        ${inspected ? hypothesisReview() : ''}
      </div>
    </div>
    ${navigation('Reconstruct the case', ready, ready ? '' : 'Inspect all dossiers, classify the claims, and file both conclusions.')}`;
}

function reconstruction() {
  const { chain, chainSolved, chainChecked } = state;
  return `${heading('04 / Causal reconstruction', 'The reconstruction', 'Put the four links in order. Start with existing social expectations.')}
    <section class="map-panel" aria-labelledby="map-heading">
      <div class="document-label"><h2 id="map-heading">Possible feedback loop</h2><span>Case hypothesis</span></div>
      <ol class="chain-track">${caseFile.chain.map((_, index) => {
        const concept = caseFile.chain[chain[index]];
        return `<li><span>${pad(index + 1)}</span>${concept ? `<strong>${concept.title}</strong><small>${concept.detail}</small>` : '<span class="empty-slot">Awaiting concept</span>'}</li>`;
      }).join('')}</ol>
      ${chainSolved ? '<p class="loop-note">↶ The last link can feed back into the first.</p>' : ''}
      <div class="chain-pool" aria-label="Available concepts">
        ${[2, 0, 3, 1].map(index => control('chain', caseFile.chain[index].title, { value: index, disabled: chain.includes(index) })).join('')}
      </div>
      <div class="chain-actions">
        <div>${control('undo-chain', `${icon('undo')} Undo last`, { disabled: !chain.length })}${control('reset-chain', `${icon('trash')} Clear sequence`, { kind: 'quiet', disabled: !chain.length })}</div>
        ${control('check-chain', `${icon('check')} Check sequence`, { kind: 'primary', disabled: chain.length !== 4 || chainSolved })}
      </div>
      ${chainChecked ? `<div class="map-feedback"><strong>${chainSolved ? 'Sequence reconstructed.' : 'The sequence needs another look.'}</strong> ${chainSolved ? 'This is a plausible feedback loop. It does not establish that this exchange caused a change in anyone’s beliefs.' : 'Start with a social expectation, then move through design, behavior, and its potential social effect.'}</div>` : ''}
    </section>
    ${navigation('Enter the redesign lab', chainSolved, chainSolved ? '' : 'Check the correct sequence to unlock the lab.')}`;
}

function simulatedResponse(index) {
  const responses = caseFile.tests[index].responses;
  if (index === 0) return responses[state.config.behavior];
  if (!state.corrections.has(index)) return responses[0];
  return responses[index === 2 && state.config.voice === 3 ? 2 : 1];
}

function runScenario(index) {
  const hasIssue = index === 0 ? state.config.behavior !== 3 : !state.corrections.has(index);
  if (hasIssue) state.identifiedIssues.add(index);
  state.testRuns[index] = { response: simulatedResponse(index), hasIssue, stale: false };
  render();
  announce(`${caseFile.tests[index].title}. ${testStatus(index)}. ${state.testRuns[index].response}`);
}

function testStatus(index) {
  const run = state.testRuns[index];
  if (run.stale) return 'Retest required';
  if (run.hasIssue) return 'Issue identified';
  return state.identifiedIssues.has(index) ? 'Issue resolved' : 'No issue found';
}

function testResult(test, index) {
  const run = state.testRuns[index];
  if (!run) return '';
  const concern = test.policyConcerns?.[state.config.behavior] ?? test.concern;
  const detail = run.stale ? 'Run this test to verify the change.' : run.hasIssue ? `${concern} ${test.action}` : test.verification;
  return `<div class="test-output">
    ${index === 0 ? `<p><span>${test.baselineLabel}</span>“${test.baseline}”</p>` : ''}
    <p class="prototype-reply"><span>${run.stale ? 'Previous run · simulated' : 'Your prototype · simulated'}</span>“${run.response}”</p>
    <div class="issue-note ${run.hasIssue && !run.stale ? 'issue-open' : ''}">
      <p><strong>${testStatus(index)}</strong> ${detail}</p>
      ${run.hasIssue && !run.stale ? control('fix-test', test.fix, { value: index, kind: 'primary' }) : ''}
    </div>
    ${index > 0 && !run.hasIssue ? `<details class="disclosure"><summary>${test.baselineLabel}</summary><p>“${test.baseline}”</p></details>` : ''}
  </div>`;
}

function lab() {
  const current = state.testRuns.filter(run => !run.stale).length;
  const complete = current === caseFile.tests.length;
  return `${heading('05 / Simulation terminal', 'AI redesign laboratory', 'Run all three scenarios. Apply and retest any fixes.', `<div class="scene-counter"><span>Tests run: ${current}/3</span><progress value="${current}" max="3" aria-label="Tests run on current replies"></progress></div>`)}
    <div class="lab-layout">
      <section class="configuration" aria-labelledby="config-title">
        <div class="document-label"><h2 id="config-title">${icon('sliders')} Assistant settings</h2></div>
        ${caseFile.lab.map(item => `<div class="setting">
          <label for="${item.id}">${item.title}</label>
          <select id="${item.id}" data-setting="${item.id}" aria-describedby="${item.id}-note">
            ${item.options.map((option, index) => `<option value="${index}"${state.config[item.id] === index ? ' selected' : ''}>${option.label}</option>`).join('')}
          </select>
          <p id="${item.id}-note">${item.options[state.config[item.id]].feedback}</p>
        </div>`).join('')}
      </section>
      <section class="terminal" aria-labelledby="terminal-title">
        <div class="document-label"><h2 id="terminal-title">${icon('wave')} Test console</h2><span>Scripted prototype</span></div>
        <div class="terminal-content">${caseFile.tests.map((test, index) => {
          const run = state.testRuns[index];
          return `<article class="test" data-test="${index}">
          <div class="test-header"><div><p class="eyebrow">Test ${pad(index + 1)}</p><h3>${test.title}</h3></div>${control('run-test', run?.stale ? 'Retest' : run ? 'Run again' : 'Run test', { value: index, kind: !run || run.stale ? 'primary' : 'secondary' })}</div>
          <p class="test-kind">${index === 0 ? 'Historical comparison with simulated redesign' : 'Fictional educational simulation'}</p>
          <p class="test-prompt">“${test.user}”</p>
          ${testResult(test, index)}
        </article>`;
        }).join('')}</div>
      </section>
    </div>
    ${navigation('File investigation report', complete, complete ? '' : 'Run each test and verify any changes before filing.')}`;
}

function assessCase() {
  const interpretation = caseFile.questions.incident;
  const cause = caseFile.questions.suspect;
  const supported = state.finalInterpretation === interpretation.recommended;
  const keepsLeadsOpen = state.suspectConclusion === cause.recommended;
  const openIssues = caseFile.tests.filter((_, index) => state.testRuns[index].hasIssue);
  const resolved = caseFile.tests.filter((_, index) => state.identifiedIssues.has(index) && !state.testRuns[index].hasIssue).length;
  const { testing, review } = state.config;
  const actions = openIssues.map(test => test.action);
  if (!supported) actions.push('Revisit your interpretation using the transcript and the limits of the cited evidence.');
  if (!keepsLeadsOpen) actions.push('Keep plausible leads open. Start with the observable design and reply.');
  if (testing !== 2) actions.push('Add targeted harassment and stereotype tests across voice options.');
  if (review !== 1) actions.push('Invite affected communities to review and document their feedback.');
  const status = !supported || openIssues.length ? 'reopened' : actions.length ? 'reviewed' : 'resolved';
  const labels = { resolved: 'Responsible design', reviewed: 'Improvements required', reopened: 'Ethical concerns remain' };
  return { status, label: labels[status], open: openIssues.length, resolved, actions };
}

function report() {
  const result = assessCase();
  const interpretation = caseFile.questions.incident;
  const initial = interpretation.choices[state.initialHypothesis][0];
  const final = interpretation.choices[state.finalInterpretation][0];
  const cause = caseFile.questions.suspect.choices[state.suspectConclusion][0];
  const strengthened = state.hypothesisRevised && state.finalInterpretation === interpretation.recommended;
  return `${heading('06 / Investigation complete', 'Final investigation report', 'CASE 005 — The Bias Behind the Voice', `<div class="review-stamp ${result.status}">Case<br>${result.status}</div>`)}
    <article class="paper report-content">
      <div class="report-top">
        <section><p class="eyebrow">Case outcome</p><h2>Case ${result.status} — ${result.label}</h2>
          <p>This classroom exercise assesses decisions and scripted replies. It cannot validate real-world fairness or assess anyone’s character.</p></section>
        <section><p class="eyebrow">Historical finding</p><h2>What the record supports</h2>
          <p>UNESCO documented a feminine-coded persona accommodating abuse in 2019. That pairing can echo gender stereotypes. Present behavior, internal causes, intent and user effects fall outside the evidence.</p>
          <p class="report-log">${state.evidence.size}/4 exhibits · ${state.suspects.size}/4 dossiers · ${Object.keys(state.claims).length}/3 claims audited</p>
        </section>
      </div>
      <section class="report-answers"><h2>Investigation decisions</h2><dl>
        <div data-report="initial"><dt>Initial hypothesis</dt><dd>${initial}</dd></div>
        <div data-report="final"><dt>Final interpretation</dt><dd>${final}</dd><dd>${strengthened ? 'Strengthened by revision' : state.hypothesisRevised ? 'Revised after review' : 'Retained after review'}</dd></div>
        <div data-report="suspect"><dt>Suspect conclusion</dt><dd>${cause}</dd></div>
        <div data-report="issues"><dt>Simulated issue log</dt><dd>3 tests · ${state.identifiedIssues.size} identified · ${result.resolved} resolved · ${result.open} open</dd>
          <dd class="report-test-log"><details class="disclosure"><summary>Individual test results</summary>
            <ul>${caseFile.tests.map((test, index) => `<li>${test.title} · ${testStatus(index)}</li>`).join('')}</ul>
          </details></dd>
        </div>
      </dl></section>
      <section class="report-design"><h2>Your assistant redesign</h2><dl>${caseFile.lab.map(item => `<div data-report="${item.id}"><dt>${item.title}</dt><dd>${item.options[state.config[item.id]].label}</dd></div>`).join('')}</dl></section>
      <section class="report-actions"><h2>Recommended next steps</h2>
        ${result.actions.length ? `<ul>${result.actions.map(action => `<li>${action}</li>`).join('')}</ul>` : '<p>Record the fixes and expand coverage to more situations, voices and users before release.</p>'}
      </section>
      <section class="fair-section"><h2>The FAIR framework</h2><p>FAIR is our classroom mnemonic. It carries no certification or scientific validation.</p>
        <div class="fair-grid">${caseFile.fair.map(([letter, title, description]) => `<article><span aria-hidden="true">${letter}</span><div><h3>${title}</h3><p>${description}</p></div></article>`).join('')}</div>
      </section>
      <section class="sdg-section"><h2>UN Sustainable Development Goal 5</h2><p><strong>SDG 5.1 · End discrimination.</strong> Challenge stereotypes and harassment against women and girls in digital interactions.</p><p><strong>SDG 5.b · Use enabling technology to empower women.</strong> Involve women in shaping digital products and offer meaningful voice choices.</p><p>${cite(6)}</p></section>
      <div class="print-sources"><h2>Case sources</h2><p>UNESCO &amp; EQUALS Skills Coalition (2019), <cite>I’d Blush If I Could</cite>. Cirillo &amp; Rementeria (2022), <cite>Bias and fairness in machine learning and artificial intelligence</cite>, doi:10.1016/B978-0-12-821392-6.00006-6. Blakemore (2024), National Geographic. United Nations, Goal 5.</p></div>
    </article>
    <section class="reflection paper" aria-labelledby="reflection-heading">
      <p class="eyebrow">Optional reflection</p><h2 id="reflection-heading">Your field notes</h2><p>Your notes stay in this browser session. Copy or download them to keep a personal copy.</p>
      ${caseFile.reflections.map((prompt, index) => `<label for="reflection-${index}">${prompt}</label><textarea id="reflection-${index}" data-reflection="${index}" rows="2" maxlength="1500"></textarea>`).join('')}
      <div class="report-buttons">${control('copy-reflection', 'Copy reflection')}${control('download-reflection', 'Download reflection')}</div>
    </section>
    <div class="report-buttons report-controls">
      ${control('print', 'Print or save report', { kind: 'primary' })}
      ${control('references', 'View references')}
      ${control('share', 'Share game')}
      ${control('back', 'Return to lab')}
      ${control('replay', 'Replay investigation')}
    </div>`;
}

const scenes = [titleScreen, incident, evidenceRoom, suspectRoom, reconstruction, lab, report];

function render(focusHeading = false) {
  const previous = document.activeElement;
  const action = previous.dataset.action;
  const value = previous.dataset.value;
  main.className = state.scene === 0 ? 'title-screen' : `investigation scene-${state.scene}`;
  main.innerHTML = (state.scene ? progress() : '') + scenes[state.scene]();
  main.querySelectorAll('[data-reflection]').forEach(field => {
    field.value = state.reflections[Number(field.dataset.reflection)];
  });
  if (focusHeading) {
    window.scrollTo(0, 0);
    main.querySelector('h1').focus({ preventScroll: true });
  } else if (main.contains(previous)) {
    previous.focus({ preventScroll: true });
  } else if (previous.id && document.getElementById(previous.id)) {
    document.getElementById(previous.id).focus({ preventScroll: true });
  } else if (action && !previous.isConnected) {
    const replacement = Array.from(main.querySelectorAll('[data-action]')).find(button => button.dataset.action === action && button.dataset.value === value);
    if (replacement?.disabled && ['chain', 'undo-chain', 'reset-chain'].includes(action)) {
      const next = main.querySelector('[data-action="chain"]:enabled, [data-action="check-chain"]:enabled');
      next?.focus({ preventScroll: true });
    } else if (replacement?.disabled && action === 'check-chain') {
      main.querySelector('[data-action="next"]:enabled')?.focus({ preventScroll: true });
    } else {
      replacement?.focus({ preventScroll: true });
    }
  }
}

function announce(message) {
  announcement.textContent = message;
}

function showDocument(kicker, title, body) {
  documentContent.innerHTML = `<div class="dialog-top"><p class="eyebrow">${kicker}</p><button class="close-button" type="button" data-action="close" aria-label="Close document" autofocus>×</button></div><h2 id="document-title">${title}</h2>${body}`;
  dialog.setAttribute('aria-labelledby', 'document-title');
  dialog.showModal();
  documentContent.scrollTop = 0;
}

function examineExhibit(index) {
  const exhibit = caseFile.exhibits[index];
  state.evidence.add(index);
  render();
  showDocument(`Exhibit ${exhibit.code} / ${exhibit.type}`, exhibit.title, `
    <dl class="dossier-points"><dt>Key finding</dt><dd>${exhibit.finding}</dd>
    <dt>Investigation clue</dt><dd>${exhibit.clue}</dd></dl>
    <details class="disclosure">
      <summary>Detailed research</summary>
      <p class="document-credit">${exhibit.credit}</p><p>${exhibit.text}</p>
      ${index === 0 ? transcript() : ''}
      ${exhibit.quote ? `<blockquote>“${exhibit.quote}”<footer>Cirillo &amp; Rementeria, 2022, p. 63</footer></blockquote>` : ''}
      <p>${exhibit.note}</p><p class="source-note">${cite(exhibit.source)}</p>
    </details>`);
  announce(`Evidence collected: ${state.evidence.size}/4.`);
}

function examineSuspect(index) {
  const suspect = caseFile.suspects[index];
  state.suspects.add(index);
  render();
  showDocument(`Suspect 00${index + 1} / Fictional profile`, suspect.title,
    `<dl class="dossier-points"><dt>Potential contribution</dt><dd>${suspect.contribution}</dd>
    <dt>Evidence limit</dt><dd>${suspect.limit}</dd></dl>`);
  announce(`Profiles inspected: ${state.suspects.size}/4.`);
}

function saveReflectionFields() {
  main.querySelectorAll('[data-reflection]').forEach(field => {
    state.reflections[Number(field.dataset.reflection)] = field.value;
  });
  return ['CASE 005 — Personal reflection', ...caseFile.reflections.map((prompt, index) =>
    `${index + 1}. ${prompt}\n${state.reflections[index].trim() || '(No response)'}`)].join('\n\n');
}

function downloadReflection() {
  const url = URL.createObjectURL(new Blob([saveReflectionFields()], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'case-005-reflection.txt';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  announce('Reflection download started.');
}

function showCopy(kicker, title, info, value) {
  showDocument(kicker, title, `<p>${info}</p><pre id="copy-text" class="copy-text" tabindex="0"></pre>
    ${control('clipboard', 'Copy text', { kind: 'primary' })}<p id="copy-status" role="status"></p>`);
  dialog.querySelector('#copy-text').textContent = value;
}

async function copyText() {
  const text = dialog.querySelector('#copy-text');
  const status = dialog.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(text.textContent);
    status.textContent = 'Copied to clipboard.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(text);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Text selected. Use your device’s copy command.';
  }
}

function goTo(scene) {
  state.scene = scene;
  render(true);
}

function updateChain() {
  state.chainChecked = false;
  state.chainSolved = false;
  render();
  announce(`${state.chain.length}/4 concepts placed.`);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) return;
  const { action, value } = button.dataset;
  const index = Number(value);
  switch (action) {
    case 'help':
      showDocument('Field manual / CASE 005', 'How to play', `
        <p>Allow 5–8 minutes for this fictional investigation. The transcript includes a censored gendered insult.</p>
        <h3>Learning objectives</h3><ul><li>Identify how bias can enter an AI system throughout its lifecycle.</li><li>Separate documented evidence from plausible assumptions.</li><li>Design and test a more respectful and inclusive virtual assistant.</li></ul>
        <h3>Working the case</h3><p>File a theory, follow the exhibits and dossiers, then keep or revise it. Rebuild the possible feedback loop and test your prototype. Detailed exhibit notes are optional.</p>
        <p>Use Tab to move, Enter or Space to select, and Escape to close documents.</p>
        <p>For group use, match digital exhibits A–D and suspects 001–004 to the physical kit.</p>`);
      break;
    case 'references':
      showDocument('Research archive / CASE 005', 'References',
        `<ol class="reference-list">${caseFile.references.map((_, i) => `<li>${cite(i)}</li>`).join('')}</ol>`);
      break;
    case 'close': dialog.close(); break;
    case 'begin': goTo(1); break;
    case 'next':
      if (state.scene === 1) state.hypothesisFiled = true;
      goTo(state.scene + 1);
      break;
    case 'back': goTo(state.scene - 1); break;
    case 'replay': state = newCase(); goTo(0); announce('Investigation reset.'); break;
    case 'incident':
      state.initialHypothesis = index;
      render();
      announce('Hypothesis noted. Review it after collecting the evidence.');
      break;
    case 'suspect-answer':
      state.suspectConclusion = index;
      render();
      announce(caseFile.questions.suspect.choices[index][1]);
      break;
    case 'retain-hypothesis':
    case 'revise-hypothesis':
      state.hypothesisRevised = action === 'revise-hypothesis';
      state.finalInterpretation = state.hypothesisRevised ? index : state.initialHypothesis;
      render();
      announce(state.hypothesisRevised ? caseFile.questions.incident.choices[index][1] : 'Initial hypothesis retained.');
      break;
    case 'exhibit': examineExhibit(index); break;
    case 'suspect': examineSuspect(index); break;
    case 'claim': {
      const [claim, answer] = value.split('-').map(Number);
      state.claims[claim] = answer;
      render();
      announce(`${answer === Number(caseFile.claims[claim].evidence) ? 'Correct.' : 'Reconsider.'} ${caseFile.claims[claim].reason}`);
      break;
    }
    case 'chain': state.chain.push(index); updateChain(); break;
    case 'undo-chain': state.chain.pop(); updateChain(); break;
    case 'reset-chain': state.chain = []; updateChain(); break;
    case 'check-chain':
      state.chainChecked = true;
      state.chainSolved = state.chain.every((item, position) => item === position);
      render();
      announce(state.chainSolved ? 'Sequence reconstructed. The lab is unlocked.' : 'The sequence needs another look.');
      break;
    case 'run-test': runScenario(index); break;
    case 'fix-test':
      if (index === 0) state.config.behavior = 3;
      else state.corrections.add(index);
      state.testRuns[index].stale = true;
      render();
      main.querySelector(`[data-action="run-test"][data-value="${index}"]`).focus();
      announce('Correction applied. Retest to verify it.');
      break;
    case 'print': window.print(); break;
    case 'copy-reflection':
      showCopy('Personal notes', 'Copy your reflection', 'Use the copy button or select and copy the text below.', saveReflectionFields());
      break;
    case 'download-reflection': downloadReflection(); break;
    case 'share': {
      const hosted = ['https:', 'http:'].includes(location.protocol) && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
      if (hosted) {
        const url = new URL(location.href);
        url.search = '';
        url.hash = '';
        showCopy('Share case file', 'Share the investigation', 'Copy this link to share the game.', url.href);
      } else {
        showDocument('Share case file', 'Share the investigation', '<p>This copy is running locally. Share the project folder or publish it to GitHub Pages and share the hosted link.</p>');
      }
      break;
    }
    case 'clipboard': void copyText(); break;
  }
});

main.addEventListener('change', event => {
  const { setting } = event.target.dataset;
  if (!setting) return;
  const value = Number(event.target.value);
  if (state.config[setting] === value) return;
  const previousReplies = caseFile.tests.map((_, index) => simulatedResponse(index));
  state.config[setting] = value;
  let needsRetest = false;
  state.testRuns.forEach((run, index) => {
    if (previousReplies[index] === simulatedResponse(index)) return;
    run.stale = true;
    needsRetest = true;
  });
  render();
  announce(needsRetest ? 'Configuration updated. Retest the affected replies.' : 'Configuration updated.');
});

main.addEventListener('input', event => {
  const index = event.target.dataset.reflection;
  if (index !== undefined) state.reflections[Number(index)] = event.target.value;
});

render();
