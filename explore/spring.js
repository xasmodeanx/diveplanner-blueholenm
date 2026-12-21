// BH-012, BH-015–017. Static site choices. No guide identity or personal defaults.
// The public address is separate from the meeting a guide may enter.
const Spring = (() => {
  'use strict';
  const altitudeFeet = 4600; // Rounded 2016 ground reference. Never a live pressure reading.
  const address = '1085 Blue Hole Rd, Santa Rosa, NM 88435';
  const shop = 'Diventures Colorado Springs';
  const shopAddress = '4940 Rusina Road, Colorado Springs, CO 80907';
  const directions = destination =>
    'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(destination);
  const route = {
    'Training frames': 'We’ll look for the red and white floats and the square frames hanging beneath them. Our guide will check which areas are in use.',
    'Wall observation': 'From open water, look for the shadows under the rock ledges. Keep at least 10 ft (3.05 m) away from the walls, as the city permit requires.',
    'Buoyancy practice': 'We’ll pick a clear spot with our guide. Watch your buddy’s position against the wall as you hover together.',
  };
  const goals = Object.freeze(['To discuss', ...Object.keys(route)]);
  const standard = {
    goal: goals[1],
    system: 'US',
    profile: {
      altitude: [String(altitudeFeet), 'ft'], depth: ['30', 'ft'], duration: ['20', 'min'],
      oxygen: ['21', '%'], start: ['3000', 'psi'], turn: ['1500', 'psi'], reserve: ['500', 'psi'],
    },
  };
  const itinerary = makeItinerary({
    names: ['Descend', 'Swim out', 'Observe the frames', 'Swim back', 'Rise to the stop',
      'Stop', 'Final ascent', 'Surface'],
    sample: [15, 40, 30, 50, 20, 30, 15, 6096000, 9144000, 4572000],
    depthError: 'Keep the stop at least 1 m deep and shallower than the outward leg. The turnaround can be as deep as the outward leg or deeper, up to 40 m in the workshop.',
  });
  itinerary.hint = 'Enter the minutes for each leg and three depths. This practice profile is independent of the illustrated rock and platform heights.';
  itinerary.turnIndex = 3;
  itinerary.levels = ['Swim out', 'Turnaround', 'Stop'];
  const capLabel = 'This exercise accepts depths up to 60 ft (18.288 m). Check your own limits with your guide.';
  // Matched vertical-rate ceilings make the time exercise easy to compare.
  // The ascent value also drives the direct-ascent projection. Neither
  // number establishes a personal rate or local operating rule.
  const ascentMPerMinute = 10, descentMPerMinute = 10;
  const checkReturn = true;
  const travel = 'Will you cross a higher pass after the dive? Discuss the highest point and timing of the drive with your guide before diving.';
  const assumptions = 'This exercise assumes one dive, a starting equilibrium with air at 0.85 bar absolute, and a constant 85% gradient factor. It uses 10 m/min (about 33 ft/min) as the maximum in each direction. It doesn’t account for earlier dives or recent changes in altitude.';
  const pressureHint = 'The example uses 0.85 bar absolute. For your own estimate, use the local station pressure at the surface.';
  const id = 'santa-rosa-nm/blue-hole';
  const invitation = makeOuting({id, goals, itinerary, check(e) {
    // The editor can show a local draft early. Shared links must carry a complete proposal.
    const p = e.profile;
    if (!e.time || !e.meet.trim() || e.meet !== e.meet.trim() ||
        !goals.slice(1).includes(e.goal) || !Object.keys(standard.profile).every(k => p[k]) ||
        ![e.host,e.message].every(x => x === x.trim()) || Boolean(e.host) !== Boolean(e.message))
      throw Error('Check the meeting, welcome and proposed dive.');
    if (typeof PlanLimits==='undefined' || typeof PlanLimits?.proposal!=='function')
      throw Error('The exercise checks are unavailable.');
    const result = PlanLimits.proposal(p, e.swim, {name:'Blue Hole', altitudeFeet, itinerary, capLabel, ascentMPerMinute, descentMPerMinute, checkReturn});
    if (result.message) throw Error(result.message);
  }});
  // BH-017. Only a printed conversion of this exact pressure is an
  // alias. Preserve the source for the two inclusive comparisons. Do
  // not add any tolerance to user-entered pressures or cylinder ratings.
  function readDiver(row, planned, tools=TeamPrep) {
    const rated=tools.ratedTank(row.kind)?.ratedPsi;
    const limit=rated && [String(rated),'psi'];
    const raw=row.start.trim();
    for (const q of [limit,planned]) {
      if(q && q[1]!==row.unit && (row.unit==='psi'||row.unit==='bar') &&
         raw===invitation.display(q,row.unit)) {
        return tools.read({...row,start:q[0],unit:q[1]});
      }
    }
    const result=tools.read(row);
    if(limit && result.field==='start' && row.unit==='bar' &&
       +raw>+invitation.display(limit,'bar') && +raw<=420)
      result.message='Diver '+row.id+' · This example goes up to '+rated+' psi (≈ '+
        invitation.display(limit,'bar')+' bar).';
    return result;
  }
  // Keep the reusable timing interface independent of geography. The
  // replay only displays elapsed time and the selected depth profile.
  const exercise = {
    level:{reference:0}, stopAt:() => .93,
    position:progress => [progress,0,0]
  };
  return {
    name:'Blue Hole', id, exercise, readDiver, assumptions, ascentMPerMinute, descentMPerMinute, checkReturn, travel, route, standard, goals, invitation, itinerary, altitudeFeet, capLabel, pressureHint,
    address, meeting:'Blue Hole Center', directions:directions(address),
    shop, shopAddress, shopDirections:directions(shop + ', ' + shopAddress),
    shopUrl:'https://www.diventures.com/locations/colorado-springs/',
    siteCode:'81880', siteListing:'https://www.divessi.com/en/mydiveguide/divesite/santa-rosa-blue-hole-sr-rock-lake-new-mexico-perch-united-states-81880',
    permits:'https://visitsantarosanm.com/dive-permit-application/',
    visitor:'https://visitsantarosanm.com/things-do/water-sports-activities/',
    travelGuide:'https://dan.org/health-medicine/health-resource/dive-medical-reference-books/decompression-sickness/contributing-factors/',
    altitude:'https://dan.org/alert-diver/article/diving-at-altitude/',
    hotline:'https://dan.org/alert-diver/article/dan-emergency-hotline/',
    geology:'https://facultyshowcase.sfasu.edu/ws/portalfiles/portal/39869045/The%20Pecos%20River%20Hypogene%20Speleogenetic%20Province_%20a%20Basin-Scale%20Ka.pdf#page=5',
    karst:'https://geoinfo.nmt.edu/hazards/sinkholes/home.html',
    access:'Use only designated entries and exits. Wear your permit where it’s visible on your BCD. Keep at least 10 ft (3.05 m) from the walls. Keep gear and lines off the walls. Never run a line from one wall to another.',
    safety:'Stay in open water. The cave is closed to entry. Watch for swimmers overhead. Give classes and their lines room.',
    afterDark:'Planning to dive after dark? Check access hours with the center and discuss lights and signals with your guide.',
    conditions:'On a clear day you might see the bottom from the surface. Ask the center about visibility and check conditions together.',
  };
})();
