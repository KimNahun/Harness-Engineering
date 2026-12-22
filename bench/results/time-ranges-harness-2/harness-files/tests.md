# 테스트 표 (test/ranges.test.js)
C1 빈 배열 | C2 겹침/포함/중복 | C3 맞닿음/1분 간격 | C4 정렬 | C5 자정 분할 3종 | C6 22:00-00:00
C7 끝 24:00/전일 | C8 시작 24:00 | C9 형식 오류 | C10 값 범위 | C11 시작=끝 | C12 섞인 잘못된 원소
C13 입력 불변/freeze | C14 TypeError 2종 | C15 require( 없음
RED: 스텁이 'not implemented' 를 던져 C15 require 검사를 뺀 전부 실패.
테스트 밖: C15 의 build·package.json 변경 여부는 verify 명령이 확인.
