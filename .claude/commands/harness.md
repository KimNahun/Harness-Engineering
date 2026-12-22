---
description: 계획 → (테스트) → 생성 → 평가 파이프라인으로 요청 하나를 끝낸다 (어느 스택이든 harness.json 기준)
argument-hint: <요청 한 줄>
---

요청: $ARGUMENTS

아래 순서를 건너뛰지 않는다. 각 단계 결과는 `.harness/` 에 남긴다 (세션이 끊겨도 파일로 이어 간다).
`H` = 세션 시작 때 알려 준 하네스 도구 경로 (못 받았으면 `.claude/hooks/lib`). 에이전트를 부를 때 이 경로를 같이 넘긴다.

## 0. 준비

1. `node $H/config.js` 로 `harness.json` 을 검증한다. 실패하면 오류를 보여 주고 멈춘다.
2. `.harness/` 의 지난 작업 파일(`spec.*`, `red.json`, `verify.json`, `tests.md`, `changes.md`, `eval-*.md`, `done`)은 `.harness/archive/<시각>/` 로 옮긴다.

## 1. 계획

1. `paths.source` 안에 파일이 있으면 **explorer** 에 요청을 넘겨 `.harness/map.md` 를 만든다.
2. **planner** 에 요청과 `map.md` 를 넘긴다. `.harness/spec.md`(사람용)와 `spec.json`(기준·verify 명령·size)이 생긴다.
3. `node $H/spec.js check` 로 형식을 확인한다.
4. `열린 질문` 은 planner 의 추천안으로 정하고 `spec.md` `가정` 에 남긴 뒤 **멈추지 않고** 진행한다. 끝난 뒤 보고에 가정 목록을 넣어 사용자가 바로잡을 수 있게 한다.
   멈추고 묻는 것은 두 경우뿐: 되돌리기 어려운 일(데이터 삭제·외부 공개·결제 등)이 걸렸을 때, 추천안을 정할 근거가 요청·코드 어디에도 없고 선택에 따라 결과가 크게 갈릴 때.
   사람이 없는 실행(`claude -p`, CI)에서 묻고 멈추면 아무것도 만들지 못하고 끝난다.

`size` 가 `quick` 이면 2번 테스트 단계와 4번 평가를 건너뛴다. 대신 3번 뒤 `spec.js verify` 와 종료 게이트로 확인한다.
작은 수정에 전체 파이프라인을 돌리면 비용만 늘고 결과는 같다.

## 2. 테스트 (`harness.json` `tdd: true` 이고 size 가 full 일 때)

1. `printf test > .harness/stage` — 테스트 폴더만 열린다.
2. **test-writer** 를 부른다. 기준마다 실패하는 테스트를 쓰고 `node $H/tdd.js red` 로 RED 를 기록한다.
3. RED 가 기록되지 않으면(테스트가 이미 통과, 새 테스트 없음) test-writer 에게 이유를 넘겨 다시 쓰게 한다. 2번 실패하면 멈추고 사용자에게 알린다.

## 3. 생성

1. `printf generate > .harness/stage` — 소스가 열리고 명세·RED 기록이 잠긴다. TDD 면 테스트도 잠긴다.
2. **generator** 를 부른다. 2회차부터는 직전 `eval-<n>.md` 의 `고칠 것` 만 넘긴다.
3. 끝나면 `rm .harness/stage`. 실패로 끝나도 반드시 닫는다.

## 4. 평가

**evaluator** 를 부른다. generator 의 요약·설명은 넘기지 않는다. 넘기는 것은 `spec.md`·`spec.json` 경로뿐이다.
결과를 `.harness/eval-<n>.md` 로 저장한다 (n = 회차).

## 5. 판정

- **합격** → 6으로.
- **불합격** → n < `rubric.maxRounds` 면 3으로 돌아간다. TDD 이고 `고칠 것` 에 빠진 테스트(재현 입력·경계값)가 있으면 2로 돌아가 test-writer 에게 그 항목만 넘긴다. 새 테스트가 결함을 재현해 실패해야 RED 가 다시 기록되고, 그다음 3으로 간다. 생성 단계에서는 테스트가 잠겨 있어 평가자가 찾은 사례를 테스트로 남길 길이 이것뿐이다. 닿았으면 멈추고 마지막 평가와 남은 `고칠 것` 을 보여 준다. 합격선을 낮추거나 채점을 다시 시키지 않는다.

## 6. 마무리

1. 변경을 커밋한다. 요청 하나 = 커밋 하나, 메시지 첫 줄은 spec 의 title.
2. 평가의 `규칙 후보` 가 "없음"이 아니면 사용자에게 보여 주고, 승인되면 `harness.json` `rules` 에 더한다.
3. 사용자가 평가 판정에 동의하지 않으면 `.claude/calibration.md` 에 한 줄 남긴다 (날짜 · 평가 판정 → 사람 판정 · 이유). 다음 평가가 먼저 읽는다.
4. `touch .harness/done`.
5. 보고: 크기(quick/full), 회차 수, 최종 점수, 기준 통과 수, 바꾼 파일, 정한 가정, 남긴 것.
