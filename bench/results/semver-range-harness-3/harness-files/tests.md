# tests
C1..C13 -> test/semver.test.js 의 `C<n>: ...` 테스트 (C2 는 2개, C4 는 3개).
C13 의 require/의존 검사는 스텁 단계에서도 통과, compare 동작 assert 로 RED.
실패 이유: 스텁이 Error('not implemented') 를 던짐.
