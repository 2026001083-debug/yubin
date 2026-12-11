# IRON BOX - 복싱장 통합 관리 시스템

## 실행 방법
1. 프로젝트 폴더를 다운로드합니다.
2. `index.html`을 브라우저에서 열거나 VS Code Live Server로 실행합니다.
3. 인터넷 연결이 필요합니다( jQuery, Chart.js CDN 사용).

## 주요 기능
- 회원 등록 / 수정 / 삭제
- 회원 이름·전화번호 검색 및 정렬
- 날짜별 출석 처리 및 출석 취소
- 7일 이내 회원권 만료 예정 조회
- 최근 7일 출석 통계 차트
- LocalStorage를 이용한 브라우저 데이터 저장
- Fetch API로 `data/members.json` 조회

## 사용 기술
HTML5, CSS3, JavaScript, jQuery 3.7.1, Chart.js, Fetch API, JSON, LocalStorage

## GitHub Pages 배포
1. GitHub에서 새 Public 저장소를 만듭니다.
2. 프로젝트 안의 파일과 `data` 폴더를 저장소 최상위에 업로드합니다.
3. Settings → Pages → Deploy from a branch → `main` / `root` 선택 후 Save 합니다.
4. 생성된 Pages URL에서 기능을 확인합니다.

## 커밋 예시
- `feat: 대시보드 및 통계 차트 구현`
- `feat: 회원 등록 검색 수정 삭제 구현`
- `feat: 날짜별 출석 및 만료 예정 조회 구현`

## 데이터 안내
최초 실행 시 JSON 샘플 데이터를 불러오며, 이후 변경 사항은 해당 브라우저의 LocalStorage에 저장됩니다. 브라우저나 기기가 달라지면 데이터는 자동 동기화되지 않습니다.
