#!/usr/bin/env node
'use strict';

// PreToolUse (Bash)
// 되돌리기 어려운 명령을 실행 전에 막는다. 기본 목록 + harness.json blockCommands.
// 사람이 정말 필요하면 직접 실행한다. 에이전트가 "막혔으니 다른 방법으로" 우회하지 않게 메시지에 적는다.
// ponytail: 정규식 대조라 변수·별칭으로 감싼 명령은 못 본다. 권한 설정(permissions.deny)과 같이 쓴다.

const { loadForHook, readInput } = require('./lib/config');

const DEFAULTS = [
  ['rm -rf 로 루트·홈·상위·현재 폴더 통째 삭제', /\brm\s+(-[a-zA-Z]*[rR][a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*[rR])[a-zA-Z]*\s+(\/|~|\$HOME|\.\.?)(\/?\s|\/?$)/],
  ['강제 푸시 (원격 기록 삭제)', /\bgit\s+push\b(?=.*\s(--force(?!-with-lease)|-f)(\s|$))/],
  ['커밋하지 않은 변경 삭제', /\bgit\s+(reset\s+--hard|clean\s+-[a-zA-Z]*f|checkout\s+--\s+\.)/],
  ['DB 테이블·데이터베이스 삭제', /\b(drop\s+(table|database|schema)|truncate\s+table)\b/i],
  ['인터넷에서 받은 스크립트 바로 실행', /\b(curl|wget)\b[^|]*\|\s*(ba|z)?sh\b/],
];

const command = ((readInput().tool_input || {}).command || '').trim();
if (!command) process.exit(0);

const cfg = loadForHook('warn');
const extra = ((cfg && cfg.blockCommands) || []).map((r) => [`harness.json blockCommands: ${r}`, new RegExp(r)]);

for (const [why, re] of [...DEFAULTS, ...extra]) {
  if (re.test(command)) {
    process.stderr.write(
      `BLOCKED: ${why}\n$ ${command}\n되돌리기 어려운 명령이라 막았습니다. 다른 명령으로 같은 일을 하지 말고, 필요한 이유를 사용자에게 알려 직접 실행하게 하세요.\n`,
    );
    process.exit(2);
  }
}
