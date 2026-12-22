// BH-012, BH-015–017. Juniper’s guest and organizer controls, with Blue Hole's
// own invitation scheme, depth exercise, terrain and visitor lifecycle.
(() => {
  'use strict';
  if (typeof Spring === 'undefined' || typeof createOutingSession !== 'function' ||
      typeof shapes === 'undefined' || typeof CoveSettings === 'undefined' ||
      typeof DiveGuide === 'undefined' || document.documentElement.dataset.edition !== '15-plan') return;
  const Outing = Spring.invitation, Itinerary = Spring.itinerary;
  const welcome = document.getElementById('welcome');
  let visit = 0;
  const $ = (id) => document.getElementById(id);
  const all = (sel) => Array.from(document.querySelectorAll(sel));
  const click = (id, fn) => $(id).addEventListener('click', fn);
  const show = (id, visible) => ($(id).hidden = !visible);
  function el(tag, text, parent, cls = '') {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function icon(node, key) {
    // Only statically bundled paths enter the SVG.
    node.innerHTML = '<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24">' + shapes[key] + '</svg>';
  }
  all('[data-i]').forEach((n) => icon(n, n.dataset.i));
  const settings = $('settings');
  function closeSettings() {
    settings.open = false;
  }
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#settings') || e.target.closest('#pro')) closeSettings();
  });
  settings.onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSettings();
      settings.querySelector('summary').focus();
    }
  };
  function fill(id, options) {
    options.forEach((v) => $(id).add(new Option(v, v)));
  }
  function check(parent, key, label, checked = false) {
    const row = el('label', '', $(parent), 'check');
    const box = el('input', '', row);
    box.type = 'checkbox';
    box.id = key;
    box.checked = checked;
    row.append(label);
    return box;
  }
  function report(text) {
    if (document.body.classList.contains('full')) expand(false);
    $('status').firstElementChild.textContent = text;
    show('status', true);
  }
  $('status').querySelector('button').onclick = () => show('status', false);
  let dirty = false;
  let session = createOutingSession();
  const standard = Spring.standard;
  let attached;
  let editorUnitsChosen = false;
  let system = standard.system,
    profile = structuredClone(standard.profile),
    selected = -1;
  // Retain the shared alert even if a diver is removed while it is active.
  const editorError = $('editor-error');
  function clearEditorError() {
    const field = document.querySelector('#divers [aria-describedby="editor-error"]');
    field?.removeAttribute('aria-describedby');
    field?.removeAttribute('aria-invalid');
    editorError.hidden = true;
    editorError.textContent = '';
    if (editorError.parentElement !== $('compose-state').parentElement)
      $('compose-state').after(editorError);
  }
  function changed() {
    dirty = true;
    reviewed = null;
    // A private draft is still editable. Its earlier guest preview no
    // longer represents the author's sharing choices.
    if (session.active?.source === 'Your preview') {
      session.clear();
      section = null;
      $('copyLink').onclick = null;
      resetManual();
      for(const id of ['qr-preview','edition-text','modal-status','content','cue-lines',
          'cue-source','cue-heading','cue-step','brief-source']) $(id).replaceChildren();
      copyNotice();
      activeBanner();
    }
    if (presenter) presenter.reset();
    required();
  }
  window.addEventListener('beforeunload', (event) => {
    if (dirty || session.pending) {
      event.preventDefault();
      event.returnValue = true;
    }
  });
  document.addEventListener('input', (e) => {
    if (!e.target.closest('#plan') || e.target.closest('#dossier')) return;
    changed();
    clearEditorError();
    if (e.target.closest('.limits-card,#gas-panel') && e.target.id !== 'units') origin('Edited plan');
    if (step === 2 && e.target.closest('#divers')) gasSummary();
  });
  // The changing select fires input before TeamPrep records its reference
  // pressure. Recheck after that handler has committed the new rate basis.
  $('divers').addEventListener('change', e=>{
    if(step===2 && e.target.matches('[data-gear="reference"]')) gasSummary();
  });
  function top() {
    document.querySelector('aside').scrollTop = 0;
    document.querySelector('main').scrollTop = 0;
    window.scrollTo(0, 0);
  }
  const preferences = CoveSettings.mount($, refreshUnits, (enabled) => {
    show('status', false);
    closeSettings();
    mode(enabled ? 'plan' : 'dossier');
    if (enabled) $('plan').querySelector('h1').focus({ preventScroll: true });
    else document.querySelector('nav [data-tab=dossier]').focus();
  });
  // The header always opens this tab’s Plan. Only the explicit switch enables editing.
  function mode(tab, proof = false) {
    experience.cancelWaiting();
    if (!preferences.pro && ['plan','brief','tools'].includes(tab)) tab = 'dossier';
    const briefing = tab === 'brief' && briefingPlan();
    if (tab === 'brief' && !briefing) return;
    buddyScan?.cancel();
    restoreGuest();
    show('proof', proof);
    const editing = ['plan','brief','tools'].includes(tab);
    show('pro-actions', editing || proof);
    show('dive-tools', tab === 'tools');
    for (const button of all('#pro-actions [data-tab]'))
      button.setAttribute('aria-pressed', button.dataset.tab === tab);
    $('share').setAttribute('aria-pressed', proof);
    if (document.body.classList.contains('full')) expand(false);
    experience.resetMeasure();
    drawer(false);
    options(false);
    document.body.dataset.mode = tab;
    if (tab === 'dossier') guide.display(session.active?.edition, proof ? 'Received' : session.active?.source, proof);

    for (const id of ['explore', 'plan', 'brief', 'dossier']) show(id, tab === id);
    all('header nav button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === (editing ? 'dossier' : tab)));
    if (tab === 'plan') {
      renderStep();
    }
    if (briefing) $('brief-source').textContent = briefing === standard ? 'Example dive' :
      DiveGuide.when(briefing) + ' · ' + briefing.goal;
    experience.refresh();
    top();
  }
  all('button[data-tab]').forEach((b) => (b.onclick = () =>
    mode(b.dataset.tab === 'dossier' && preferences.pro ? 'plan' : b.dataset.tab)));
  document.querySelector('nav').onkeydown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const buttons = all('header nav button').filter((button) => !button.hidden);
    const b = buttons[(buttons.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length];
    b.click();
    b.focus();
  };
  let disposeReplay;
  function stopReplay() {
    disposeReplay?.();
    disposeReplay = null;
  }
  $('modal').addEventListener('close', () => {
    if (!$('modal').open) {
      stopReplay();
      resetManual();
      $('copy-state').textContent = '';
    }
  });
  function modal(title) {
    stopReplay();
    const box = $('modal');
    $('title').textContent = title;
    $('modal-status').textContent = '';
    $('content').replaceChildren();
    $('qr-preview').replaceChildren();
    $('copyLink').onclick = null;
    $('copy-state').textContent = '';
    show('edition-view', false);
    resetManual();
    if (!box.open) box.showModal();
    box.scrollTop = 0;
    return $('content');
  }
  click('close', () => {
    stopReplay();
    $('modal').close();
  });
  // JB-114/115. No plan or team objects enter this dialog.
  if (
    $('quick-tools') &&
    typeof showCalculators === 'function' &&
    typeof QuickEstimates !== 'undefined' &&
    typeof TeamPrep !== 'undefined' &&
    TeamPrep.ratedTank &&
    typeof DiveProfile !== 'undefined' &&
    typeof GasExample !== 'undefined'
  ) {
    show('quick-tools', true);
    click('quick-tools', () => showCalculators(modal('SAC & weights'), el, system, Spring.pressureHint));
    $('modal').addEventListener('close', () => {
      const tools = $('content').querySelector('.quick');
      if ($('modal').open || !tools) return;
      tools.remove();
      if (document.activeElement === document.body && !$('dive-tools').hidden) $('quick-tools').focus();
    });
  }
  function help() {
    CoveSettings.about(modal('About Blue Hole'), el);
  }
  // JB-161. Native buttons give the same contextual help by touch and keyboard.
  const definitions = {
    altitude: 'The spring sits high above sea level. Air pressure at the surface is lower here than it is at the coast.',
    visibility: 'Visibility describes how far you can see underwater. Light, particles and activity change it.',
    freshwater: 'Blue Hole is fresh water. With the same gear, you’ll be less buoyant here than in salt water.',
    spring: 'At a spring, groundwater reaches the surface. At Blue Hole it rises into this deep pool.',
    cenote: 'A natural opening where the ground over a water-filled cavity collapsed.',
    night: 'After dark, your light illuminates a small part of the spring at a time.',
    ndl: 'No-decompression limit. The simulation estimates whole minutes left at this depth before a direct ascent would require stops. It uses air, an ascent at 10 m/min (about 33 ft/min), 0.85 bar at the surface and GF High 85%. Use your own computer in the water.',
    ledge: 'A shelf in the rock wall.',
  };
  document.addEventListener('click', (event) => {
    const term = event.target.closest('button[data-term]');
    if (!term) return;
    $('term-title').textContent = term.textContent;
    $('meaning').textContent = definitions[term.dataset.term];
    $('definition').showModal();
  });
  click('help', help);

  // Plan edits update exactly one source quantity. A unit change redraws only.
  fill('goal', Outing.goals.slice(1, 4));
  $('goal').value = standard.goal;
  // JB-110. Keep a public route snapshot separate from all private settings.
  const editableSwim =
    typeof Itinerary !== 'undefined' &&
    typeof Itinerary.timeline === 'function' &&
    typeof buildLegs === 'function' &&
    typeof DiveProfile !== 'undefined' &&
    typeof showDiveReplay === 'function' &&
    !!DiveProfile.examplePair &&
    typeof Outing.timeline === 'function';
  function draftOptions(open = false) {
    if (!editableSwim) return;
    return {
      open,
      swim: attached,
      oxygen: profile.oxygen?.[0],
      apply(swim, oxygen) {
        const { maxM, minutes } = Itinerary.describe(swim);
        const candidate = {
          ...profile,
          depth: [String(maxM), 'm'],
          duration: [String(minutes), 'min'],
          oxygen: [String(oxygen), '%'],
        };
        const result = limits(candidate, swim);
        if (result.message) return result.message;
        profile = candidate;
        attached = Object.freeze([...swim]);
        $('goal').value = Spring.goals[1];
        changed();
        stopReplay();
        $('modal').close();
        move(2);
        origin('Timed swim in your plan');
        drawPlan();
        $('build-swim').focus();
      },
    };
  }
  // JB-072. A replay owns only its open dialog and the initial unit preference.
  if (
    typeof GasExample !== 'undefined' &&
    typeof DiveProfile !== 'undefined' &&
    typeof showDiveReplay === 'function' &&
    typeof Spring !== 'undefined'
  ) {
    show('dive-replay', true);
    if (editableSwim) {
      show('build-swim', true);
      click('build-swim', () => {
        disposeReplay = showDiveReplay(
          modal('Edit a timed swim'),
          el,
          system,
          null,
          undefined,
          draftOptions(true),
        );
      });
    }
    click('dive-replay', () => {
      disposeReplay = showDiveReplay(modal('Replay a dive'), el, system, null, undefined);
    });
  }
  // Comparison tools use separate example data.
  if (typeof GasExample !== 'undefined' && typeof showGasExamples === 'function') {
    show('gas-examples', true);
    click('gas-examples', () => {
      showGasExamples(modal('Compare cylinders'), el, system);
    });
  }
  // JB-076. Only a deliberate action in private prep can supply a team.
  const runTeam =
    !$('dive-replay').hidden && typeof TeamPrep !== 'undefined'
      ? (team) => {
          const duration = profile.duration;
          const minutes = duration && !Outing.issue({ duration }) ? Number(duration[0]) : undefined;
          disposeReplay = showDiveReplay(
            modal('Team replay'),
            el,
            system,
            team,
            minutes,
            draftOptions(!!attached),
          );
        }
      : null;
  const planner = typeof ProPlanner === 'undefined' ? null : ProPlanner.mount($, el, runTeam, Itinerary,
    (row, planned=profile.start)=>Spring.readDiver(row,planned));
  show('limit-plot', !!planner);
  show('tank-notes', !!planner);
  function origin(label) {
    $('draft-origin').textContent = label;
  }
  origin('Starting with the example dive');
  const inputs = {};
  let sources = {};
  for (const [key, [name]] of Object.entries(Outing.fields)) {
    const parent =
      { altitude: 'site-reference', depth: 'numbers', duration: 'numbers', oxygen: 'mix-row' }[key] ||
      'pressures';
    const label = el('label', '', $(parent));
    const caption = el('span', name, label);
    const input = el('input', '', label);
    input.id = key;
    if (key === 'altitude') input.readOnly = true;
    if (key === 'oxygen') input.setAttribute('aria-describedby', 'percent-help');
    input.inputMode = 'decimal';
    input.placeholder = '—';
    input.autocomplete = 'off';
    input.addEventListener('input', () => {
      if (['duration', 'depth', 'oxygen'].includes(key)) detach();
      const raw = input.value;
      const pressure = Outing.fields[key][1] === 'pressure';
      const shown = pressure && (Outing.pressureLabels(profile, system)?.[key] ??
        Outing.display(profile[key], Outing.unit(key, system)));
      if (!raw) delete profile[key];
      else if (shown !== raw)
        profile[key] = Outing.quantity(key, raw, system, pressure ? undefined : sources[key]);
      if (pressure) {
        // A new adjacent limit can require more places on a converted peer.
        const labels = Outing.pressureLabels(profile, system);
        for (const peer of ['start', 'turn', 'reserve']) {
          const target = Outing.unit(peer, system);
          if (peer !== key && profile[peer] && profile[peer][1] !== target)
            inputs[peer].input.value = labels?.[peer] ?? Outing.display(profile[peer], target);
        }
      }
      validate();
    });
    caption.id = key + '-label';
    input.setAttribute('aria-labelledby', caption.id);
    const error = el('span', '', label, 'field-error');
    error.id = key + '-error';
    error.hidden = true;
    inputs[key] = { caption, input, name, error };
  }
  function compare() {
    const { rows, missing, invalid, unit } = Outing.comparePressures(profile, system);
    const box = $('comparison');
    show('gap-note', rows.length > 0);
    box.replaceChildren();
    if (invalid) {
      el('p', 'Correct the values above to compare pressures.', box);
    } else if (!rows.length) el('p', 'Enter start, turn and reserve to see the two differences.', box);
    for (const { label, gap } of rows) {
      const line = el('div', '', box, 'row spaced');
      el('span', label, line);
      el('strong', gap + ' ' + unit, line);
    }
    if (missing.length) el('p', 'Still blank · ' + missing.join(', '), box, 'fine');
    return missing;
  }
  const timedLines = () => (attached ? Outing.timeline(attached, system) : []);
  function detach() {
    if (!attached) return;
    attached = undefined;
    $('draft-swim').hidden = false;
    $('draft-swim').textContent = 'Timing removed after the edit. The proposed values stay in your plan.';
  }
  function showTiming() {
    const box = $('draft-swim');
    if (!attached) return;
    box.hidden = false;
    box.replaceChildren();
    const lines = el('details', '', box, 'trial');
    el('summary', 'Proposed swim · ' + profile.duration[0] + ' min', lines);
    for (const line of timedLines()) el('p', line, lines);
    const remove = el('button', 'Remove timing', lines, 'text');
    remove.onclick = () => {
      detach();
      changed();
      validate();
      $('build-swim').focus();
    };
  }
  function validate() {
    showTiming();
    planner?.draw(profile, system, attached);
    const message = Outing.issue(profile);
    $('issue').textContent = message;
    // Check each field separately, then each adjacent pair in pressure order.
    // A unit switch must never strand a phone user away from the failing value.
    const pressures = ['start', 'turn', 'reserve'].filter((k) => profile[k]);
    for (const [key, { input, error }] of Object.entries(inputs)) {
      const index = pressures.indexOf(key);
      const prior = pressures[index - 1];
      const invalid = profile[key] && Outing.issue({ [key]: profile[key] });
      const conflict =
        prior &&
        !invalid &&
        !Outing.issue({ [prior]: profile[prior] }) &&
        Outing.issue({ [prior]: profile[prior], [key]: profile[key] });
      error.textContent =
        invalid || (conflict ? 'Must be below ' + Outing.fields[prior][0].toLowerCase() + '.' : '');
      error.hidden = !error.textContent;
      if (error.hidden) input.removeAttribute('aria-invalid');
      else input.setAttribute('aria-invalid', 'true');
      const ids = [key === 'oxygen' ? 'percent-help' : '', error.hidden ? '' : error.id].filter(Boolean);
      if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
      else input.removeAttribute('aria-describedby');
    }
    compare();
    if (step === 2) gasSummary();
    show('issue', !!message);
    return message;
  }
  function goalLink() {
    $('route-copy').textContent = Spring.route[$('goal').value];
  }
  $('goal').addEventListener('change', detach);
  $('goal').addEventListener('change', goalLink);
  $('goal').addEventListener('change', validate);
  function drawPlan() {
    goalLink();
    $('units').value = system;
    show('restore-height', JSON.stringify(profile.altitude) !== JSON.stringify(standard.profile.altitude));
    const mix = profile.oxygen?.[0];
    $('blend').value = ['21', '32', '36'].includes(mix) ? mix : 'custom';
    show('percent-help', $('blend').value === 'custom');
    inputs.oxygen.input.parentElement.hidden = $('blend').value !== 'custom';
    sources = { ...profile };
    const pressures = Outing.pressureLabels(profile, system);
    for (const [key, { caption, input, name }] of Object.entries(inputs)) {
      const unit = Outing.unit(key, system);
      caption.textContent =
        (key === 'altitude' ? ($('restore-height').hidden ? 'Site elevation' : 'Copied elevation') : name) +
        ' (' +
        unit +
        ')';
      input.value = pressures?.[key] ?? Outing.display(profile[key], unit);
    }
    validate();
  }
  click('restore-height', () => {
    origin('Edited plan');
    profile.altitude = [...standard.profile.altitude];
    changed();
    drawPlan();
  });
  $('blend').onchange = () => {
    const input = inputs.oxygen.input;
    const custom = $('blend').value === 'custom';
    show('percent-help', custom);
    input.parentElement.hidden = !custom;
    if (custom) input.focus();
    else {
      input.value = $('blend').value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };
  $('units').onchange = () => {
    if (validate()) {
      $('units').value = system;
      const invalid = $('plan').querySelector('input[aria-invalid=true]');
      invalid?.focus();
      invalid?.parentElement.scrollIntoView({ block: 'center' });
      return;
    }
    editorUnitsChosen = true;
    system = $('units').value;
    drawPlan();
  };
  click('reset', () => {
    if (
      !confirm(
        'Clear the proposed limits, cylinders and rates?',
      )
    )
      return;
    clearEditorError();
    changed();
    planner?.reset();
    attached = undefined;
    show('draft-swim', false);
    origin('Current plan');
    profile = { altitude: [...standard.profile.altitude] };
    drawPlan();
    required();
  });
  const activeHeading = ({ source, edition }) => source + ' · ' + DiveGuide.when(edition);
  // JB-196–202. Exactly one editable plan. A section view never owns a link.
  const steps = ['Meet the group', 'Route', 'Proposed dive', 'MySSI QR codes'];
  const parts = [['composer','clearInvite'], ['route-step'],
    ['limits-step','gas-panel','prep-panel'], ['logbook-card']];
  let step = 0, section = null, reviewed = null;
  function required() {
    for (const id of ['host','message']) $(id).required = $('personalize').checked;
    for (const id of ['first-name','last-name','member','mail']) $(id).required = $('add-leader').checked;
    for (const key of ['depth','duration','oxygen','start','turn','reserve']) $(key).required = true;
    for (const field of all('#plan input,#plan select')) {
      const blank = field.required && !field.value.trim();
      field.closest('label')?.classList.toggle('missing', blank);
    }
  }
  function restoreGuest() {
    section = null;
    $('proof').after($('dossier'));
    show('emergency', true);
  }
  function renderStep(preview = null) {
    restoreGuest();
    show('dossier', !!preview);
    show('step-guest', !!preview);
    clearEditorError();
    $('step-title').textContent = steps[step];
    const index = step + 1;
    $('step-count').textContent = 'Step ' + index + ' of 4';
    $('step-edit').setAttribute('aria-pressed', !preview);
    $('step-view').setAttribute('aria-pressed', !!preview);
    $('step-back').disabled = !step;
    $('step-next').textContent = step === 3 ? 'Review' : 'Next';
    parts.forEach((ids, pos) => ids.forEach(id => show(id, !preview && pos === step)));
    required();
    if (preview) {
      section = { edition: preview, source: 'Guest view' };
      guide.display(preview, 'Received', true);
      for (const node of all('#itinerary > *')) node.hidden = node.dataset.step !== String(step);
      show('emergency', false);
      $('step-guest').append($('dossier'));
    } else if (step === 2) validate();
    top();
  }
  function move(to) {
    buddyScan?.cancel();
    step = to;
    if (document.body.dataset.mode !== 'plan') mode('plan');
    else renderStep();
    $('step-title').focus({preventScroll:true});
  }
  function fail(pos, field, message) {
    move(pos);
    $('editor-error').textContent = message;
    show('editor-error', true);
    const target = typeof field === 'string' ? $(field) : field;
    const focus = target?.getClientRects().length ? target : $('editor-error');
    const label = focus.closest('label');
    if (label?.closest('#divers')) {
      label.after(editorError);
      focus.setAttribute('aria-invalid', 'true');
      focus.setAttribute('aria-describedby', editorError.id);
    } else if (label && label.closest('#plan')) label.after(editorError);
    else $('compose-state').after($('editor-error'));
    focus.focus({preventScroll:true});
    focus.scrollIntoView({block:'center'});
    return null;
  }
  function limits(candidate = profile, swim = attached) {
    if (typeof PlanLimits === 'undefined' || !planner?.team)
      return {key: 'depth', message: 'Dive checks unavailable. Reload to check this dive.'};
    const team = planner.team(candidate.start);
    const bad = team.findIndex(row => row.field);
    if (bad >= 0) {
      const {field, message} = team[bad];
      const result = PlanLimits.proposal(candidate, swim, Spring);
      if (result.message) return result;
      return {key: all('#divers fieldset')[bad].querySelector('[data-gear="' + field + '"]'),
        message};
    }
    const result = PlanLimits.check(candidate, swim, team, Spring);
    return { ...result, team };
  }
  function gasSummary() {
    const result = limits();
    const box = $('gas-check');
    box.classList.toggle('notice', !!result.message);
    $('divers-caption').textContent = attached ? 'Gas check follows the timed swim.' :
      'Gas check uses the full time at maximum depth, turning halfway. Check travel and stop times separately.';
    $('divers-caption').textContent += ' ' + Spring.assumptions;
    if (result.message) {
      box.textContent = result.message;
      return;
    }
    const unit = system === 'SI' ? 'bar' : 'psi';
    // Keep the conservative tenth unless it would contradict a passing check.
    function pressure(bar, key) {
      const value = bar / (unit === 'psi' ? DiveProfile.psiBar : 1);
      const limit = inputs[key].input.value;
      for (let places = 1; places <= 8; places++) {
        const scale = 10 ** places;
        const lower = Math.floor(value * scale) / scale;
        if (lower >= +limit) return lower + ' ' + unit;
      }
      // Conversion can place the displayed boundary just above the raw value.
      return '≥ ' + profile[key].join(' ');
    }
    box.replaceChildren();
    el('strong', 'Estimated pressures at the planned times', box);
    for (const [i, end] of result.ends.entries()) {
      const label = result.team[i].serial;
      el('div', label + ' · Turn ' + pressure(result.turns[i], 'turn') +
        ' · Surface ' + pressure(end, 'reserve'), box);
    }
    el('p', 'The gap between turn and reserve covers the estimated return at each entered rate. Review extra gas for delays, exertion and sharing with your guide.', box, 'fine');
  }
  function snapshot(last) {
    required();
    for (let pos = 0; pos <= last; pos++) {
      if (pos === 3 && $('add-leader').checked && buddyScan?.blocked)
        return fail(3, 'buddy-photo', 'Check the buddy photo or enter the details by hand.');
      for (const part of parts[pos]) {
        for (const field of $(part).querySelectorAll('[required]')) {
          // TeamPrep supplies the row identity and focuses the first bad field.
          if (field.closest('#divers')) continue;
          if (!field.value.trim() || !field.validity.valid) {
            const label = field.closest('label').firstChild.textContent.trim() || field.id;
            return fail(pos, field, 'Check the required field · ' + label);
          }
        }
      }
      if (pos === 1 && !$('goal').value) return fail(1, 'goal', 'Choose a route.');
      if (pos === 2) {
        const result = limits();
        if (result.message) return fail(2, result.key, result.message);
      }
    }
    const opt = $('personalize').checked;
    if (opt && priorWelcome && $('message').value.trim() === priorWelcome && contextKey() !== welcomeContext)
      return fail(0, 'message', 'The meeting changed. Update or remove the old welcome.');
    const dive = last >= 2;
    const buddy = last === 3 && $('add-leader').checked;
    const outgoing = {
      date: $('date').value, time: $('time').value, meet: $('meet').value.trim(),
      host: opt ? $('host').value.trim() : '', message: opt ? $('message').value.trim() : '',
      goal: $('goal').value || standard.goal, system,
      profile: dive ? profile : {}, swim: dive ? attached : undefined,
    };
    try {
      Outing.edition(outgoing);
    } catch (err) {
      return fail(/clock|time|date/i.test(err.message) ? 0 : last, 'time', err.message);
    }
    if (buddy) outgoing.leader = {
      first: $('first-name').value.trim(), last: $('last-name').value.trim(),
      id: $('member').value.trim(), email: $('mail').value.trim(),
      pro: $('professional').value.trim() || undefined,
    };
    try {
      if (!dive) return Outing.edition(outgoing);
      return Outing.decode(Outing.encode(Outing.edition(outgoing)));
    } catch (err) {
      return fail(last, buddy ? 'first-name' : 'editor-error', err.message);
    }
  }
  function complete() {
    const result = snapshot(step);
    if (!result) return null;
    return step === 3 ? result : fail(step, 'step-next', 'Complete this step and continue through MySSI QR codes.');
  }
  function previewGuest() {
    if (!preferences.pro) return;
    const proof = complete();
    if (!proof) return;
    if (proof.message) {
      priorWelcome = '';
      welcomeContext = contextKey();
    }
    session.activate(proof, 'Your preview');
    reviewed = session.active;
    activeBanner();
    mode('dossier', true);
    $('edit-proof').focus({preventScroll:true});
  }
  function canShare() {
    if (!preferences.pro || $('proof').hidden || !reviewed || session.active !== reviewed) return false;
    const proof = complete();
    if (proof && Outing.encode(proof) === Outing.encode(reviewed.edition)) return true;
    if (proof) fail(0, 'date', 'The plan changed. Review it again.');
    return false;
  }
  click('step-edit', () => move(step));
  click('step-view', () => {
    const preview = snapshot(step);
    if (preview) renderStep(preview);
  });
  click('step-back', () => move(Math.max(0, step - 1)));
  click('step-next', () => {
    if (step === 3) return previewGuest();
    if (snapshot(step)) move(step + 1);
  });
  click('share', previewGuest);
  const presenter = typeof createPresenter === 'function' ? createPresenter($, el) : null;
  function briefingPlan() {
    if (!presenter) return fail(step, 'editor-error', 'Briefing cards could not load.');
    if (!dirty && session.active?.source === 'Received') return session.active.edition;
    if (!dirty && !session.active && !$('date').value && !$('time').value && !$('meet').value)
      return standard;
    const plan = complete();
    return plan;
  }
  for (const id of ['pre-dive', 'post-dive']) click(id, () => {
    const plan = briefingPlan();
    if (plan) presenter.open(plan, id === 'post-dive');
  });

  function editPlan() {
    if ($('modal').open) $('modal').close();
    move(step);
  }
  click('edit-proof', editPlan);
  const online = /^https?:$/.test(location.protocol) && document.documentElement.dataset.portable!=='true';
  if (!online) $('send-proof').textContent = 'Summary';
  click('send-proof', () => {
    if (canShare()) viewEdition(true);
  });
  let earlierNotice = '';
  let priorWelcome = '';
  const contextKey = () => JSON.stringify([$('date').value, $('time').value, $('meet').value.trim()]);
  let welcomeContext = contextKey();
  $('message').oninput = () => {
    if ($('message').value.trim() !== priorWelcome) {
      priorWelcome = '';
      welcomeContext = contextKey();
    }
  };
  $('add-leader').checked = false;
  $('add-leader').onchange = () => show('leader-fields', $('add-leader').checked);
  function clearLeader() {
    buddyScan?.reset();
    $('add-leader').checked = false;
    show('leader-fields', false);
    for (const input of all('#leader-fields input')) input.value = '';
  }
  function resetConsent() {
    $('add-leader').checked = false;
    show('leader-fields', false);
    $('personalize').checked = false;
    show('personal', false);
  }
  $('time').oninput =
    $('meet').oninput =
    $('date').oninput =
      () => {
        if (welcomeContext !== contextKey() && !priorWelcome) priorWelcome = $('message').value.trim();
        resetConsent();
      };
  $('personalize').onchange = () => show('personal', $('personalize').checked);
  click('clearInvite', () => {
    if (!confirm('Clear the invitation form? Your plan will stay.')) return;
    priorWelcome = '';
    for (const k of ['date', 'time', 'host', 'message', 'meet']) $(k).value = '';
    welcomeContext = contextKey();
    clearLeader();
    resetConsent();
    changed();
    editPlan();
  });
  function resetManual() {
    show('manual', false);
    $('url').value = '';
  }
  function copyNotice(message = earlierNotice) {
    const pending = session.pending;
    $('copyLink').disabled = !!pending;
    // Selection and confirmation belong to the current dialog alone.
    for (const id of ['copy-state', 'compose-state']) {
      const text = pending ? 'Copy in progress. Wait before pasting, copying again or handing over this device.'
        : id === 'compose-state' ? earlierNotice : message;
      $(id).textContent = id === 'copy-state' && !$('copyLink').onclick ? '' : text;
      show(id, !!$(id).textContent);
    }
  }
  // JB-056. Without cross-tab exclusion, offer selection in this preview.
  // Never start an automatic write that could finish after another tab’s copy.
  async function writeLink(link, current) {
    if (!navigator.clipboard?.writeText) throw Error('Clipboard unavailable');
    const write = () => navigator.clipboard.writeText(link);
    if (!navigator.locks?.request) throw Error('Clipboard coordination unavailable');
    return navigator.locks.request('juniper-copy', { ifAvailable: true }, (lock) => {
      if (!lock) return 'busy';
      if (!current()) throw Error('Preview closed');
      return write();
    });
  }
  // Render locally with a four-module quiet zone. Never send QR fields to a service.
  function codeCard(parent, label, value, miniature = false) {
    if (!miniature) el('h3', label, parent);
    try {
      const code = qrcode(0, 'M');
      qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
      code.addData(value, 'Byte');
      code.make();
      const size = code.getModuleCount();
      const canvas = document.createElement('canvas');
      canvas.className = 'scan';
      canvas.width = canvas.height = (size + 8) * 6;
      canvas.setAttribute('aria-label', label);
      const c = canvas.getContext('2d');
      c.fillStyle = '#fff';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.fillStyle = '#000';
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) if (code.isDark(y, x)) c.fillRect(6 * (x + 4), 6 * (y + 4), 6, 6);
      parent.append(canvas);
      if (miniature) parent.hidden = false;
      return canvas;
    } catch {
      if (!miniature) el('p', 'QR image unavailable. Reopen the guide to try again.', parent);
    }
  }
  const buddyScan = globalThis.BuddyPhoto?.mount($, person =>
    codeCard(document.createElement('div'), '', Outing.buddyPayload(person)), changed);
  if (!buddyScan) show('scan-label', false);
  // JB-190. The welcome never reads the guest's outing or buddy details.
  function siteCode(parent, miniature = false) {
    codeCard(parent, 'Santa Rosa Blue Hole · Site ID ' + Spring.siteCode, 'site;' + Spring.siteCode, miniature);
    if (!miniature) {
      el('p', 'Check for Santa Rosa Blue Hole in MySSI before you save. If your app does not recognize the code, search by name.', parent, 'fine');
      const site = el('a', 'Check the site listing ↗', parent);
      site.href = Spring.siteListing;
      site.target = '_blank';
      site.rel = 'noopener noreferrer';
    }
  }
  for (const id of ['site-qr', 'header-qr']) {
    siteCode($(id), true);
    click(id, () => siteCode(modal('Dive site QR code')));
  }
  click('emergency-info', () => {
    const host = modal('Emergency Information');
    el('strong', 'Blue Hole · ' + Spring.address, host);
    el('p', 'In an emergency, call 911 first. After local emergency care is on the way, call DAN for diving assistance.', host);
    const contacts = el('div', '', host, 'emergency-calls');
    for (const [label, number] of [
      ['Call 911', '911'],
      ['DAN · +1 919-684-9111', '+19196849111'],
      ['Blue Hole Center · 575-472-3763', '+15754723763'],
    ]) el('a', label, contacts, number === '911' ? 'primary' : 'outline').href = 'tel:' + number;
    const info = el('a', 'DAN Emergency Hotline ↗', host);
    info.href = Spring.hotline;
    info.target = '_blank';
    info.rel = 'noopener noreferrer';
  });
  function showLeader(dest, e) {
    if (!e?.leader) return;
    const { first, last, email, id, pro } = e.leader;
    const details = el('details', '', dest);
    el('summary', 'MySSI logbook · ' + Outing.buddyName(e) + ' · Show ID, email and QR', details);
    el('p', 'Diver ID · ' + id + (pro ? ' · SSI Pro ' + pro : '') + '\n' + email, details, 'paper');
    codeCard(details, first + ' ' + last + ' · Diver ID ' + id, Outing.buddyPayload(e.leader));
  }
  function showCodes() {
    const dest = modal('MySSI QR codes');

    const owner = section || session.active;
    if (owner) el('div', activeHeading(owner), dest, 'paper');
    if (owner?.edition.status === 'Canceled') {
      el('p', 'This outing was canceled. No codes to show.', dest);
      return;
    }
    const edition = owner?.edition ?? standard;
    if (!owner) el('small', 'Example dive', dest);
    const tabs = el('div', '', dest, 'code-tabs');
    const panel = el('div', '', dest);
    const site = el('button', 'Dive site', tabs);
    const buddy = el('button', 'Dive buddy', tabs);
    buddy.hidden = !edition.leader;
    function select(person) {
      panel.replaceChildren();
      site.setAttribute('aria-pressed', !person);
      buddy.setAttribute('aria-pressed', person);
      if (!person) return siteCode(panel);
      const pro = edition.leader.pro;
      const label = Outing.buddyName(edition) + ' · Diver ID ' + edition.leader.id;
      const payload = Outing.buddyPayload({ ...edition.leader, pro });
      codeCard(panel, pro ? label + ' · SSI Pro ' + pro : label, payload);
    }
    site.onclick = () => select(false);
    buddy.onclick = () => select(true);
    select(false);
  }
  // JB-042. Label the snapshot independently of the editable plan.
  function editionTitle({ edition, source }) {
    if (edition.status === 'Canceled') return 'Outing canceled';
    if (source === 'Your preview') return 'Your preview';
    return edition.goal === Outing.goals[0] ? 'Outing details' : 'Your dive';
  }
  function viewEdition(pro = false) {
    const owner = session.active;
    const e = owner.edition;
    modal(pro ? online ? 'Share guest plan' : 'Guest summary' : editionTitle(owner));
    show('edition-view', true);
    $('edition-text').textContent = Outing.describe(e);
    if (e.leader) {
      if (pro) el('strong', (online ? 'The link' : 'This preview') + ' includes the buddy’s name, diver ID, email and any SSI Pro ID.', $('qr-preview'));
      showLeader($('qr-preview'), e);
    }
    const advice = pro
      ? online
        ? 'Anyone with the link can read and forward it. It may stay in browser history.'
        : 'You can review the invitation here. Only the web version of this planner can create a link for guests.'
      : e.status === 'Canceled'
        ? ''
        : 'For changes, check your guide’s latest message.';
    $('copyAdvice').textContent = advice;
    show('copyAdvice', !!advice);
    show('editInvite', pro);
    show('copyLink', pro && online);
    copyNotice();
    if (!pro || !online) return;
    // Current invitations always open at the site root.
    const link = location.origin + location.pathname.replace(/index\.html$/, '') +
      '?edition=' + document.documentElement.dataset.edition + Outing.encode(e);
    $('copyLink').onclick = async function copyFromPreview() {
      if (session.pending || session.active !== owner || !canShare()) return;
      resetManual();
      $('modal-status').textContent = '';
      earlierNotice = '';
      if ($('status').firstElementChild.textContent.startsWith('Earlier ')) show('status', false);
      const current = () =>
        session.active === owner &&
        $('modal').open &&
        !$('edition-view').hidden &&
        $('copyLink').onclick === copyFromPreview;
      const originVisit = visit;
      const operation = session.copy(owner, () => writeLink(link, current));
      copyNotice();
      const result = await operation;
      if (visit !== originVisit) return;
      if (result === 'blocked') return;
      // The same outing may now be open in the guest view.
      if (!current()) {
        earlierNotice =
          result === 'copied'
            ? 'Earlier link copied. Check before pasting.'
            : 'Earlier copy failed. Copy the link you want to send.';
        copyNotice();
        // Feedback stays with this organizer in the editor or a new sharing dialog.
        return;
      }
      if (result === 'busy') {
        copyNotice('Another copy is in progress. Try again in a moment.');
        return;
      }
      if (result === 'copied') {
        copyNotice('Link copied. Check the outing after pasting.');
      } else {
        copyNotice('Copy the selected link, then check the outing after pasting.');
        show('manual', true);
        $('url').value = link;
        $('url').focus();
        $('url').select();
      }
    };
    copyNotice();
  }
  click('editInvite', editPlan);
  click('received', () => viewEdition());
  click('copyGroup', () => useProposal(session.active?.edition));
  function useProposal(group) {
    if (!group || group.status === 'Canceled' || Outing.issue(group.profile)) return;
    if (
      !confirm(
        'Replace the route, limits and timing? Check your cylinders and rates again before continuing.',
      )
    )
      return;
    if (!Outing.goals.slice(1, 4).includes(group.goal)) return fail(1, 'goal', 'Choose a dive route.');
    if (group.profile.depth && +Outing.display(group.profile.depth, 'm') > 18.288)
      return fail(1, 'goal', 'This dive is deeper than 60 ft. Choose a shallower plan.');
    origin(group === standard ? 'Copied from the example dive' : 'Copied from ' + DiveGuide.when(group));
    system = group.system;
    profile = structuredClone(group.profile);
    attached = group.swim;
    show('draft-swim', false);
    $('goal').value = group.goal;
    drawPlan();
    changed();
  }
  click('standard-plan', () => useProposal(standard));
  const guide = DiveGuide.mount(Spring, $, el, () => 0, preferences.display, showCodes);

  function refreshUnits() {
    // A proposal with unfinished fields or explicit units owns its input scale.
    if (!editorUnitsChosen && $('proof').hidden && !section && !Outing.issue(profile)) {
      system = $('display-units').value;
      drawPlan();
    }
    guide.refreshUnits();
    $('gas-tip').textContent = CoveSettings.metric()
      ? 'Practice only. Each swim starts with a full tank. The alert comes at about 34.5 bar. If you’re still underwater at about 13.8 bar, you’ll return to the map.'
      : 'Practice only. Each swim starts with a full tank. At 500 psi you’ll get an alert. If you’re still underwater at 200 psi, you’ll return to the map.';
    experience.refresh();
  }
  function activeBanner() {
    const owner = session.active;
    guide.display(owner?.edition, owner?.source);
    $('meet-pin').hidden = owner?.edition.status === 'Canceled';
    const received = owner?.source === 'Received' && owner.edition.status !== 'Canceled';
    show('standard-plan', !received);
    show('received', !!owner);
    show('copyGroup', received && Object.keys(owner.edition.profile).length > 0);
    $('received').textContent = '';
    if (owner) {
      const canceled = owner.edition.status === 'Canceled';
      $('received').textContent =
        (canceled ? 'Canceled · ' : owner.source === 'Your preview' ? 'Preview · ' : '') +
        DiveGuide.when(owner.edition);
      $('received').classList.toggle('canceled', canceled);
    }
    const receivedOnly = !!owner;
    const arrival = $('arrival');
    arrival.replaceChildren();
    show('arrival', receivedOnly);
    show('hello', !receivedOnly);
    if (receivedOnly) {
      const next = owner.edition;
      el('small', DiveGuide.when(next), arrival);
      if (next.host) el('div', 'From ' + next.host, arrival);
      if (next.message) el('p', next.message, arrival);
      el('div', 'Meet · ' + next.meet, arrival);
      el('div', 'Dive goal · ' + next.goal, arrival);
      if (next.leader) el('div', 'MySSI buddy · ' + Outing.buddyName(next), arrival);
      const more = el('details', '', arrival);
      el('summary', 'View proposal', more);
      el('div', Outing.details(next), more, 'fine');
      el('div', owner.source === 'Received' ? 'Confirm the sender and check for changes before you leave.' : 'Your last guest preview. Review any later edits before sharing.', arrival, 'fine');
    }
    $('visit').textContent = receivedOnly ? 'Read the plan' : 'Read the example plan';
    $('edition-label').textContent = owner?.source === 'Your preview' ? 'Guest preview' : receivedOnly ? 'Invitation' : 'Example dive';
  }

  // A received link starts an isolated visit. Never turn the prior organizer's
  // draft into an editable template in the next guest's Pro workspace.
  function freshVisit() {
    ++visit;
    // Retire the old pending action with its visitor. The actual browser
    // remains responsible for that write and holds the shared lock until done.
    session = createOutingSession();
    experience.leave();
    stopReplay();
    buddyScan?.reset();
    presenter?.reset();
    session.clear();
    reviewed = null;
    earlierNotice = priorWelcome = '';
    for (const dialog of all('dialog[open]')) if (dialog !== welcome) dialog.close();
    for (const id of ['content','qr-preview','edition-text','copyAdvice','modal-status','cue-lines',
      'cue-source','cue-heading','cue-step','brief-source','scan-status','status-text','draft-swim','gas-check','divers-caption'])
      $(id).replaceChildren();
    $('copyLink').onclick = null;
    resetManual();
    copyNotice();
    show('status', false);
    show('proof', false);
    step = 0;
    if (preferences.pro) $('pro').click();
    for (const key of ['date','time','meet','host','message']) $(key).value = '';
    welcomeContext = contextKey();
    clearEditorError();
    clearLeader();
    resetConsent();
    attached = undefined;
    show('draft-swim', false);
    $('differences').open = false;
    system = standard.system;
    editorUnitsChosen = false;
    profile = structuredClone(standard.profile);
    $('goal').value = standard.goal;
    origin('Starting with the example dive');
    planner?.reset();
    drawPlan();
    required();
    dirty = false;
    $('settings').open = false;
    mode('dossier');
  }
  function presentHome() {
    experience.cancelWaiting();
    closeSettings();
    options(false);
    if (!welcome.open) welcome.showModal();
    $('welcome-title').focus({preventScroll:true});
    welcome.scrollTop = 0;
  }
  // History carries a per-document counter, never a plan or a name. A
  // sanitized Back/Forward entry may have exactly the same URL as this one.
  function markVisit() {
    const web=/^https?:$/.test(location.protocol);
    const path=web ? location.pathname.replace(/index\.html$/, '') +
      '?edition=' + document.documentElement.dataset.edition : location.pathname;
    try { history.replaceState({blueHoleVisit:visit}, '', path); } catch {}
  }
  function incoming(event) {
    // Several link changes can queue before the first task runs. A stale
    // task must not consume the current fragment or then clear its visit.
    if(event?.type==='hashchange' && event.newURL !== location.href) return;
    const raw = location.hash;
    const legacy = Array.from(new URLSearchParams(location.search).keys()).some(key =>
      /^(invite|first|last|email|id|sweep|alt|gas|depth|time|start|turn|res|pool|hdg|units|night|pro)$/i.test(key));
    if (!raw && !legacy && !event) return markVisit();
    markVisit();
    if (event && (dirty || session.pending)) {
      const warn = session.pending
        ? 'The browser may still copy your earlier link. Wait for the copy to finish before handing over this device. '
        : '';
      if (!confirm(warn + 'Opening another visit clears your unsaved plan and team in this tab. Continue? Cancel to stay here.')) return;
    }
    freshVisit();
    markVisit();
    show('link-error', false);
    $('link-error').textContent = '';
    if (raw || legacy) {
      try {
        if (legacy) throw Error();
        const next = Outing.decode(raw);
        session.activate(next, 'Received');
        preferences.display(next.system, false);
      } catch {
        session.clear();
        $('link-error').textContent = 'This link didn’t open as a Blue Hole invitation. You’re viewing the example dive. Check the site and ask your guide for the latest link.';
        show('link-error', true);
      }
    }
    activeBanner();
    presentHome();
  }
  const sceneUI = { $, el, all, click, show, icon, report, help, modal, top,
    ready: () => guide.refreshMap(),
    explore: () => { if (document.body.dataset.mode !== 'explore') mode('explore'); },
    readPlan: () => mode('dossier')
  };
  // The guide and visitor state should survive even a missing 3D controller.
  function guideOnly() {
    const idle = () => {};
    const story = () => {
      if (typeof readSpringStory==='function') readSpringStory(sceneUI);
    };
    return {
      leave:idle, refresh:idle, resetMeasure:idle, expand:idle, options:idle, drawer:idle,
      cancelWaiting:idle, story, overview:()=> mode('dossier'),
      start() {
        show('walk',typeof readSpringStory==='function');
        $('tour-label').textContent='Read the adventure';
        $('load-label').textContent='Open the plan';
        $('adventure-tab').disabled=typeof readSpringStory!=='function';
        click('adventure-tab',story);
        $('scene-status').textContent='3D is unavailable. Use the plan to read about the spring.';
        document.querySelector('header [data-tab=explore]').disabled=true;
        mode('dossier');
      },
    };
  }
  const experience = globalThis.SpringPlaces && typeof createSpringExperience==='function' ? createSpringExperience(sceneUI) : guideOnly();
  function expand(full) { experience.expand(full); }
  function options(active) { experience.options(active); }
  function drawer(open) { experience.drawer(open); }

  // All three entry points work without a network request to another site.
  // The plan and guide remain usable while the optional WebGL scene is loading.
  click('home', presentHome);
  click('visit', () => {
    welcome.close();
    mode('dossier');
    document.querySelector('header [data-tab=dossier]').focus();
  });
  click('walk', () => {
    welcome.close();
    experience.story();
  });
  $('destinations').onsubmit = event => {
    event.preventDefault();
    welcome.close();
    mode('explore');
    experience.overview();
  };
  $('enter').disabled = false;
  $('enter').className = 'outline wide';
  $('load-label').textContent = 'Explore on my own';
  $('loading').classList.add('complete');
  show('visit', true);
  show('walk', true);
  show('pending', false);
  drawPlan();
  document.body.classList.add('interactive','with-bubbles');
  const portrait = new Image();
  function greeting(available) {
    $('hello').querySelector('.plain-guide').hidden=available;
    $('hello').querySelector('.teller').hidden=!available;
  }
  portrait.onload = () => greeting(true);
  portrait.onerror = () => greeting(false);
  portrait.src = 'assets/bubbles.webp?v=Plan4a';
  if (welcome.open) welcome.close();
  presentHome();
  mode('explore');
  activeBanner();
  window.addEventListener('hashchange', incoming);
  window.addEventListener('popstate', event=>{
    if(!location.hash && Number.isInteger(event.state?.blueHoleVisit) && event.state.blueHoleVisit!==visit)
      incoming(event);
  });
  // A browser can resume an entire earlier document. Retire its personal
  // editor and pending display before caching, following any leave warning.
  window.addEventListener('pagehide', event=>{
    if(!event.persisted)return;
    freshVisit();
    activeBanner();
    $('link-error').hidden=true;
    presentHome();
  });
  incoming();
  experience.start();
})();
