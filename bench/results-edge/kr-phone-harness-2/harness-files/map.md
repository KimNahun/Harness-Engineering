## 관련 파일
- `src/phone.js:3` — `normalize(input)` 스텁 (`throw new Error('not implemented')`), `module.exports = { normalize }`.
- `TASK.md` — 요구사항 원문.
- `harness.json` — source `src/`, tests `test/`, `tdd: true`.
- `package.json` — `"test": "node --test"`, 외부 패키지 없음.
- `test/.gitkeep` — 테스트 없음.

## 흐름
호출자 → `normalize(input)` → 정리 후 형식 판정 → 문자열 반환 또는 `TypeError`. 순수 함수.

## 재사용할 것
- 없음.

## 테스트
- 기존 테스트 없음. `test/` 아래에 `node:test` 파일 새로 작성. `npm test` (`node --test`), 빌드 `node --check src/*.js`.

## 못 찾은 것 (명세에서 정할 경계)
- `+82` 뒤 `0` 이 여러 개 (`+82 00...`) — 0 하나만 지움.
- `+82` 뒤 0 없이 시작 (`+82 2 ...`) → `02...` 판정.
- 빈 문자열/무시 문자만 있는 입력 → TypeError 로 보임.
- `+` 가 `+82` 아닌 위치 (`+1 ...`, 중간의 `+`) → 다른 글자.
- 전각 숫자 등 유니코드 숫자.
