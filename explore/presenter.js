// BH-017. Reuse the card controls and position recovery for a single reviewed visit.
function createPresenter($, el) {
  'use strict';
  const Outing = Spring.invitation, Itinerary = Spring.itinerary;
  const dialog = $('cards'), article = dialog.querySelector('article');
  const saved = new Map();
  const say = text => ['say', 'Say', text];
  const doNow = text => ['think', 'Check', text];
  const full = text => ['plan', 'Discuss', text];
  const critical = text => ['hype', 'Confirm before proceeding', text];
  function sequence(e, post) {
    const example = e === Spring.standard;
    const v = Outing.guestValues(e.profile, e.system, e.swim);
    for (const key of ['depth','start','turn','reserve'])
      if (v[key].startsWith('≈')) v[key] = e.profile[key].join(' ') + ' (' + v[key] + ')';
    const turn = (e.swim ? Itinerary.describe(e.swim).stages[Itinerary.turnIndex].min : +e.profile.duration[0] / 2) + ' min';
    const goal = e.goal;
    const gas = 'Start ' + v.start + ' · Turn ' + v.turn + ' · Reserve ' + v.reserve;
    const bounds = v.depth + ' · ' + v.duration + ' · O₂ ' + v.oxygen;
    const guiding = ['plan', 'Guide practice', 'Adapt the briefing to this group and today’s conditions.'];
    if (post) return [
      ['Everyone back',
        doNow('Count divers by name and buddy pair. Check that everyone is out, warm and feeling well. Resolve concerns before packing up.'),
        doNow('Review the timing and elevation of onward travel before anyone leaves.'),
        say('How did you feel on the dive? Did anything make you uncomfortable?'),
        guiding,
        critical('Check for missing people or unresolved concerns and activate the site plan as needed.'),
        full('Stay professional, address every concern and keep the group involved through the finish.')],
      ['Talk through the dive',
        say('We planned for ' + goal + '. What did you notice? What worked well with your buddy?'),
        doNow('Compare actual computer readings and remaining gas with the plan. Ask what you would change together.'),
        full('Give specific, encouraging feedback. Offer two concrete reasons to keep diving over the outing, such as another wall dive to work on trim and a wildlife dive to practice slow approaches.')],
      ['Verify every log',
        say('Let’s log Santa Rosa Blue Hole together. Use your own depth and time.'),
        doNow('MySSI · Site ' + Spring.siteCode + '. Check each diver’s entry and answer questions.'),
        full('Use the appropriate signature, stamp or QR code to verify the log.')]
    ];
    const cards = [
      ['Welcome the group',
        say('Welcome to Blue Hole. Stay with your buddy and tell me if anything feels off. Anyone can call the dive.'),
        doNow((example ? 'This is a practice briefing. ' : 'Review the latest message with the group. ') +
          'Introduce yourself. Confirm the roster, training, experience, concerns, local permits and current access.'),
        full('Ask each diver what they would like to see. Check that everyone knows who is leading.')],
      ['Read the spring',
        say('Look for the two sets of floats. A training frame hangs under each set. We’ll check their positions together.'),
        doNow('Locate the entry, exits and in-use areas. Verify visibility, temperature and overhead activity.'),
        critical('Agree whether this site and today’s conditions suit everyone. The 3D model cannot locate hazards.')],
      ['Entry, route and exit',
        say(Spring.route[goal]),
        say(Spring.safety),
        critical(Spring.access),
        full(Spring.afterDark),
        doNow('Show the actual entry, exits and regroup point. Check footing and discuss the effect of altitude.')],
      ['Depth and time',
        say('Our maximum depth is ' + v.depth + '. Total time is ' + v.duration + (e.swim ? ' from descent to surfacing, including the scheduled stop.' : ' in all. We still need to check how much time to allow for travel and any stops.')),
        doNow('Elevation ' + v.altitude + ' · O₂ ' + v.oxygen + '. Verify gas, computers, altitude settings and prior dives. Agree on the ascent and stop.'),
        doNow('The example assumes a first dive at 0.85 bar absolute with a constant 85% gradient factor. Check actual conditions and individual limits.'),
        doNow(Spring.travel),
        full('Set limits everyone can meet. Check qualifications, comfort and the most restrictive computer.')],
      ['Gas and signals',
        say(gas + '. Turn at ' + turn + ' or turn pressure, whichever comes first. Show me your pressure signal. Tell me when you reach turn pressure or need to go back sooner.'),
        doNow('Check fills. Demonstrate pressure reports, turn, low gas and out of gas. Have everyone respond.'),
        critical('Check that turn pressure covers the return and reserve for each diver. Review gas for delays and sharing.'),
        full('Explain start, turn and reserve and review the gas signals together.')],
      ['Buddies and control',
        say('Keep your buddy close. Watch my pace and pass signals back. Show me how you’ll signal OK, stop, trouble, up, down and end the dive.'),
        doNow('Approve each pair by experience, gas use and preferences. Assign order, positions, spacing, flag and regroup points.'),
        full('Explain how you will control the group, confirm every buddy team and verify responses to every signal you’ll use.')],
      ['Separation and recall',
        say('Let’s go over what to do if you lose your buddy and how we’ll call everyone back.'),
        doNow('Explain the agreed search, time limit, reunion and notification procedure. Demonstrate today’s recall signal, response and meeting point.'),
        full('Ask each pair to repeat both procedures and show how they’ll respond.')],
      ['Emergency response',
        say('Let’s walk through our emergency plan together. I’ll show you the emergency equipment and where to meet responders.'),
        doNow('Check the site plan, oxygen, first aid and communications. Name the lead, caller, equipment runner and person meeting EMS.'),
        critical('Confirm the exact location and emergency access before entry. The facility address is ' + Spring.address + '.'),
        full('Explain how to raise the alarm and call 911. Have everyone repeat their role. Answer questions and check the roster.')]
    ];
    if (e.swim) cards.splice(4, 0, ['Timed swim', ...Outing.timeline(e.swim, e.system).map(say)]);
    cards.push(['In the water',
      ['plan', goal, bounds + ' · Turn by ' + turn + ' or ' + v.turn + ' · Reserve ' + v.reserve],
      critical('Control the group. Locate every diver and check buddy contact. Check all gauges often. Spot and solve problems.'),
      doNow('Lead by example. Use two control aids. Calm stress early. Show everyone a highlight.'),
      guiding]);
    return cards;
  }
  function overflow() {
    const more = article.scrollHeight - article.clientHeight - article.scrollTop >= 3;
    $('cue-more').hidden = !more;
    $('cue-next').hidden = more;
  }
  article.onscroll = overflow;
  new ResizeObserver(overflow).observe(article);
  $('cue-more').onclick = () => {
    article.scrollTop += article.clientHeight * 0.8;
    overflow();
    article.focus({preventScroll:true});
  };
  function open(edition, post) {
    const cards = sequence(edition, post);
    const key = post ? 'Post-Dive' : 'Pre-Dive';
    let index = saved.get(key)?.index ?? 0;
    $('cue-source').textContent = edition === Spring.standard ? 'Example dive · ' + edition.goal :
      'Proposed · ' + DiveGuide.when(edition) + ' · ' + edition.meet;
    // JB-111. A fixed offset is precise until a font or viewport reflows.
    // Keep the first fully visible word as an anchor across those changes.
    function remember() {
      const mark = {index, offset:article.scrollTop, width:article.clientWidth, height:article.scrollHeight};
      const top = article.getBoundingClientRect().top;
      const text = document.createTreeWalker($('cue-lines'), NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      let count = 0;
      for (let node = text.nextNode(); node; node = text.nextNode(), count++) {
        for (const word of node.data.matchAll(/\S+/g)) {
          range.setStart(node, word.index);
          range.setEnd(node, word.index + 1);
          if (range.getBoundingClientRect().top >= top) {
            saved.set(key, {...mark, count, start: word.index});
            return;
          }
        }
      }
      saved.set(key, mark);
    }
    function paint(mark) {
      const [title, ...lines] = cards[index];
      $('cue-step').textContent = key + ' · ' + (index + 1) + ' of ' + cards.length;
      $('cue-heading').textContent = title;
      $('cue-lines').replaceChildren();
      for (const [tone, label, text] of lines) {
        const line = el('p', '', $('cue-lines'), 'script-' + tone);
        el('strong', label, line);
        line.append(text);
      }
      $('cue-back').disabled = index === 0;
      $('cue-next').textContent = index === cards.length - 1 ? 'Finish' : 'Next';
      (mark?.offset ? article : $('cue-heading')).focus({preventScroll:true});
      article.scrollTop = mark?.offset || 0;
      if (mark?.offset && mark.start !== undefined &&
          (mark.width !== article.clientWidth || mark.height !== article.scrollHeight)) {
        const text = document.createTreeWalker($('cue-lines'), NodeFilter.SHOW_TEXT);
        for (let i = 0; i <= mark.count; i++) text.nextNode();
        const range = document.createRange();
        range.setStart(text.currentNode, mark.start);
        range.setEnd(text.currentNode, mark.start + 1);
        article.scrollTop += range.getBoundingClientRect().top - article.getBoundingClientRect().top - 6;
      }
      overflow();
    }
    dialog.oncancel = remember;
    $('end-cards').onclick = () => {
      remember();
      dialog.close();
    };
    $('cue-back').onclick = () => { if (index) { index--; paint(); } };
    $('cue-next').onclick = () => {
      if (index === cards.length - 1) {
        saved.delete(key);
        dialog.close();
      } else { index++; paint(); }
    };
    dialog.showModal();
    paint(saved.get(key));
  }
  $('size-cards').onclick = () => {
    $('size-cards').setAttribute('aria-pressed', dialog.classList.toggle('large'));
    overflow();
  };
  return {open, reset: () => saved.clear()};
}
