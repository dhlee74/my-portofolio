# 포트폴리오

HTML, CSS, JavaScript만으로 만든 프로젝트 3개를 모은 다크 모드 포트폴리오입니다. 카드를 누르면 해당 프로젝트가 바로 실행됩니다.

## 프로젝트

| 프로젝트 | 설명 | 폴더 |
| --- | --- | --- |
| Todo App | 할일을 추가하고 완료 여부로 걸러 봅니다. 목록은 브라우저에 저장되어 새로고침해도 유지됩니다. | [`to-do`](to-do) |
| 환율변환기 | 달러, 유로, 원, 엔 사이의 금액을 환율 API로 변환합니다. | [`test`](test) |
| 스네이크 게임 | 방향키로 뱀을 움직여 먹이를 먹습니다. 난이도를 고를 수 있고, 레벨이 오를수록 빨라집니다. | [`game`](game) |

## 실행 방법

1. 저장소를 내려받습니다.

   ```bash
   git clone https://github.com/dhlee74/my-portofolio.git
   ```

2. `my-portofolio` 폴더의 `index.html`을 브라우저로 엽니다.

설치나 빌드는 필요 없습니다. 환율변환기는 [ExchangeRate-API](https://www.exchangerate-api.com)에서 환율을 가져오므로 인터넷 연결이 필요하고, 스네이크 게임은 방향키가 있는 키보드가 필요합니다.

## 파일 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 포트폴리오 화면 구조 |
| `style.css` | 다크 모드 디자인과 레이아웃 |
| `main.js` | 프로젝트 목록과 카드 생성 |

각 프로젝트 폴더도 `index.html`, `style.css`, `main.js`로 구성되어 있습니다.

## 프로젝트 추가하기

1. 프로젝트 폴더를 저장소에 넣습니다.
2. `main.js`의 `PROJECTS` 목록에 제목(`title`), 설명(`description`), 경로(`url`), 미리보기 그림(`preview`)을 추가합니다.
