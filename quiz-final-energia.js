(() => {
  const questions = [
    {
      source: "Adaptação do ENEM 2022 — Reaplicação/PPL, questão 131 (Caderno 7 — Azul)",
      question: "Um meteorito entra na atmosfera terrestre com velocidade muito elevada. Durante sua passagem, ocorre uma intensa liberação de calor e luz. A principal forma de energia associada ao movimento desse meteorito é:",
      options: ["Energia elétrica.", "Energia potencial gravitacional.", "Energia cinética.", "Energia potencial elástica.", "Energia química."],
      answer: 2,
      explanation: "A energia cinética está relacionada ao movimento. Como o meteorito apresenta uma velocidade muito elevada, possui grande quantidade de energia cinética!"
    },
    {
      source: "Questão autoral no estilo ENEM — Missão 2",
      question: "Dois reservatórios de uma usina hidrelétrica armazenam a mesma quantidade de água. Entretanto, um deles está localizado em uma região mais elevada. Considerando que a massa de água é igual nos dois reservatórios e que a altura é medida em relação ao mesmo nível de referência, podemos afirmar que:",
      options: [
        "O reservatório mais baixo possui maior energia potencial gravitacional, pois está mais próximo das turbinas.",
        "O reservatório mais alto possui maior energia potencial gravitacional, pois a energia depende da altura em relação ao nível de referência.",
        "Os dois reservatórios possuem a mesma energia potencial gravitacional, pois armazenam a mesma quantidade de água.",
        "O reservatório mais alto possui menor energia potencial gravitacional, pois a água precisa percorrer uma distância maior até as turbinas.",
        "Nenhum dos reservatórios possui energia potencial gravitacional, pois a água está parada."
      ],
      answer: 1,
      explanation: "A energia potencial gravitacional depende da massa, da gravidade e da altura. Como a quantidade de água é igual, o reservatório mais alto apresenta maior energia potencial gravitacional. É justamente essa energia que pode ser aproveitada na geração de eletricidade!"
    },
    {
      source: "Adaptação do ENEM 2012, questão 50 (Caderno 1 — Azul)",
      question: "Uma criança utiliza um estilingue para lançar uma pequena bolinha. Antes do lançamento, ela puxa o elástico para trás, deformando-o. Ao soltar o elástico, a bolinha é lançada para frente. A energia armazenada no elástico deformado é chamada de:",
      options: [
        "Energia cinética, pois o elástico está em movimento.",
        "Energia potencial gravitacional, pois a bolinha será lançada para cima.",
        "Energia térmica, pois o elástico sofre aquecimento.",
        "Energia elétrica, pois o elástico acumula cargas elétricas.",
        "Energia potencial elástica, pois o elástico está deformado e pode armazenar energia."
      ],
      answer: 4,
      explanation: "Quando esticamos ou comprimimos um corpo elástico, ele pode armazenar energia potencial elástica. Ao ser solto, essa energia pode ser transformada em energia cinética e produzir movimento!"
    },
    {
      source: "Adaptação do ENEM 2024, questão 91 (Caderno 7 — Azul, 2º dia)",
      question: "Os automóveis modernos possuem estruturas chamadas zonas de deformação. Em uma colisão, essas partes são projetadas para se deformar, contribuindo para proteger os passageiros. Do ponto de vista da transformação de energia, a deformação dessas estruturas contribui para:",
      options: [
        "Aumentar a energia cinética do veículo durante a colisão.",
        "Absorver parte da energia cinética, transformando-a em outras formas de energia.",
        "Criar energia mecânica que não existia antes do acidente.",
        "Eliminar completamente a quantidade de movimento do veículo.",
        "Transformar toda a energia cinética em energia potencial gravitacional."
      ],
      answer: 1,
      explanation: "A energia não desaparece! Durante a colisão, parte da energia cinética é transformada em outras formas de energia, como energia interna e energia associada à deformação da estrutura. É por isso que essas zonas ajudam a proteger os passageiros!"
    },
    {
      source: "Adaptação do ENEM 2011, questão 86 (Caderno 1 — Azul)",
      question: "Durante uma competição, um atleta realiza um salto com vara. Inicialmente, ele corre com grande velocidade. Ao apoiar a vara no chão, ela se curva, armazenando energia. Em seguida, o atleta é impulsionado para cima, alcançando uma grande altura. Considerando uma situação ideal, sem perdas de energia por forças dissipativas, podemos afirmar que:",
      options: [
        "A energia potencial gravitacional do atleta é transformada em energia elétrica.",
        "A energia cinética da corrida é transformada em energia térmica, fazendo o atleta subir.",
        "A energia cinética da corrida é transferida por meio da energia potencial elástica da vara, contribuindo para aumentar a energia potencial gravitacional do atleta.",
        "A energia mecânica desaparece quando a vara se curva.",
        "A energia potencial gravitacional é transformada em energia química durante a subida."
      ],
      answer: 2,
      explanation: "A corrida fornece energia cinética, que é transferida por meio da deformação elástica da vara. Depois, essa energia contribui para elevar o atleta, aumentando sua energia potencial gravitacional. É a conservação da energia mecânica em ação!"
    }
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
  const respostasRegistradas = {};
  const letters = ["A", "B", "C", "D", "E"];

  function render() {
    const q = questions[current];
    selected = null; answered = false;
    progressText.textContent = `Questão ${current + 1} de ${questions.length}`;
    progressBar.style.width = `${(current / questions.length) * 100}%`;
    feedback.hidden = true; feedback.className = "quiz-feedback";
    nextButton.hidden = true; checkButton.hidden = false; checkButton.disabled = true;
    area.replaceChildren();
    const card = document.createElement("div"); card.className = "quiz-question-card";
    const source = document.createElement("span"); source.className = "quiz-source"; source.textContent = q.source;
    const title = document.createElement("h3"); title.textContent = q.question;
    card.append(source, title);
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
    respostasRegistradas[`questao_${current + 1}`] = { pergunta: q.question, alternativa: selected, resposta: q.options[selected], correta: correct };
    if (correct) score++;
    area.querySelectorAll(".quiz-option").forEach((button, index) => {
      button.disabled = true;
      if (index === q.answer) button.classList.add("correct");
      else if (index === selected) button.classList.add("wrong");
    });
    feedback.hidden = false;
    feedback.classList.add(correct ? "is-correct" : "is-wrong");
    feedback.textContent = (correct ? "Muito bem! Volt explica: " : "Vamos aprender com essa! Volt explica: ") + q.explanation;
    checkButton.hidden = true;
    if (current < questions.length - 1) nextButton.hidden = false;
    else {
      progressText.textContent = "Desafio concluído";
      progressBar.style.width = "100%";
      result.hidden = false; result.replaceChildren();
      const heading = document.createElement("strong"); heading.textContent = `${score}/${questions.length}`;
      const message = document.createElement("p");
      message.textContent = score === 5 ? "Excelente! Você dominou os desafios de Energia Mecânica!" : score >= 3 ? "Muito bom! Revise as explicações de Volt para fortalecer ainda mais seus conhecimentos." : "Continue estudando! Revise os conteúdos e tente novamente.";
      const retry = document.createElement("button"); retry.type = "button"; retry.className = "quiz-button"; retry.textContent = "Refazer desafio";
      retry.addEventListener("click", () => { current = 0; score = 0; Object.keys(respostasRegistradas).forEach(key => delete respostasRegistradas[key]); result.hidden = true; document.getElementById("firebase-quiz-feedback")?.remove(); render(); });
      result.append(heading, message, retry);
      document.dispatchEvent(new CustomEvent("fisica:quiz-concluido", { detail: { atividade: "Quiz final — Energia Mecânica", respostas: { ...respostasRegistradas }, acertos: score, totalQuestoes: questions.length } }));
    }
  });
  nextButton.addEventListener("click", () => { current++; render(); });
  render();
})();