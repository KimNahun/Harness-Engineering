# 테스트 매핑 (test/cron.test.js)
C1: C1 같은 분 제외 / C1 새 Date, from 불변
C2: C2 숫자 / */n·a-b/n / 목록 섞기 / 시·월 간격·연말 / 공백 허용
C3: C3 월 이름 / 요일 이름 / 0·7 일요일 / 5-7, MON-FRI
C4: C4 OR / 하나만 * / */2 는 * 아님
C5: C5 31일 / 2월 29일 / 2100년
C6: C6 영원히 안 오는 식 1초 내 RangeError
C7: C7 칸 수 / 범위 밖 / 시작>끝·간격 / 이름 / 숫자 아닌 값·빈 원소·큰 수
C8: C8 from TypeError / expr TypeError
실패: 전부 "not implemented" (스텁 Error) 로 실패. 문법 오류 없음.
테스트 밖: C9(npm test 통과), C10(package.json/require 검사)은 spec verify 로 확인.
정정: C4 test/cron.test.js 81행 n('0 0 30 2 MON', F) 기대값 2024-01-08 -> 2024-02-05 (계산 오류 수정, 월 칸은 항상 AND).
