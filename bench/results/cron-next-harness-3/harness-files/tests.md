# 테스트 (RED)
파일: test/cron.test.js (node:test). 테스트 이름 앞에 기준 id.
C1 x2, C2 x2 (TZ 는 자식 프로세스로 Asia/Seoul·America/New_York), C3~C12 각 1개.
C13 은 accept.js 로 확인 (테스트 파일 자체가 충족).
실패 요약: 스텁이 Error('not implemented') 를 던져 모든 테스트 실패 (RangeError/TypeError/값 불일치).
테스트로 못 다룬 기준: 없음 (열린 질문 a/n, */n OR 은 accept 에 없어 테스트 안 함).
