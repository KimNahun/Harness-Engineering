'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { validConfig, tmpProject, runHook } = require('./helpers');

// 검사 명령 예: node --check 로 JS 문법 검사
const cfg = validConfig({ checks: [{ ext: ['.js'], run: 'node --check "$FILE"' }] });

function edit(root, rel, content) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return runHook('check-file.js', root, { tool_name: 'Edit', tool_input: { file_path: file } });
}

test('문법이 맞으면 통과', () => {
  assert.strictEqual(edit(tmpProject(cfg), 'src/ok.js', 'const a = 1;\n').code, 0);
});

test('문법 오류면 exit 2 와 검사 출력을 돌려준다', () => {
  const r = edit(tmpProject(cfg), 'src/bad.js', 'const = ;\n');
  assert.strictEqual(r.code, 2);
  assert.match(r.stderr, /검사 실패: src\/bad.js/);
  assert.match(r.stderr, /SyntaxError/);
});

test('검사가 없는 확장자는 건너뛴다', () => {
  assert.strictEqual(edit(tmpProject(cfg), 'notes.md', 'const = ;').code, 0);
});

test('공백·따옴표가 있는 경로도 $FILE 로 안전하게 넘긴다', () => {
  assert.strictEqual(edit(tmpProject(cfg), `src/it's a file.js`, 'let x = 2;\n').code, 0);
});
