const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const count = document.getElementById("todo-count");
const filters = document.getElementById("filters");
const emptyMessage = document.getElementById("empty");
const clearDoneButton = document.getElementById("clear-done");

// 필터별 표시 조건과 목록이 비었을 때의 안내 문구
const FILTERS = {
  all: { match: () => true, empty: "아직 등록된 할일이 없습니다" },
  active: { match: (todo) => !todo.done, empty: "진행중인 할일이 없습니다" },
  done: { match: (todo) => todo.done, empty: "완료된 할일이 없습니다" },
};

// 현재 선택된 필터
let currentFilter = "all";

// LocalStorage에 저장할 때 사용하는 키
const STORAGE_KEY = "todos";

// 할일 데이터: { id, text, done } (새로고침해도 유지되도록 LocalStorage에서 불러옴)
let todos = loadTodos();

// 다음 할일에 부여할 고유 번호 (저장된 할일의 번호와 겹치지 않게 함)
let nextId = Math.max(0, ...todos.map((todo) => todo.id)) + 1;

// 저장된 할일 불러오기 (저장된 값이 없거나 손상되었으면 빈 목록으로 시작)
function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("할일을 불러오지 못했습니다", error);
    return [];
  }
}

// 현재 할일을 LocalStorage에 저장 (저장이 막혀 있어도 화면은 계속 동작)
function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error("할일을 저장하지 못했습니다", error);
  }
}

// 할일 추가
function addTodo(text) {
  todos.push({ id: nextId++, text, done: false });
  saveTodos();
  render();
}

// 할일 삭제
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
}

// 완료된 할일 모두 삭제
function deleteDoneTodos() {
  todos = todos.filter((todo) => !todo.done);
  saveTodos();
  render();
}

// 필터를 바꾸고 선택된 버튼 강조
function setFilter(filter) {
  currentFilter = filter;
  for (const button of filters.children) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
  render();
}

// 할일 하나를 화면에 표시할 요소로 만들기
function createTodoItem(todo) {
  const item = document.createElement("li");
  const label = document.createElement("label");

  // 완료/미완료 토글 (취소선은 style.css에서 적용)
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.done;
  checkbox.addEventListener("change", () => {
    todo.done = checkbox.checked;
    saveTodos();

    if (currentFilter === "all") {
      updateCount();
    } else {
      // 필터 조건에서 벗어난 항목은 목록에서 사라지므로 포커스를 필터 버튼으로 옮김
      render();
      filters.querySelector('[aria-pressed="true"]').focus();
    }
  });

  // 입력값이 HTML로 해석되지 않도록 textContent 사용
  const content = document.createElement("span");
  content.textContent = todo.text;

  // 삭제 버튼 (label 밖에 두어 클릭해도 완료 상태가 바뀌지 않음)
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete";
  deleteButton.textContent = "삭제";
  deleteButton.setAttribute("aria-label", `${todo.text} 삭제`);
  deleteButton.addEventListener("click", () => {
    deleteTodo(todo.id);
    input.focus();
  });

  label.append(checkbox, content);
  item.append(label, deleteButton);
  return item;
}

// 전체 개수와 완료 개수를 표시하고, 일괄 삭제 버튼 상태 갱신
function updateCount() {
  const doneCount = todos.filter((todo) => todo.done).length;
  count.textContent = `전체 ${todos.length}개, 완료 ${doneCount}개`;
  clearDoneButton.disabled = doneCount === 0;
}

// 현재 필터에 맞는 목록과 개수를 다시 그리기
function render() {
  const { match, empty } = FILTERS[currentFilter];
  list.replaceChildren(...todos.filter(match).map(createTodoItem));
  emptyMessage.textContent = empty;
  updateCount();
}

// 추가 버튼 클릭 또는 Enter 키 입력
form.addEventListener("submit", (event) => {
  // 페이지 새로고침 방지
  event.preventDefault();

  const text = input.value.trim();

  if (!text) {
    alert("할일을 입력하세요");
  } else if (todos.some((todo) => todo.text === text)) {
    // 완료된 항목까지 포함해 같은 내용이 있으면 추가하지 않음
    alert("이미 등록된 할 일입니다");
  } else {
    addTodo(text);
    input.value = "";

    // 완료 필터에서는 새 할일이 보이지 않으므로 전체로 전환
    if (currentFilter === "done") {
      setFilter("all");
    }
  }

  input.focus();
});

// 필터 버튼 클릭
filters.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) {
    setFilter(button.dataset.filter);
  }
});

// 완료된 항목 삭제 버튼 클릭
clearDoneButton.addEventListener("click", () => {
  deleteDoneTodos();
  input.focus();
});

// 페이지를 열 때 저장된 할일 표시
render();
