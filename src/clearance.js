// JB-198–200, BH-015–017. Profile checks at transfer, sharing and arrival.
// Only a local check sees equipment. Never attach equipment or a pass flag to a URL.
const PlanLimits = ((outing, profile, gas, nitrogen, exposure, itinerary) => {
  'use strict';
  const station = 0.85, high = 85, cap = 18.288;
  const error = (key, message) => ({ key, message });
  function assess(p, swim, team, site, publicOnly) {
    try {
      const issue = outing.issue(p);
      if (issue) return error(Object.keys(p).find(k => outing.issue({ [k]: p[k] })) || 'turn', issue);
      for (const [key, [label]] of Object.entries(outing.fields))
        if (!p[key]) return error(key, 'Enter ' + label.toLowerCase() + '.');
      const value = (key, unit) => +outing.display(p[key], unit);
      const m = value('depth', 'm'), minutes = +p.duration[0], oxygen = +p.oxygen[0];
      if (m > cap) return error('depth', site?.capLabel || 'Stay at or above 60 ft (18.288 m).');
      if (minutes > 240) return error('duration', 'Use a duration of 240 minutes or less.');
      if (oxygen < 21 || oxygen > 40) return error('oxygen', 'Use 21–40% oxygen.');
      if (site ? Math.abs(value('altitude', 'm') - site.altitudeFeet * 0.3048) > 1e-8 : value('altitude', 'm') !== 4858 * 0.3048)
        return error('restore-height', site ? 'Use the ' + site.name + ' reference elevation.' : 'Use the Juniper Breaks site elevation.');
      let knots, turnAt, outside;
      if (swim) {
        const route = (site?.itinerary || itinerary).describe(swim);
        if (route.maxM > cap || route.maxM !== m || route.minutes !== minutes)
          return error('depth', 'Match the timed swim to the depth and duration.');
        knots = route.stages.map(s => [s.min, s.m]);
        // Compare each vertical leg with this site's exercise assumptions.
        // The standalone workshop remains open to experiments.
        if (site?.ascentMPerMinute) {
          for (let i = 1; i < knots.length; ++i) {
            const [time, depth] = knots[i], [from, prior] = knots[i - 1];
            const descending = depth > prior;
            const rate = descending ? site.descentMPerMinute : site.ascentMPerMinute;
            if (Math.abs(prior - depth) > (time - from) * rate + 1e-9)
              return error('duration', 'Allow more time for ' + route.stages[i - 1].name.toLowerCase() +
                '. The exercise models ' + (descending ? 'descents' : 'ascents') +
                ' up to ' + rate + ' m/min (about 33 ft/min).');
          }
        }
        turnAt = route.stages[site?.itinerary?.turnIndex ?? 3].min;
        const { current } = exposure.inspect(knots, { station, oxygen, high, gap: null,
          depthM: cap, ata: 1.4, buffer: 0 });
        outside = current.breach || current.outside;
      } else {
        // This simple exercise budgets one half for each direction. Reaching
        // the stated depth and returning must at least fit that time. This
        // lower bound leaves any stops and horizontal travel for review.
        if (site?.ascentMPerMinute &&
            m > Math.min(site.descentMPerMinute, site.ascentMPerMinute) * minutes / 2 + 1e-9)
          return error('duration', 'Allow time for descent and ascent on either side of the halfway turn. ' +
            'The exercise allows up to ' + site.ascentMPerMinute + ' m/min (about 33 ft/min) each way.');
        // Full elapsed time at maximum depth bounds inert gas uptake and demand.
        const initial = Array(16).fill(0.79 * (station - nitrogen.vapour));
        const end = nitrogen.segment(initial, m, m, minutes, station, oxygen);
        outside = nitrogen.projection(end, station, m, oxygen, high, 10).status === 'outside';
        turnAt = minutes / 2;
      }
      if (outside) return error('duration', 'Beyond the calculated no-decompression limit. Shorten the dive or go shallower.');
      if (!publicOnly && (!team?.length || team.length > 12))
        return error('add-diver', 'Enter the cylinder, starting pressure and rate for 1–12 divers.');
      const bar = key => +p[key][0] * (p[key][1] === 'psi' ? profile.psiBar : 1);
      const start = bar('start');
      if (!(start >= 1 && start <= 420)) return error('start', 'Use a starting pressure between 1 and 420 bar.');
      // A received profile contains no private cylinders or breathing rates.
      // Stop after the checks that depend only on its public quantities.
      if (publicOnly) return {};
      const divers = team.map(({ diver }) => ({ ...diver, startBar: start }));
      const path = swim && profile.compile({ knots, unit: 'm', stationBar: station, oxygen, divers });
      function remaining(t) {
        if (path) return path.at(t).divers.map(d => d.remainingBar);
        return divers.map(d => start - gas.volume(m, m, t, station, profile.breathing(d.rate)) / profile.capacity(d.tank));
      }
      const turns = remaining(turnAt), ends = remaining(minutes);
      // BH-017. At most seven timed legs plus pressure conversion and
      // subtraction. Limit roundoff to the integrated comparisons only.
      // At 420 bar this is less than 3e-12 bar.
      const rounding = site?.checkReturn ? 32 * Number.EPSILON * start : 0;
      const meets = (value, target) => value >= target || target - value <= rounding;
      for (const [i, row] of team.entries()) {
        const label = row.title + ' · ';
        if (!(row.diver.startBar >= start && row.diver.startBar <= 420))
          return error('start', label + 'The fill is below the planned start. Check both pressures.');
        if (!meets(ends[i], bar('reserve')))
          return error('reserve', label + 'The dive would use reserve gas. Shorten the dive or plan more gas.');
        if (!meets(turns[i], bar('turn')))
          return error('turn', label + 'Turn pressure comes before the planned return. Shorten the outbound swim.');
        // Also test reaching the agreed trigger at the planned turnaround.
        // This is nominal return demand at the same rate, without contingencies.
        if (site?.checkReturn && !meets(bar('turn') - bar('reserve'), turns[i] - ends[i]))
          return error('turn', label + 'The gap between turn and reserve won’t cover the estimated return. ' +
            'Review the turn pressure, route and gas supply.');
      }
      return { turns, ends, turnAt };
    } catch {
      return error('depth', 'The dive checks couldn’t run. Check the values and reload if needed.');
    }
  }
  return {
    check: (p, swim, team, site) => assess(p, swim, team, site, false),
    proposal: (p, swim, site) => assess(p, swim, null, site, true),
  };
})(...(typeof module !== 'undefined'
  ? ['outing','profile','gas','nitrogen','limits','itinerary'].map(name => require('./' + name + '.js'))
  : [typeof Outing !== 'undefined' && Outing, typeof DiveProfile !== 'undefined' && DiveProfile,
     typeof GasExample !== 'undefined' && GasExample, typeof Nitrogen !== 'undefined' && Nitrogen,
     typeof Exposure !== 'undefined' && Exposure, typeof Itinerary !== 'undefined' && Itinerary]));
if (typeof module !== 'undefined') module.exports = PlanLimits;
