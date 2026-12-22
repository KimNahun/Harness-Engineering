# 지도

## 관련 파일
- `src/phone.js:3` - `normalize(input)` 스텁 (`throw new Error('not implemented')`), `module.exports = { normalize }`.
- `TASK.md` - 요구사항 원문 (무시 문자, `+82` 처리, TypeError 조건, 형식 표).
- `harness.json` - tdd: true, build `node --check src/*.js`, test `node --test`, source `src/`, tests `test/`.
- `package.json` - `"test": "node --test"`, 외부 패키지 없음.

## 흐름
문자열 검사(TypeError) → 무시 문자 제거 → 허용 외 문자 검사 → `+82` 처리 → 길이·앞자리로 형식 매칭 → 표기 반환.

## 재사용할 것
없음 (src 에 스텁 하나).

## 테스트
`test/.gitkeep` 만 있다. node:test 파일 새로 작성.

## 못 찾은 것
- 기존 구현·테스트 없음.
- 대표번호 `15`/`16`/`18` 과 휴대폰 `016`/`018` 은 앞의 `0` 유무로 구분된다 (TASK.md 가 따로 명시하진 않음).
