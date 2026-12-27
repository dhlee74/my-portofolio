// 프로젝트 목록 (여기에 항목을 추가하면 카드가 늘어남)
// preview: 300 x 160 크기의 SVG 안에 들어갈 그림
const PROJECTS = [
  {
    title: "Todo App",
    description: "할일을 추가하고 완료 여부로 걸러 봅니다. 새로고침해도 목록이 유지됩니다.",
    url: "to-do/index.html",
    preview: `
      <g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <rect x="60" y="32" width="22" height="22" rx="5" fill="#667eea" stroke="#667eea"/>
        <path d="M65 43l5 5 8-10" stroke="#fff"/>
        <rect x="60" y="69" width="22" height="22" rx="5" fill="#667eea" stroke="#667eea"/>
        <path d="M65 80l5 5 8-10" stroke="#fff"/>
        <rect x="60" y="106" width="22" height="22" rx="5" stroke="#a9afd0"/>
      </g>
      <g stroke-width="8" stroke-linecap="round">
        <path d="M102 43h110M102 80h80" stroke="#3d4570"/>
        <path d="M102 117h134" stroke="#c3ccff"/>
      </g>`,
  },
  {
    title: "환율변환기",
    description: "달러, 유로, 원, 엔 사이의 금액을 환율 API로 변환합니다.",
    url: "test/index.html",
    preview: `
      <circle cx="82" cy="80" r="36" fill="#667eea"/>
      <circle cx="218" cy="80" r="36" fill="none" stroke="#c3ccff" stroke-width="3"/>
      <g font-family="sans-serif" font-size="34" font-weight="700" text-anchor="middle">
        <text x="82" y="92" fill="#fff">$</text>
        <text x="218" y="92" fill="#c3ccff">₩</text>
      </g>
      <path d="M134 70h32l-8-8M166 90h-32l8 8" fill="none" stroke="#a9afd0"
        stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    title: "스네이크 게임",
    description: "방향키로 뱀을 움직여 먹이를 먹습니다. 레벨이 오를수록 빨라집니다.",
    url: "game/index.html",
    preview: `
      <g fill="#667eea">
        <rect x="61" y="101" width="18" height="18"/>
        <rect x="81" y="101" width="18" height="18"/>
        <rect x="101" y="101" width="18" height="18"/>
        <rect x="121" y="101" width="18" height="18"/>
        <rect x="121" y="81" width="18" height="18"/>
        <rect x="121" y="61" width="18" height="18"/>
        <rect x="141" y="61" width="18" height="18"/>
      </g>
      <rect x="161" y="61" width="18" height="18" fill="#c3ccff"/>
      <circle cx="230" cy="70" r="8" fill="#ff6b6b"/>`,
  },
];

// 프로젝트 하나를 카드로 만들기
function createCard({ title, description, url, preview }) {
  const item = document.createElement("li");

  // 실제 링크를 사용해 키보드 이동과 새 탭 열기도 가능하게 함
  const link = document.createElement("a");
  link.className = "card";
  link.href = url;

  // 그림은 장식이므로 스크린리더에서는 제외
  link.innerHTML = `<svg class="preview" viewBox="0 0 300 160" aria-hidden="true">${preview}</svg>`;

  const body = document.createElement("div");
  body.className = "card-body";

  const heading = document.createElement("h2");
  heading.textContent = title;

  const text = document.createElement("p");
  text.textContent = description;

  body.append(heading, text);
  link.append(body);
  item.append(link);
  return item;
}

document.getElementById("projects").append(...PROJECTS.map(createCard));
