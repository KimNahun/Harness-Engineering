# tests
C1~C25 -> test/semver.test.js 의 최상위 test('C<n> ...') 각 하나. C26(내보내기/require/의존성)·C27(빌드+전체 테스트)은 spec verify 의 명령으로 확인, 테스트 없음.
실패: 스텁이 'not implemented' 를 던져 동작 부재로 실패 (C25/C14 등 TypeError 확인 테스트는 Error 라 실패).
