import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advance,
  feedIsInterrupted,
  newNight,
  setListening,
  setUnderDesk,
  sipSpezi,
  squeakDuck,
  STEP,
  toggleLeftLight,
  toggleListening,
  toggleMonitor,
  toggleRightLight,
  turnAround,
} from '../src/game.js';
import { sculptedHeadGeometry } from '../src/render/primitives.js';

function simulate(run, seconds) {
  const steps = Math.round(seconds / STEP);
  const log = [];
  for (let i = 0; i < steps; i++) {
    advance(run, { lookDelta: 0 }, STEP);
    if (run.events.length) log.push(...run.events);
  }
  return log;
}

test('Listening Mode (LAUSCHEN) silences fan, accelerates booth heat, emits proximity cues, and auto-cancels on CCTV or under-desk', () => {
  const baseline = newNight({ night: 3, seed: 301 });
  const listening = newNight({ night: 3, seed: 301 });

  assert.equal(toggleListening(listening), true);
  assert.equal(listening.listening, true);
  assert.ok(listening.events.some((e) => e.kind === 'listen_toggle' && e.on === true));

  // Position Torge in center pass-through to verify proximity scrape cue
  listening.animatronics.torge.room = 'center_near';
  listening.events.length = 0;

  simulate(baseline, 4.0);
  const events = simulate(listening, 4.0);

  // Silent fan increases thermal load compared to normal booth fan
  assert.ok(listening.thermal.heat > baseline.thermal.heat + 0.8);
  assert.ok(events.some((e) => e.kind === 'torge_scrape' && e.close === true));

  // Opening CCTV monitor or ducking under desk cleanly disables listening mode
  assert.equal(toggleMonitor(listening), true);
  assert.equal(listening.listening, false);
  assert.equal(toggleMonitor(listening), true);
  assert.equal(setListening(listening, true), true);
  assert.equal(setUnderDesk(listening, true), true);
  assert.equal(listening.listening, false);
});

test('FNaF-4 Doorway Breathing & Night 2+ Light Agitation work for Anton & Tom at open shutters', () => {
  const run = newNight({ night: 3, seed: 404 });
  run.animatronics.anton.room = 'left_door';
  run.animatronics.anton.timer = 2.4;
  run.events.length = 0;

  setListening(run, true);
  const events = simulate(run, 0.65);

  // Anton emits directional left-side doorway breathing or phone buzz while poised outside open door
  assert.ok(
    events.some((e) => (e.kind === 'door_breath' || e.kind === 'phone_buzz') && e.side === 'left'),
  );

  // Flashing a poised stalker at an OPEN shutter on Night 2+ agitates them (tightens breach timer)
  run.animatronics.anton.timer = 2.3;
  run.events.length = 0;
  toggleLeftLight(run);
  assert.ok(run.animatronics.anton.timer <= 1.35);
  assert.ok(run.events.some((e) => e.kind === 'danger_stinger' && e.who === 'anton'));

  // Same for Tom at right door
  run.animatronics.tom.room = 'right_door';
  run.animatronics.tom.timer = 2.2;
  run.events.length = 0;
  toggleRightLight(run);
  assert.ok(run.animatronics.tom.timer <= 1.35);
  assert.ok(run.events.some((e) => e.kind === 'danger_stinger' && e.who === 'tom'));
});

test('Blind-Shift mutator and Night 3+ Signal Storms blind visual CCTV feeds while keeping CAM 6 audio-only active', () => {
  const blind = newNight({ night: 7, customAi: { torge: 5, anton: 5, tom: 5, hauke: 5, duck: 2 }, modifiers: ['blind_shift'], seed: 505 });
  assert.equal(feedIsInterrupted(blind, '1A'), true);
  assert.equal(feedIsInterrupted(blind, '2B'), true);
  assert.equal(feedIsInterrupted(blind, '6'), false);

  const storm = newNight({ night: 3, seed: 506 });
  assert.equal(feedIsInterrupted(storm, '1A'), false);
  storm.nextStormAt = storm.time + 0.05;
  const events = simulate(storm, 0.25);
  assert.ok(storm.signalStormUntil > storm.time);
  assert.equal(feedIsInterrupted(storm, '1A'), true);
  assert.equal(feedIsInterrupted(storm, '6'), false);
  assert.ok(events.some((e) => e.kind === 'signal_storm_start'));
});

test('180° turnAround centers lookX cleanly and desk clutter easter eggs (Spezi & Mini-Duck) respond cleanly', () => {
  const run = newNight({ night: 1, seed: 607 });
  run.lookX = 0.85;
  assert.equal(turnAround(run), true);
  assert.equal(run.viewState, 'back');
  assert.equal(run.lookX, 0);

  run.lookX = -0.75;
  assert.equal(turnAround(run), true);
  assert.equal(run.viewState, 'front');
  assert.equal(run.lookX, 0);

  // Desk props: Spezi sip & Mini-Duck squeak
  assert.equal(sipSpezi(run), true);
  assert.ok(run.speziBounce > 0);
  assert.ok(run.events.some((e) => e.kind === 'spezi_sip'));

  assert.equal(squeakDuck(run), true);
  assert.ok(run.duckBounce > 0);
  assert.ok(run.events.some((e) => e.kind === 'duck_squeak'));
});

test('Smooth angle-weighted normals on sculpted 3D geometry are normalized unit vectors', () => {
  const head = sculptedHeadGeometry(0.18, 0.22, 0.19);
  const normals = head.attributes.normal?.array;
  const positions = head.attributes.position?.array;
  assert.ok(normals && positions && normals.length === positions.length);
  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]);
    assert.ok(Math.abs(len - 1) < 0.02, `Expected unit normal length, got ${len}`);
  }
});
