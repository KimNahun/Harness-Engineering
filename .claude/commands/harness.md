---
description: 계획 → 생성 → 평가 파이프라인으로 요청 하나를 끝낸다 (어느 스택이든 harness.json 기준)
argument-hint: <요청 한 줄>
---

요청: $ARGUMENTS

아래 순서를 건너뛰지 않는다. 각 단계 결과는 `.harness/` 에 남긴다.

## 0. 준비

1. `node .claude/hooks/lib/config.js` 로 `harness.json` 을 검증한다. 실패하면 오류를 사용자에게 보여 주고 멈춘다.
2. `.harness/` 를 만들고 지난 작업의 `spec.md`·`changes.md`·`eval-*.md` 는 `.harness/archive/<시각>/` 로 옮긴다.

## 1. 탐색 (기존 코드가 있을 때)

`paths.source` 안에 파일이 있으면 **explorer** 에이전트에 요청을 넘긴다. 결과를 `.harness/map.md` 에 저장한다.

## 2. 계획

**planner** 에이전트에 요청과 `.harness/map.md` 를 넘긴다. `.harness/spec.md` 가 생긴다.
`열린 질문` 중 결과를 바꾸는 것이 있으면 사용자에게 묻고 답을 spec 에 반영한 뒤 진행한다.

## 3. 생성

1. `printf generate > .harness/stage` — 소스 쓰기를 연다 (훅 guard-write).
2. **generator** 에이전트를 부른다. 2회차부터는 직전 `eval-<n>.md` 의 `고칠 것` 만 넘긴다.
3. 끝나면 `rm .harness/stage` — 소스 쓰기를 닫는다. 실패로 끝나도 반드시 닫는다.

## 4. 평가

**evaluator** 에이전트를 부른다. generator 의 요약·설명은 넘기지 않는다. 넘기는 것은 `spec.md` 경로뿐이다.
결과를 `.harness/eval-<n>.md` 로 저장한다 (n = 회차).

## 5. 판정

- **합격** → 6으로.
- **불합격** → n < `rubric.maxRounds` 면 3으로 돌아간다. 닿았으면 멈추고 사용자에게 마지막 평가와 남은 `고칠 것` 을 보여 준다. 합격선을 낮추거나 채점을 다시 시키지 않는다.

## 6. 마무리

1. 변경을 커밋한다. 요청 하나 = 커밋 하나, 메시지 첫 줄은 spec 의 요약.
2. 평가의 `규칙 후보` 가 "없음"이 아니면 사용자에게 보여 주고, 승인되면 `harness.json` `rules` 에 더한다. 같은 실수가 다음 작업에서 다시 나오지 않게 하는 단계다.
3. 사용자에게 보고: 회차 수, 최종 점수, 바꾼 파일, 남긴 것.
