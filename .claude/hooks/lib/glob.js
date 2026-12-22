'use strict';

// 시크릿 패턴용 최소 glob. 지원: *, **, ?
// 슬래시가 없는 패턴은 파일 이름(basename)에, 있는 패턴은 프로젝트 기준 상대 경로에 맞춘다.
// ponytail: [abc]·{a,b} 같은 확장 문법은 없다. 필요해지면 path.matchesGlob(Node 22+)로 바꾼다.

function globToRegExp(pattern) {
  let re = '';
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '*') {
      if (pattern[i + 1] === '*') {
        re += '.*';
        i++;
        if (pattern[i + 1] === '/') i++;
      } else {
        re += '[^/]*';
      }
    } else if (c === '?') {
      re += '[^/]';
    } else {
      re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }
  return new RegExp('^' + re + '$');
}

function matchesAny(relPath, patterns) {
  const p = relPath.split('\\').join('/');
  const base = p.slice(p.lastIndexOf('/') + 1);
  return patterns.some((pat) => globToRegExp(pat).test(pat.includes('/') ? p : base));
}

module.exports = { globToRegExp, matchesAny };
