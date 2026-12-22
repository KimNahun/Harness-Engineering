판정: 합격
가중 점수: 9.0 / 10 (합격선 7.5)

- build 통과, test 통과(19 tests OK), spec.js verify 20/20
- 요구 충족 9 (C9·C12 가정 위험), 경계 처리 9 (test_wrap.py:122 성질 검사가 str.split() 사용 → U+3000·NBSP 누락 못 잡음), 단순성 9 (wrap.py:20-23 cur 비우기 중복처럼 보임)

## 고칠 것
없음 (참고: tests/test_wrap.py:122 의 s.split() 대신 스페이스·탭만 지우기)

## 규칙 후보
- 없음
