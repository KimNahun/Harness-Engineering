'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { validate } = require('../.claude/hooks/lib/config');
const { matchesAny } = require('../.claude/hooks/lib/glob');

const dir = path.join(__dirname, '..', 'examples');
const examples = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));

test('예시가 6개 이상 있다', () => {
  assert.ok(examples.length >= 6, examples.join(', '));
});

for (const f of examples) {
  test(`${f}: 설정 검증 통과`, () => {
    assert.deepStrictEqual(validate(load(f)), []);
  });

  test(`${f}: 치명 항목이 1개 이상이다`, () => {
    assert.ok(load(f).rubric.criteria.some((c) => c.critical));
  });

  test(`${f}: .env 는 언제나 비밀 파일이다`, () => {
    assert.ok(matchesAny('.env', load(f).secrets));
  });
}

test('스택별 대표 비밀 파일을 잡는다', () => {
  assert.ok(matchesAny('MyApp/Config/Secrets.xcconfig', load('swift-ios.json').secrets));
  assert.ok(matchesAny('android/key.properties', load('flutter.json').secrets));
  assert.ok(matchesAny('src/main/resources/application-prod.yml', load('java-spring.json').secrets));
  assert.ok(!matchesAny('src/main/resources/application.yml', load('java-spring.json').secrets));
});
