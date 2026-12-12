import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_PROPERTIES } from '../data/locusData';
import {
  computeBookingEstimate,
  computeBudgetMaxRent,
  computePartnerMetrics,
  computeProfileMatch,
  createDefaultFilters,
  filterAndSortProperties,
  generateRoomsForProperty,
  getPropertyDistanceMeters,
  validatePartnerCredentials,
  validateStep1Profile,
} from './housingLogic';

test('filterAndSortProperties filters by college, maxRent, distance, and amenities', () => {
  const basePrefs = createDefaultFilters(11000);
  const msritUnder11k = filterAndSortProperties(SEED_PROPERTIES, 'msrit', basePrefs);
  assert.ok(msritUnder11k.length > 0);
  for (const pg of msritUnder11k) {
    assert.equal(pg.collegeId, 'msrit');
    assert.equal(pg.auditStatus, 'verified');
    assert.ok(pg.startingRent <= 11000);
  }

  const closeWithAC = filterAndSortProperties(SEED_PROPERTIES, 'msrit', {
    ...createDefaultFilters(25000),
    maxDistanceMeters: 500,
    amenities: ['biometric', 'ac'],
  });
  assert.equal(closeWithAC.length, 1);
  assert.equal(closeWithAC[0].id, 'pg-ramaiah-residency');
});

test('filterAndSortProperties sorts by price ascending and rating descending', () => {
  const byPrice = filterAndSortProperties(SEED_PROPERTIES, 'msrit', {
    ...createDefaultFilters(25000),
    sortBy: 'price_asc',
  });
  for (let i = 1; i < byPrice.length; i++) {
    assert.ok(byPrice[i].startingRent >= byPrice[i - 1].startingRent);
  }

  const byRating = filterAndSortProperties(SEED_PROPERTIES, 'msrit', {
    ...createDefaultFilters(25000),
    sortBy: 'rating',
  });
  for (let i = 1; i < byRating.length; i++) {
    assert.ok(byRating[i].rating <= byRating[i - 1].rating);
  }
});

test('computeBookingEstimate returns zero brokerage and correct move-in total', () => {
  const gokula = SEED_PROPERTIES.find((p) => p.id === 'pg-gokula-living');
  assert.ok(gokula);
  const estimate = computeBookingEstimate(gokula, '2-Sharing');
  assert.equal(estimate.monthlyRent, 10000);
  assert.equal(estimate.deposit, 15000);
  assert.equal(estimate.brokerageFee, 0);
  assert.equal(estimate.brokerageSaved, 10000);
  assert.equal(estimate.totalMoveInDue, 25000);
});

test('computeBudgetMaxRent maps Step 1 budget tiers accurately', () => {
  assert.equal(computeBudgetMaxRent('₹6,000 – ₹9,000/mo'), 9500);
  assert.equal(computeBudgetMaxRent('₹9,000 – ₹15,000/mo'), 15000);
  assert.equal(computeBudgetMaxRent('₹15,000 – ₹22,000/mo'), 22000);
});

test('validateStep1Profile catches missing name and empty lookingFor', () => {
  const errs = validateStep1Profile({
    fullName: ' ',
    email: '',
    phone: '',
    gender: 'Male',
    lookingFor: [],
    bothOrAny: false,
    expectedMoveIn: '',
    targetBudget: '₹9,000 – ₹15,000/mo',
  });
  assert.ok(errs.fullName);
  assert.ok(errs.lookingFor);
  assert.ok(errs.expectedMoveIn);

  const valid = validateStep1Profile({
    fullName: 'Aarav Nair',
    email: 'aarav@msrit.edu',
    phone: '9876543210',
    gender: 'Male',
    lookingFor: ['PG'],
    bothOrAny: false,
    expectedMoveIn: '2026-12-01',
    targetBudget: '₹9,000 – ₹15,000/mo',
  });
  assert.deepEqual(valid, {});
});

test('validatePartnerCredentials enforces valid email and 6+ char password', () => {
  const bad = validatePartnerCredentials('invalid-email', '123');
  assert.ok(bad.email);
  assert.ok(bad.password);

  const ok = validatePartnerCredentials('admin@msrit.locus.edu', 'Partner@2026');
  assert.deepEqual(ok, {});
});

test('computePartnerMetrics summarizes active PGs, pending audits, and average score', () => {
  const msritProps = SEED_PROPERTIES.filter((p) => p.collegeId === 'msrit');
  const metrics = computePartnerMetrics(msritProps);
  assert.equal(metrics.activePartnerPGs, 6);
  assert.equal(metrics.pendingAudits, 2);
  assert.ok(metrics.avgAuditScore >= 90);
});

test('computeProfileMatch calculates dynamic Student/Course and Worker match scores', () => {
  const gokula = SEED_PROPERTIES.find((p) => p.id === 'pg-gokula-living');
  assert.ok(gokula);

  const cseStudentMatch = computeProfileMatch(gokula, {
    fullName: 'Aarav',
    email: '',
    phone: '',
    role: 'Student',
    course: 'B.E. / B.Tech — Computer Science & Engineering',
    gender: 'Male',
    lookingFor: ['PG'],
    bothOrAny: false,
    expectedMoveIn: '2026-12-01',
    targetBudget: '₹9,000 – ₹15,000/mo',
  });
  assert.equal(cseStudentMatch.exactCount, 16);
  assert.equal(cseStudentMatch.statusCount, 46);
  assert.match(cseStudentMatch.badgeLabel, /16 CSE Students · \d+% Match/);

  const aimlStudentMatch = computeProfileMatch(gokula, {
    fullName: 'Aarav',
    email: '',
    phone: '',
    role: 'Student',
    course: 'B.E. / B.Tech — CSE (AIML)',
    gender: 'Male',
    lookingFor: ['PG'],
    bothOrAny: false,
    expectedMoveIn: '2026-12-01',
    targetBudget: '₹9,000 – ₹15,000/mo',
  });
  assert.equal(aimlStudentMatch.exactCount, 10);
  assert.match(aimlStudentMatch.badgeLabel, /10 CSE \(AIML\) Students · \d+% Match/);

  const workerMatch = computeProfileMatch(gokula, {
    fullName: 'Rohan',
    email: '',
    phone: '',
    role: 'Worker',
    course: '',
    gender: 'Male',
    lookingFor: ['PG'],
    bothOrAny: false,
    expectedMoveIn: '2026-12-01',
    targetBudget: '₹9,000 – ₹15,000/mo',
  });
  assert.equal(workerMatch.statusCount, 6);
  assert.match(workerMatch.badgeLabel, /6 Working Professionals · \d+% Match/);
});

test('filterAndSortProperties sorts by profile_match descending', () => {
  const prefs = { ...createDefaultFilters(30000), sortBy: 'profile_match' as const };
  const workerProfile = {
    fullName: 'Rohan',
    email: '',
    phone: '',
    role: 'Worker' as const,
    course: '',
    gender: 'Male' as const,
    lookingFor: ['PG' as const],
    bothOrAny: false,
    expectedMoveIn: '2026-12-01',
    targetBudget: '₹15,000 – ₹22,000/mo' as const,
  };
  const sorted = filterAndSortProperties(SEED_PROPERTIES, 'msrit', prefs, false, workerProfile);
  assert.ok(sorted.length >= 2);
  const firstScore = computeProfileMatch(sorted[0], workerProfile).matchScore;
  const secondScore = computeProfileMatch(sorted[1], workerProfile).matchScore;
  assert.ok(firstScore >= secondScore);
});

test('generateRoomsForProperty returns profile-matched rooms sorted by matchScore', () => {
  const gokula = SEED_PROPERTIES.find((p) => p.id === 'pg-gokula-living');
  assert.ok(gokula);
  const rooms = generateRoomsForProperty(gokula, {
    fullName: 'Aarav',
    email: '',
    phone: '',
    role: 'Student',
    course: 'B.E. / B.Tech — CSE (AIML)',
    gender: 'Male',
    lookingFor: ['PG'],
    bothOrAny: false,
    expectedMoveIn: '2026-12-01',
    targetBudget: '₹9,000 – ₹15,000/mo',
  });
  assert.ok(rooms.length >= 2);
  assert.equal(rooms[0].isBestMatch, true);
  assert.ok(rooms[0].matchScore >= rooms[1].matchScore);
  assert.match(rooms[0].matchLabel, /CSE \(AIML\)/);
});

test('generateRoomsForProperty enforces realistic room capacity across all seed PGs', () => {
  const profile = {
    fullName: 'Aarav',
    email: '',
    phone: '',
    role: 'Student' as const,
    course: 'B.E. / B.Tech — Computer Science & Engineering',
    gender: 'Male' as const,
    lookingFor: ['PG' as const],
    bothOrAny: false,
    expectedMoveIn: '2026-12-01',
    targetBudget: '₹9,000 – ₹15,000/mo' as const,
  };

  for (const pg of SEED_PROPERTIES) {
    const rooms = generateRoomsForProperty(pg, profile);
    for (const opt of pg.roomOptions) {
      const matching = rooms.filter((r) => r.sharing === opt.sharing);
      const maxPerRoom =
        opt.sharing === 'Single'
          ? 1
          : opt.sharing === '2-Sharing'
            ? 1
            : opt.sharing === '3-Sharing'
              ? 2
              : 3;
      const totalBeds = matching.reduce((sum, r) => sum + r.bedsLeft, 0);
      assert.equal(totalBeds, opt.bedsLeft, `${pg.id} ${opt.sharing} sum mismatch`);
      for (const room of matching) {
        assert.ok(
          room.bedsLeft >= 1 && room.bedsLeft <= maxPerRoom,
          `${pg.id} ${room.roomNumber} (${room.sharing}) has invalid bedsLeft=${room.bedsLeft}`,
        );
      }
    }
  }
});

test('filterAndSortProperties sorts PGs nearest to worker userLocation across all hubs', () => {
  const workerProfile = {
    fullName: 'Rohan',
    email: '',
    phone: '',
    role: 'Worker' as const,
    course: '',
    gender: 'Male' as const,
    lookingFor: ['PG' as const],
    bothOrAny: false,
    expectedMoveIn: '2026-12-01',
    targetBudget: '₹15,000 – ₹22,000/mo' as const,
  };
  const koramangalaLocation = {
    lat: 12.9344,
    lng: 77.6062,
    label: 'Koramangala / SG Palya',
    source: 'preset' as const,
  };
  const prefs = { ...createDefaultFilters(30000), sortBy: 'nearest' as const };
  const nearest = filterAndSortProperties(
    SEED_PROPERTIES,
    'msrit',
    prefs,
    false,
    workerProfile,
    koramangalaLocation,
  );
  assert.ok(nearest.length > 0);
  assert.equal(nearest[0].id, 'pg-christ-sgpalya-hub');
  assert.ok(
    getPropertyDistanceMeters(nearest[0], koramangalaLocation) <=
      getPropertyDistanceMeters(nearest[1], koramangalaLocation),
  );
});

test('computeProfileMatch and generateRoomsForProperty incorporate language preferences', () => {
  const gokula = SEED_PROPERTIES.find((p) => p.id === 'pg-gokula-living');
  assert.ok(gokula);
  const profile = {
    fullName: 'Aarav',
    email: '',
    phone: '',
    role: 'Student' as const,
    course: 'B.E. / B.Tech — Computer Science & Engineering',
    languages: ['Kannada', 'Tamil'],
    gender: 'Male' as const,
    lookingFor: ['PG' as const],
    bothOrAny: false,
    expectedMoveIn: '2026-12-01',
    targetBudget: '₹9,000 – ₹15,000/mo' as const,
  };
  const match = computeProfileMatch(gokula, profile);
  assert.equal(match.matchedLanguage, 'Kannada');
  assert.equal(match.languageCount, 20);
  assert.equal(match.languageBadgeLabel, '20 Kannada speakers');

  const rooms = generateRoomsForProperty(gokula, profile);
  assert.match(rooms[0].matchLabel, /Kannada/);
  assert.match(rooms[0].occupantsSummary, /Speaks Kannada/);
});
