const SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

// 계산기 상태
const state = {
  current: "0",     // 화면에 보이는 값 (문자열)
  previous: null,   // 연산자를 누르기 전에 저장해 둔 값 (숫자)
  operator: null,   // 선택된 연산자: "+", "-", "*", "/"
  startNew: false,  // true면 다음 숫자 입력은 current를 이어 쓰지 않고 새로 시작
  expression: "",   // 위쪽에 보여줄 진행 중인 식
};

const display = document.getElementById("display");
const expressionEl = document.getElementById("expression");
const buttons = document.getElementById("buttons");

// 계산 로직
function calculate(a, op, b) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? null : a / b; // 0으로 나누면 null
  }
}

// 부동소수점 오차 정리 (0.1 + 0.2 → 0.3)
function format(num) {
  return String(Number(num.toFixed(10)));
}

// 상태를 바꾸는 함수들
function resetState() {
  state.current = "0";
  state.previous = null;
  state.operator = null;
  state.startNew = false;
  state.expression = "";
}

function showError() {
  resetState();
  state.current = "오류";
  state.startNew = true;
}

function handleNumber(digit) {
  if (state.startNew) {
    if (state.operator === null) state.expression = ""; // 계산 끝난 뒤 새 입력이면 식 비우기
    state.current = digit;
    state.startNew = false;
  } else if (state.current === "0") {
    state.current = digit;
  } else {
    if (state.current.replace(/[-.]/g, "").length >= 12) return; // 자릿수 제한
    state.current += digit;
  }
}

function handleDecimal() {
  if (state.startNew) {
    if (state.operator === null) state.expression = "";
    state.current = "0.";
    state.startNew = false;
  } else if (!state.current.includes(".")) {
    state.current += ".";
  }
}

function handleOperator(op) {
  const value = parseFloat(state.current);
  if (isNaN(value)) return; // "오류" 상태에서는 무시

  // 연산자를 연속으로 누르면 연산자만 교체 (식의 마지막 기호를 바꿈)
  if (state.operator !== null && state.startNew) {
    state.operator = op;
    state.expression = state.expression.slice(0, -1) + SYMBOLS[op];
    return;
  }

  const entered = format(value);

  if (state.operator !== null) {
    // 이미 연산자가 있었다면 앞의 계산을 먼저 처리 (3 + 5 × → 8 저장)
    const result = calculate(state.previous, state.operator, value);
    if (result === null) {
      showError();
      return;
    }
    state.previous = result;
    state.current = format(result);
    state.expression += ` ${entered} ${SYMBOLS[op]}`;
  } else {
    state.previous = value;
    state.expression = `${entered} ${SYMBOLS[op]}`;
  }

  state.operator = op;
  state.startNew = true;
}

function handleEquals() {
  if (state.operator === null || state.startNew) return;

  const b = parseFloat(state.current);
  const result = calculate(state.previous, state.operator, b);
  if (result === null) {
    showError();
    return;
  }

  state.expression += ` ${format(b)} =`;
  state.current = format(result);
  state.previous = null;
  state.operator = null;
  state.startNew = true; // 결과 뒤에 숫자를 누르면 새로 시작
}

// 화면 갱신
function render() {
  display.textContent = state.current;
  expressionEl.textContent = state.expression;
}

// 클릭 처리 (이벤트 위임)
buttons.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  switch (button.dataset.type) {
    case "number":   handleNumber(button.dataset.value); break;
    case "decimal":  handleDecimal(); break;
    case "operator": handleOperator(button.dataset.value); break;
    case "equals":   handleEquals(); break;
    case "clear":    resetState(); break;
  }

  render();
});