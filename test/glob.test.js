'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { matchesAny } = require('../.claude/hooks/lib/glob');

test('파일 이름 패턴은 어느 폴더에 있어도 걸린다', () => {
  assert.ok(matchesAny('ios/App/Secrets.xcconfig', ['Secrets.xcconfig']));
  assert.ok(matchesAny('certs/dev.pem', ['*.pem']));
  assert.ok(matchesAny('.env.local', ['.env*']));
});

test('비슷한 이름은 걸리지 않는다', () => {
  assert.ok(!matchesAny('docs/env.md', ['.env*']));
  assert.ok(!matchesAny('src/pem.ts', ['*.pem']));
  assert.ok(!matchesAny('Config.xcconfig', ['Secrets.xcconfig']));
});

test('슬래시 있는 패턴은 경로 전체에 맞춘다', () => {
  assert.ok(matchesAny('src/main/resources/application-prod.yml', ['src/**/application-prod.yml']));
  assert.ok(matchesAny('config/prod/db.yml', ['config/*/db.yml']));
  assert.ok(!matchesAny('other/config/prod/db.yml', ['config/*/db.yml']));
});

test('윈도 경로 구분자도 처리한다', () => {
  assert.ok(matchesAny('keys\\release.jks', ['*.jks']));
});
