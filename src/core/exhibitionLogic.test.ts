import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampExplodeAmount,
  executeSafeLinuxCommand,
  getAndroidPhoneById,
  getComparisonCategoryById,
  getLabStageByNumber,
  getZoneCameraPreset,
  stepLabStage,
} from './exhibitionLogic';
import { ANDROID_PHONES, COMPARISON_CATEGORIES, HARDWARE_SPECS, LAB_STAGES } from '../data/kazakhContent';

test('Linux terminal executes all required educational commands with Kazakh explanations', () => {
  const required = ['ls', 'pwd', 'top', 'df -h', 'free -h', 'systemctl status', 'uname -a'];
  for (const cmd of required) {
    const result = executeSafeLinuxCommand(cmd);
    assert.equal(result.isError, undefined, `Expected ${cmd} to succeed`);
    assert.ok(result.outputLines.length > 0, `Expected output for ${cmd}`);
    assert.ok(result.explanationKk.length > 15, `Expected Kazakh explanation for ${cmd}`);
  }
});

test('Linux terminal safely rejects unknown commands and handles clear', () => {
  const bad = executeSafeLinuxCommand('rm -rf /');
  assert.equal(bad.isError, true);
  assert.ok(bad.outputLines[0].includes('табылмады'));

  const clr = executeSafeLinuxCommand('clear');
  assert.equal(clr.clear, true);
  assert.equal(clr.outputLines.length, 0);
});

test('3D Lab 7-stage pipeline wraps cleanly forward and backward', () => {
  assert.equal(LAB_STAGES.length, 7);
  assert.equal(stepLabStage(1, 1), 2);
  assert.equal(stepLabStage(7, 1), 1);
  assert.equal(stepLabStage(1, -1), 7);
  assert.equal(getLabStageByNumber(4).activeComponent, 'ram');
  assert.equal(getLabStageByNumber(99).step, 7);
  assert.equal(getLabStageByNumber(-3).step, 1);
});

test('Exploded view amount clamps to [0, 1]', () => {
  assert.equal(clampExplodeAmount(-0.5), 0);
  assert.equal(clampExplodeAmount(0.45), 0.45);
  assert.equal(clampExplodeAmount(2.2), 1);
  assert.equal(clampExplodeAmount(Number.NaN), 0);
});

test('All 5 Android flagship models and 8 comparison categories are complete in Kazakh', () => {
  assert.equal(ANDROID_PHONES.length, 5);
  assert.equal(getAndroidPhoneById('pixel').brand, 'Google');
  assert.equal(getAndroidPhoneById('unknown').id, 'samsung');

  assert.equal(COMPARISON_CATEGORIES.length, 8);
  for (const cat of COMPARISON_CATEGORIES) {
    assert.ok(cat.title.length > 0);
    for (const os of ['linux', 'windows', 'macos', 'android'] as const) {
      assert.ok(cat.values[os].headline.length > 3);
      assert.ok(cat.values[os].detail.length > 10);
      assert.ok(cat.values[os].score >= 50 && cat.values[os].score <= 100);
    }
  }
  assert.equal(getComparisonCategoryById('security').title, 'Қауіпсіздік');
});

test('All hardware educational specs include all 5 required Kazakh fields', () => {
  const entries = Object.values(HARDWARE_SPECS);
  assert.ok(entries.length >= 14);
  for (const spec of entries) {
    assert.ok(spec.atauy.length > 2, `Missing atauy for ${spec.id}`);
    assert.ok(spec.qyzmeti.length > 10, `Missing qyzmeti for ${spec.id}`);
    assert.ok(spec.ereksheligi.length > 10, `Missing ereksheligi for ${spec.id}`);
    assert.ok(spec.qoldanyluy.length > 10, `Missing qoldanyluy for ${spec.id}`);
    assert.ok(spec.osBaylanysy.length > 10, `Missing osBaylanysy for ${spec.id}`);
  }
});

test('Zone camera presets return valid 3-tuples', () => {
  const preset = getZoneCameraPreset('linux');
  assert.equal(preset.position.length, 3);
  assert.equal(preset.target.length, 3);
});
