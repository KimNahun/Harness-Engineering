# 테스트 (RED)
파일: test/csv.test.js (최상위 test, 이름 `Cn: …`)

| 기준 | 테스트 |
|---|---|
| C1 | 쉼표/\n 분할, \r\n 혼합, 단독 \r 글자 |
| C2 | 따옴표 칸 안 쉼표·\n·\r\n, "" 이스케이프와 단독 "" |
| C3 | 앞뒤 공백 유지, 빈 칸 (a,,b / ,a / a, / ,) |
| C4 | 끝 줄바꿈 하나, 빈 입력, 그 밖의 빈 줄, 따옴표 안 끝 줄바꿈 |
| C5 | 앞 BOM 제거, BOM 만, 중간 BOM 유지 |
| C6 | 미닫힘, 닫는 따옴표 뒤 글자/공백/단독 \r SyntaxError, \r\n 정상 |
| C7 | 비따옴표 칸 안 ", 공백 뒤 "x" |
| C8 | header 객체 배열, 헤더만/빈 입력 [], RangeError, header 없음/false |

실패 요약: 스텁이 `Error: not implemented` 를 던져 모두 실패 (throws 계열은 SyntaxError/RangeError 불일치).
테스트로 못 다룬 기준: C9 는 verify 명령(빌드·전체 테스트·무의존)으로 확인.
