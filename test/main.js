const form = document.getElementById("converter-form");
const amountInput = document.getElementById("amount");
const fromSelect = document.getElementById("from");
const toSelect = document.getElementById("to");
const swapButton = document.getElementById("swap");
const convertButton = document.getElementById("convert");
const result = document.getElementById("result");

// 환율 API 주소 (뒤에 기준 통화코드를 붙여 사용)
const API_URL = "https://api.exchangerate-api.com/v4/latest/";

// 결과 영역에 문구 표시 (isError가 true이면 오류 색상 적용)
function showResult(message, isError = false) {
  result.textContent = message;
  result.classList.toggle("error", isError);
}

// 변환된 금액 표시 형식 (소수점 최대 2자리, 1보다 작으면 0으로 보이지 않도록 유효숫자 2자리)
function formatConverted(value) {
  const options = value < 1 ? { maximumSignificantDigits: 2 } : { maximumFractionDigits: 2 };
  return value.toLocaleString("ko-KR", options);
}

// from 통화를 to 통화로 바꾸는 환율 가져오기
async function fetchRate(from, to) {
  const response = await fetch(API_URL + from);
  if (!response.ok) {
    throw new Error(`환율 API 응답 오류: ${response.status}`);
  }

  const data = await response.json();
  const rate = data.rates?.[to];
  if (typeof rate !== "number") {
    throw new Error(`${to} 환율이 응답에 없습니다`);
  }
  return rate;
}

// 통화 바꾸기 버튼 클릭 (금액이 입력되어 있으면 바로 변환까지 실행)
swapButton.addEventListener("click", () => {
  [fromSelect.value, toSelect.value] = [toSelect.value, fromSelect.value];

  if (amountInput.valueAsNumber > 0) {
    form.requestSubmit();
  }
});

// 변환 버튼 클릭 또는 Enter 키 입력
form.addEventListener("submit", async (event) => {
  // 페이지 새로고침 방지
  event.preventDefault();

  const amount = amountInput.valueAsNumber;
  const from = fromSelect.value;
  const to = toSelect.value;

  // 빈 값(NaN), 0, 음수는 변환하지 않음
  if (!(amount > 0)) {
    showResult("0보다 큰 금액을 입력하세요", true);
    amountInput.focus();
    return;
  }

  // 요청 중에는 중복 요청 방지
  convertButton.disabled = true;
  swapButton.disabled = true;
  showResult("변환 중...");

  try {
    const rate = await fetchRate(from, to);
    const original = amount.toLocaleString("ko-KR", { maximumFractionDigits: 10 });
    showResult(`${original} ${from} = ${formatConverted(amount * rate)} ${to}`);
  } catch (error) {
    console.error("환율을 가져오지 못했습니다", error);
    showResult("환율을 가져오지 못했습니다. 잠시 후 다시 시도하세요", true);
  } finally {
    convertButton.disabled = false;
    swapButton.disabled = false;
  }
});
