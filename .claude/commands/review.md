---
description: 지금 바뀐 코드를 harness.json 채점 기준표로 채점만 한다 (고치지 않음)
argument-hint: [비교 기준, 기본 HEAD]
---

기준: $ARGUMENTS (비어 있으면 HEAD)

`H` = 세션 시작 때 알려 준 하네스 도구 경로 (못 받았으면 `.claude/hooks/lib`).

1. `node $H/config.js` 로 `harness.json` 을 검증한다.
2. `git diff <기준>` 과 새 파일 목록으로 변경 범위를 정한다. 변경이 없으면 그렇게 알리고 끝낸다.
3. `.harness/spec.md` 가 이번 변경에 대한 것이면 그대로 쓰고, 아니면 변경 내용에서 의도를 한 단락으로 적어 `.harness/review-intent.md` 에 둔다.
4. **evaluator** 에이전트를 부른다. 결과를 `.harness/review.md` 로 저장한다.
5. 판정·점수·고칠 것을 사용자에게 보여 준다. 고치는 것은 사용자가 `/harness` 로 시킬 때만 한다.
