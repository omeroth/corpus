// Fails loud if index.html's APP_VERSION constant does not match the iOS
// project's MARKETING_VERSION. Keeps the PostHog app_version super-property
// in lock-step with the App Store build — the 2026-12 audit found 2.0.9
// users bucketed as 2.0.7 because this constant was stale.
import { readFileSync } from 'node:fs';

const idx = readFileSync('index.html', 'utf8');
const mJs = idx.match(/const\s+APP_VERSION\s*=\s*'([^']+)'\s*;/);
if (!mJs) {
  console.error('[version-parity] FAIL — could not find APP_VERSION constant in index.html');
  process.exit(1);
}
const jsVer = mJs[1];

const proj = readFileSync('ios/App/App.xcodeproj/project.pbxproj', 'utf8');
const mNative = proj.match(/MARKETING_VERSION\s*=\s*([^;]+);/);
if (!mNative) {
  console.error('[version-parity] FAIL — could not find MARKETING_VERSION in ios project.pbxproj');
  process.exit(1);
}
const nativeVer = mNative[1].trim();

if (jsVer !== nativeVer) {
  console.error('\n' + '='.repeat(60));
  console.error('[version-parity] FAIL — APP_VERSION / MARKETING_VERSION mismatch');
  console.error('  index.html  APP_VERSION        = ' + jsVer);
  console.error('  ios project MARKETING_VERSION  = ' + nativeVer);
  console.error('');
  console.error('  Every PostHog event would report app_version=' + jsVer);
  console.error('  on devices running the ' + nativeVer + ' build. Bump the JS');
  console.error('  constant at index.html:APP_VERSION and re-run sync-web.');
  console.error('='.repeat(60));
  process.exit(1);
}
console.log('[version-parity] OK — APP_VERSION = MARKETING_VERSION =', jsVer);
