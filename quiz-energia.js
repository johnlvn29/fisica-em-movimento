(() => {
  const questions = [
    { question: "Um automóvel está em movimento em uma estrada. Qual forma de energia está associada ao seu movimento?", options: ["Energia cinética", "Energia potencial gravitacional", "Energia potencial elástica", "Energia térmica"], answer: 0, explanation: "A energia cinética está associada ao movimento dos corpos." },
    { question: "Uma bola está parada no alto de uma prateleira. Qual forma de energia está associada à sua altura em relação ao chão?", options: ["Energia cinética", "Energia potencial gravitacional", "Energia potencial elástica", "Energia elétrica"], answer: 1, explanation: "A posição elevada da bola está associada à energia potencial gravitacional." },
    { question: "Qual situação representa armazenamento de energia potencial elástica?", options: ["Um carro trafegando", "Uma pedra em queda", "Uma mola comprimida", "Uma lâmpada acesa"], answer: 2, explanation: "Uma mola comprimida armazena energia potencial elástica devido à sua deformação." },
    { question: "Na ausência de forças dissipativas, o que acontece com a energia mecânica total de um sistema?", options: ["Aumenta continuamente", "Permanece constante", "Desaparece aos poucos", "Transforma-se apenas em energia térmica"], answer: 1, explanation: "Sem forças dissipativas, a energia mecânica se conserva, embora possa ocorrer transformação entre energia cinética e potencial." },
    { question: "Quando uma mola comprimida é liberada, sua energia potencial elástica pode ser transformada em:", options: ["Energia cinética", "Energia nuclear", "Energia química", "Energia luminosa"], answer: 0, explanation: "Ao ser liberada, a mola pode transferir energia ao objeto, colocando-o em movimento." }
  ];
  const area = document.getElementById("quizQuestionArea");
  if (!area) return;
  const progressText = document.getElementById("quizProgressText");
  const progressBar = document.getElementById("quizProgressBar");
  const feedback = document.getElementById("quizFeedback");
  const checkButton = document.getElementById("quizCheck");
  const nextButton = document.getElementById("quizNext");
  const result = document.getElementById("quizResult");
  let current = 0, selected = null, score = 0, answered = false;
  const letters = ["A", "B", "C", "D"];

  function render() {
    const q = questions[current];
    selected = null; answered = false;
    progressText.textContent = `Questão ${current + 1} de ${questions.length}`;
    progressBar.style.width = `${(current / questions.length) * 100}%`;
    feedback.hidden = true; feedback.className = "quiz-feedback";
    nextButton.hidden = true; checkButton.hidden = false; checkButton.disabled = true;
    area.innerHTML = "";
    const card = document.createElement("div"); card.className = "quiz-question-card";
    const title = document.createElement("h3"); title.textContent = q.question; card.appendChild(title);
    const options = document.createElement("div"); options.className = "quiz-options";
    q.options.forEach((option, index) => {
      const button = document.createElement("button"); button.type = "button"; button.className = "quiz-option"; button.setAttribute("aria-pressed", "false");
      const letter = document.createElement("span"); letter.className = "quiz-option-letter"; letter.textContent = letters[index];
      const label = document.createElement("span"); label.textContent = option;
      button.append(letter, label);
      button.addEventListener("click", () => {
        if (answered) return;
        selected = index;
        options.querySelectorAll(".quiz-option").forEach(item => item.setAttribute("aria-pressed", "false"));
        button.setAttribute("aria-pressed", "true"); checkButton.disabled = false;
      });
      options.appendChild(button);
    });
    card.appendChild(options); area.appendChild(card);
  }

  checkButton.addEventListener("click", () => {
    if (selected === null || answered) return;
    answered = true;
    const q = questions[current], correct = selected === q.answer;
    if (correct) score++;
    area.querySelectorAll(".quiz-option").forEach((button, index) => {
      button.disabled = true;
      if (index === q.answer) button.classList.add("correct");
      else if (index === selected) button.classList.add("wrong");
    });
    feedback.hidden = false;
    feedback.classList.add(correct ? "is-correct" : "is-wrong");
    feedback.textContent = (correct ? "Muito bem! " : "Não foi dessa vez. ") + q.explanation;
    checkButton.hidden = true;
    if (current < questions.length - 1) nextButton.hidden = false;
    else {
      progressText.textContent = "Quiz concluído";
      progressBar.style.width = "100%";
      result.hidden = false;
      result.innerHTML = "";
      const points = document.createElement("strong"); points.textContent = `${score}/${questions.length}`;
      const message = document.createElement("p");
      message.textContent = score === 5 ? "Excelente! Você domina os conceitos desta unidade." : score >= 3 ? "Bom trabalho! Revise as explicações e continue praticando." : "Vale a pena revisar o conteúdo e tentar novamente. Você consegue!";
      const retry = document.createElement("button"); retry.type = "button"; retry.className = "quiz-button"; retry.textContent = "Refazer quiz";
      retry.addEventListener("click", () => { current = 0; score = 0; result.hidden = true; render(); });
      result.append(points, message, retry);
    }
  });
  nextButton.addEventListener("click", () => { current++; render(); });
  render();
})();