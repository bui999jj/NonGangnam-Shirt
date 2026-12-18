# 셔츠룸 월드 (SHIRT WORLD)

비강남 셔츠룸 · 하이퍼퍼블릭 업소 소개 홈페이지 (정적 HTML).

## 구조
- `index.html` — 메인 (업소 목록·필터·이용안내·FAQ). 업소 데이터는 파일 안 `VENUES` 배열에서 수정
- `board.html` — 가이드 매거진 목록
- `posts/*.html` — 가이드 글 (SEO 페이지)
- `assets/board.css` — 게시판·글 공용 스타일
- `_build/posts.js` — 글 원본 데이터
- `_build/build.js` — 글·목록·sitemap 생성 스크립트

## 글 수정/추가
1. `_build/posts.js` 수정
2. `_build/build.js` 상단 `SITE` 를 실제 도메인으로 변경
3. `node _build/build.js` 실행 → `posts/`, `board.html`, `sitemap.xml`, `robots.txt`, 메인 최신글 영역이 갱신됨
