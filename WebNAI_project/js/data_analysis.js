const form = document.getElementById("dataAnalysisForm");
const file = document.getElementById("fileInput");
const columnSelection = document.getElementById("columnSelection");
const method = document.getElementById("methodSelect");
const resultArea = document.getElementById("resultArea");
const visualizeButton = document.getElementById("visualizeButton");
const visualizationMessage = document.getElementById("visualizationMessage");
const visualizationArea = document.getElementById("visualizationArea");
const visualizationCanvas = document.getElementById("visualization");

// 분석 방법 이름을 한글로 매핑
const methodNames = {
  linearRegression: "선형 회귀",
  logisticRegression: "로지스틱 회귀",
  decisionTree: "결정 트리",
  clustering: "군집 분석",
  associationRule: "연관 분석",
}

let visualization = null; // 시각화 인스턴스 저장 변수

let visualizationData = null; // 시각화 데이터를 저장할 변수

// 파일 선택 이벤트 처리
file.addEventListener("change", () => {
  const selectedFile = file.files[0];
  if (selectedFile) {
    // 열 정보를 표시할 요소 가져오기
    const columnList = document.getElementById("columnList");
    const featureList = document.getElementById("featureList");
    const targetList = document.getElementById("targetList");
    
    // 기존 열 정보 초기화
    columnList.innerHTML = "";
    featureList.innerHTML = "";
    targetList.innerHTML = "";

    // CSV 파일 읽기
    const formData = new FormData();
    formData.append("file", selectedFile);

    // 서버로 POST 요청을 보내고 열 정보를 가져오기
    fetch("http://localhost:5000/upload", {
      method: "POST",
      body: formData,
    })
    .then((response) => response.json())
    .then((data) => {
      const columns = data.columns;
      const columnTypes = data.column_types;

      // 열 정보를 표시
      columns.forEach((column) => {
        const columnType = columnTypes[column];
        const listItem = document.createElement("li");
        listItem.textContent = `${column} (${columnType})`;
        columnList.appendChild(listItem);
      });

      // 독립변수 선택 체크박스 생성
      columns.forEach((column) => {
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.name = "features";
        checkbox.value = column;
        const label = document.createElement("label");
        label.textContent = column;
        label.prepend(checkbox);
        featureList.appendChild(label);
        featureList.appendChild(document.createElement("br"));
      });

      // 종속변수 선택 라디오 버튼 생성
      columns.forEach((column) => {
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "target";
        radio.value = column;
        const label = document.createElement("label");
        label.textContent = column;
        label.prepend(radio);
        targetList.appendChild(label);
        targetList.appendChild(document.createElement("br"));
      });

      columnSelection.style.display = "block"; // 열 선택 영역 표시
      resultArea.style.display = "none"; // 결과 영역 숨기기
    })
    .catch((error) => {
      console.error("Error:", error);
    });

    columnSelection.style.display = "block"; // 열 선택 영역 표시
    resultArea.style.display = "none"; // 결과 영역 숨기기
  }
  else {
    columnSelection.style.display = "none"; // 열 선택 영역 숨기기
    resultArea.style.display = "none"; // 결과 영역 숨기기
  }
});

// submit 이벤트 처리
document.addEventListener("DOMContentLoaded", () => {
  form.addEventListener("submit", (event) => {
    // 기본 폼 제출 동작을 방지
    event.preventDefault();

    // 선택된 파일과 분석 방법 가져오기
    const selectedFile = file.files[0];
    const selectedMethod = method.value;

    // 선택된 독립변수와 종속변수 가져오기
    const selectedFeatures = () => {
      const checkboxes = document.querySelectorAll("#featureList input[type='checkbox']:checked");
      return Array.from(checkboxes).map((checkbox) => checkbox.value);
    }
    const selectedTarget = () => {
      const radio = document.querySelector("#targetList input[type='radio']:checked");
      return radio ? radio.value : null;
    }
    const features = selectedFeatures();
    const target = selectedTarget();

    // 파일, 분석 방법, 독립변수 및 종속변수가 선택되었는지 확인
    if (!selectedFile) {
      alert("파일을 선택해주세요.");
      return;
    }
    if (!method.value) {
      alert("분석 방법을 선택해주세요.");
      return;
    }
    if (features.length === 0 || !target) {
      alert("독립변수와 종속변수를 모두 선택해주세요.");
      return;
    }
    
    // FormData 객체를 생성하고 파일과 분석 방법을 추가
    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("method", selectedMethod);
    formData.append("features", JSON.stringify(features));
    formData.append("target", target);

    // 서버로 POST 요청을 보내고 결과를 처리
    fetch("http://localhost:5000/analyze", {
      method: "POST",
      body: formData,
    })
    .then((response) => response.json())
    .then((data) => {
      resultArea.style.display = "block";
      
      // 결과 메시지를 표시
      const resultMessage = document.getElementById("resultMessage");
  
      if (data.error) {
        resultMessage.textContent = `오류: ${data.error}`;
      } else {
        resultMessage.textContent = `분석 결과: ${data.message}`;
      }

      // 결과 상세 정보를 표시
      const resultDetails = document.getElementById("resultDetails");
      resultDetails.innerHTML = `
        <p>분석 방법: ${methodNames[data.method]}</p>
        <p>분석 내용: ${JSON.stringify(data.results)}</p>
      `;

      visualizationData = data.visualization; // 시각화 데이터를 저장
      visualizationArea.style.display = "none"; // 시각화 영역 숨기기
    })
    .catch((error) => {
      console.error("Error:", error);
    });
 });
});

// 시각화 버튼 클릭 이벤트 처리
visualizeButton.addEventListener("click", () => {
  if (!visualizationData || !visualizationData.data || visualizationData.data.length === 0) {
    showVisualizationMessage("독립변수가 1개일 때만 시각화할 수 있습니다.");
    return; // 시각화 데이터가 없으면 아무 작업도 수행하지 않음
  }

  visualizationArea.style.display = "block";
  displayVisualization(
    visualizationData.type,
    visualizationData.data
  );
});

// 시각화 메시지 표시 함수
function showVisualizationMessage(message) {
  visualizationMessage.textContent = message;
  visualizationMessage.style.display = "block";

  setTimeout(() => {
    visualizationMessage.style.display = "none";
  }, 3000);
};

// 시각화 표시 함수
function displayVisualization(type, data) {
  const ctx = document.getElementById("visualization");

  if (visualization) {
    visualization.destroy(); // 기존 시각화 객체 제거
  }

  if (type === "scatter") { // 산점도
    visualization = new Chart(ctx, {
      type: "scatter",
      data: {
        datasets: [
          {
            label: "실제 데이터",
            data: data.points,
          },
          {
            label: "회귀선",
            data: data.regressionLine,
            showLine: true,
            pointRadius: 0,
          }
        ]
      },
      options: {
        responsive: true,
        scales: {
          x: {
            title: {
              display: true,
              text: "독립변수"
            }
          },
          y: {
            title: {
              display: true,
              text: "종속변수"
            }
          }
        }
      }
    });
  }
  else if (type === "bar") { // 예시: 막대그래프
    // 로직
  }
  else { // 에러 처리
    console.error("알 수 없는 시각화 유형:", type);
  }
};
