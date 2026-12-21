// BH-015–017. Read-only views of one edition. Never consult form fields or local storage.
const DiveGuide = (() => {
  function when(e) {
    const date = new Date(e.date + 'T12:00:00Z').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
    if (!e.time) return date;
    const [hour, minute] = e.time.split(':');
    return date + ' · ' + (+hour % 12 || 12) + ':' + minute + (+hour >= 12 ? ' PM' : ' AM') + ' MT';
  }

  function mount(site, $, el, level, setUnits, showCodes) {
    const root = $('itinerary'), Outing = site.invitation, Itinerary = site.itinerary;
    $('meet-pin').href = site.directions;
    let repaint, updateValues;
    function refreshUnits() {
      updateValues?.();
      refreshMap();
    }
    function refreshMap() {
      repaint?.();
    }
    function link(parent, title, url, inline = false) {
      Object.assign(el('a', inline ? title : title + ' ↗', parent), {
        href: url,
        target: '_blank',
        rel: 'noopener noreferrer',
      });
    }
    // JB-060. Keep every section readable in order. Hashes belong to the outing.
    function display(received, source, proof = false) {
      const e = received || site.standard;
      root.replaceChildren();
      repaint = updateValues = null;
      const cover = el('div', '', root, 'plan-cover');
      Object.assign(el('img', '', cover), {
        src: 'assets/spring.svg?edition=15-plan',
        alt: '',
      });
      cover.dataset.step = '0';
      const badge = el(
        'small',
        !received
          ? 'Example dive'
          : (source === 'Your preview' ? 'Preview · ' : '') + (e.time ? 'Meet · ' : '') + when(e),
        cover,
      );
      if (!received) badge.id = 'sample-label';
      el('h1', 'Our visit to Blue Hole', cover);
      function chapter(label, title, copy) {
        const block = el('article', '', root, 'stop-card');
        el('small', label, block);
        el('h2', title, block);
        if (copy) el('p', copy, block);
        return block;
      }
      function logButton(parent) {
        const button = el('button', 'MySSI QR codes', parent, 'primary wide');
        button.id = 'codes';
        button.onclick = showCodes;
      }
      const kit = chapter('Before you leave', 'Need gear or tanks?');
      const rental = el('p', 'Reserve rentals and tanks with ', kit);
      link(rental, site.shop, site.shopUrl, true);
      rental.append(' before the drive to Santa Rosa.');
      const list = el('ul', '', kit, 'packing');
      for (const [label, items] of [
        ['Scuba kit', 'Mask, snorkel, fins, boots, regulators, BCD, weights, a full tank and your dive computer.'],
        ['Exposure protection', 'Check the water temperature with the center. Pack the suit you’re trained to use and warm clothes for the surface.'],
        ['Check-in', 'Bring photo ID and your current certification card. If you’re in a class, check permit arrangements with your instructor.'],
      ]) {
        const item = el('li', '', list);
        el('strong', label, item);
        item.append(items);
      }
      link(kit, 'Directions to the Colorado Springs shop', site.shopDirections);
      el('p', site.travel, kit);
      link(kit, 'DAN on travel to higher elevations', site.travelGuide);
      const permits = chapter('In Santa Rosa', 'Permits & parking',
        'Blue Hole requires a dive permit. Sign in when you arrive. Keep your permit band visible. Check parking, hours and access with the center before you leave.');
      el('p', site.access, permits);
      link(permits, 'City dive permit', site.permits);
      link(permits, 'Visitor information', site.visitor);
      const meet = chapter('Meet the group', received ? e.meet : site.meeting);
      meet.dataset.step = '0';
      if (received) el('p', when(e), meet);
      else el('p', 'This is an example. Confirm the meeting place and time with your group.', meet);
      if (e.host || e.message) {
        const welcome = el('blockquote', '', meet);
        if (e.host) el('strong', e.host, welcome);
        if (e.message) el('p', e.message, welcome);
      }
      el('strong', 'Dive destination', meet);
      el('p', site.address, meet);
      link(meet, 'Directions to Blue Hole', site.directions);
      if (received) cover.after(meet);
      const route = chapter('At the water', e.goal, site.route[e.goal]);
      route.dataset.step = '1';
      el('p', site.conditions, route);
      el('p', site.afterDark, route, 'fine');
      {
        const values = chapter('At the briefing', 'Proposed dive',
          'Review the actual conditions, altitude settings and limits with your guide. These numbers are for discussion.');
        values.dataset.step = '2';
        el('p', site.assumptions + ' Review travel and stop times, gas for the return and extra gas for emergencies with your guide.', values, 'fine');
        if (e.profile.duration && e.profile.turn && !Outing.issue(e.profile) && !e.swim)
          el('p', 'The proposal assumes a halfway turn at ' + (+e.profile.duration[0] / 2) + ' min or earlier at turn pressure. It sets a total time budget. Travel and stops still need a schedule.', values);
        const tags = el('div', '', values, 'dive-types');
        tags.setAttribute('role', 'group');
        tags.setAttribute('aria-label', 'Dive types');
        el('strong', 'Type', tags);
        const types = [['altitude', 'Altitude'], ['visibility', 'Visibility'],
          ['freshwater', 'Freshwater'], ['spring', 'Spring']];
        for (const [term, text] of types) {
          const tag = el('button', text, tags);
          tag.dataset.term = term;
          tag.setAttribute('aria-haspopup', 'dialog');
        }
        let units = $('display-units').value;
        const conflict = Outing.issue(e.profile);
        if (conflict) el('p', conflict + ' Ask your guide for a corrected link.', values, 'notice');
        // JB-112. Let guests choose their units before reading any limits.
        const toggle = $('display-units').cloneNode(true);
        toggle.id = 'guest-units';
        values.append(toggle);
        const feedback = el('span', '', values, 'unit-status');
        feedback.setAttribute('role', 'status');
        const grid = el('dl', '', values);
        grid.hidden = !!conflict || !Object.keys(e.profile).length;
        const timing = e.swim ? el('div', '', values, 'swim-card') : null;
        function redraw() {
          const labels = Outing.guestValues(e.profile, units, e.swim);
          grid.replaceChildren();
          if (timing) {
            timing.replaceChildren();
            el('h3', 'Out and back', timing);
            el('p', 'The clock starts at descent. Turn when the clock reaches Swim back or you reach turn pressure, whichever comes first. Times are in minutes and seconds.', timing);
            const list = el('ol', '', timing);
            list.setAttribute('role', 'list');
            // Older cached readers provide only plain timeline lines.
            if (typeof Itinerary === 'undefined' || typeof Itinerary.schedule !== 'function') {
              for (const line of Outing.timeline(e.swim, units)) el('li', line, list, 'swim-time');
            } else
              for (const { elapsed, stage, depth } of Itinerary.schedule(e.swim, units, undefined, {
                maximum: labels.depth, format: Outing.guestNumber,
              })) {
                const row = el('li', '', list, 'swim-time');
                el('strong', elapsed + ' · ', row);
                el('span', stage, row);
                if (depth) el('div', depth, row);
              }
          }
          for (const [key, [label]] of Object.entries(Outing.fields)) {
            el('dt', label, grid);
            const item = el('dd', labels[key] ?? 'To discuss', grid);
            if (['depth','start','turn','reserve'].includes(key) && labels[key]?.startsWith('≈'))
              el('span', ' (' + e.profile[key].join(' ') + ')', item, 'source-limit');
          }
          toggle.value = units;
          toggle.setAttribute('aria-checked', units === 'SI');
        }
        toggle.hidden = grid.hidden;
        updateValues = () => {
          units = $('display-units').value;
          if (!grid.hidden) redraw();
          feedback.textContent = '';
        };
        if (proof && !grid.hidden) {
          units = e.system;
          redraw();
        } else updateValues();
        toggle.onclick = () => {
          if (conflict) return;
          setUnits(units === 'US' ? 'SI' : 'US');
          feedback.textContent =
            units === 'SI' ? 'Depths in metres. Pressures in bar.' : 'Depths in feet. Pressures in psi.';
        };
      }
      const landmarks = chapter('Around the spring', 'Get your bearings',
        'The last step meets a concrete landing that extends to both sides of the stairs. On our visit we stood about waist-deep there to finish gearing up and check each other.');
      el('p', 'At the gap in the east wall, divers used the concrete slab for giant strides and back rolls. Check with the site about entry options today. Below the stair landing, the rock projects into the spring in a V. Its top is reported near 12 ft (3.7 m). The map pin marks a lower point on that rock. Farther out, look for the training platforms. In fresh water, the shallower frame under the red floats hangs at about 20 ft (6.1 m). The deeper one under the white floats hangs at about 25 ft (7.6 m).', landmarks);
      const chart = el('div', '', landmarks, 'atlas');
      repaint = globalThis.SpringAtlas?.plan(chart, e.goal);
      const team = chapter('Buddy check', 'Before we get wet',
        'Dive with a qualified buddy. Review the entry, exit, equipment, signals and emergency plan together. Anyone can call the dive.');
      el('p', site.safety, team);
      link(team, 'DAN guide to altitude', site.altitude);
      const after = chapter('After the dive', 'Back at the steps',
        'Account for everyone, check in with your guide and get warm. In MySSI, check the site name before logging' +
          (received && e.leader ? ' with ' + Outing.buddyName(e) + '.' : '.'));
      after.dataset.step = '3';
      logButton(after);
    }
    return { display, refreshMap, refreshUnits };
  }
  return { when, mount };
})();
