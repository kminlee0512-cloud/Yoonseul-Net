# yoonseul net (Rammerhead 엔진)

Rammerhead(testcafe-hammerhead) 기반 웹 프록시 + 기존 yoonseul net 화면.
Scramjet / Ultraviolet 처럼 서비스 워커로 변환하지 않고, **서버가 페이지를 변환**합니다.

## 구조
- `config.js` : 서버 설정 (포트, 주소, 캐시). Render/로컬 모두 이 파일 하나로 맞춰져 있음
- `src/` : Rammerhead 원본 (수정 없음)
- `public/` : yoonseul net 홈 화면 (`index.html|css|js`)
- `public/yn-bar.js` : 프록시된 페이지 위에 뜨는 작은 주소 팝업 (서버가 모든 페이지에 자동 삽입)

## 사용법
홈에서 검색/주소를 입력하면 iframe 없이 **탭 전체**가 프록시 페이지로 바뀝니다.
페이지 위에서는 오른쪽 위 원형 ⌕ 버튼(끌어서 이동 가능) 또는 **Alt+L** 로 주소 팝업(홈/뒤로/앞으로/새로고침/주소 입력)을 열고, Esc 로 닫습니다.

## 로컬 실행
    npm install
    npm start        # http://localhost:3030

`npm start` 는 먼저 클라이언트 파일을 빌드(`src/client/*.min.js` 생성)한 뒤 서버를 켭니다.
처음 접속할 때 서버가 세션을 자동으로 만들고, 브라우저에 저장해 둡니다.

## Render 배포
1. GitHub 저장소에 이 폴더를 push
2. Render -> New -> Web Service -> 저장소 선택
3. Build=`npm install`, Start=`npm start`, Instance=Free (render.yaml 로 Blueprint 도 가능)

## 참고
- 변환 작업을 서버가 하므로 Free 플랜(CPU 작음)에서는 느릴 수 있어요.
- 세션과 JS 캐시는 서버 디스크(`sessions/`, `cache-js/`)에 저장돼요. Render Free 는 재시작하면 사라집니다.
- 비밀번호는 쓰지 않아서 주소를 아는 누구나 쓸 수 있어요. 공개하지 않으려면 `config.js` 의 `password` 를 설정하고
  `public/index.js` 에서 `/newsession`, `/editsession` 호출에 `&pwd=` 를 붙여야 해요.
- Rammerhead 는 MIT 라이선스입니다.
