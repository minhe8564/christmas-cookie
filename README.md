# Christmas Cookie

눈 내리는 과자 마을에서 진저브레드를 움직여 크리스마스 장식과 디저트를 받아먹는 브라우저 게임입니다.

[GitHub Pages에서 게임 시작](https://minhe8564.github.io/christmas-cookie/)

로컬에서는 저장소를 내려받아 index.html을 브라우저로 열면 됩니다. 별도의 설치나 빌드는 필요 없습니다.

- 좌우 방향키, A와 D, 마우스 또는 터치 드래그로 이동합니다. Esc로 잠시 멈춥니다.
- 간식과 장식 15종 중 8개, 12개, 16개 모으면 각 스테이지를 통과합니다. 연속으로 먹으면 최대 200점까지 올라갑니다.
- 노란 번개가 달린 보라색 컵케이크를 먹으면 4초 동안 괴물로 변하고 획득 점수가 절반이 됩니다.
- 스테이지를 마칠 때마다 무료 슬롯을 한 번 돌립니다. 그림이 모두 다르면 100점, 두 개가 같으면 300점, 세 개가 같으면 1,000점이 추가됩니다.
- 마지막 슬롯까지 마치면 최종 점수와 보너스 내역을 확인할 수 있습니다. 점수 공유하기를 누르면 기기의 공유 메뉴가 열리거나 점수와 게임 링크가 복사됩니다.
- 최고 기록은 브라우저에 저장됩니다.

## 배포

- GitHub Pages는 main 브랜치에 푸시할 때마다 [GitHub Actions](.github/workflows/pages.yml)가 Node.js 24에서 `npm ci`와 `npm run build`를 실행해 dist 폴더를 게시합니다.
- AWS Amplify 수동 배포용 파일은 macOS에서 `npm run package`로 만듭니다. 생성된 christmas-cookie.zip의 최상위에 index.html이 있습니다. 시드니 리전의 christmas-cookie 앱에서 production 환경에 업로드합니다.
