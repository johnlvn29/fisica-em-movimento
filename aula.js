// Atividade interativa das aulas com questionário de múltipla escolha
const checkButton = document.getElementById('checkAnswers');
const resetButton = document.getElementById('resetQuiz');
const result = document.getElementById('quizResult');
const questions = [...document.querySelectorAll('.quiz-question')];

checkButton?.addEventListener('click', () => {
  let score = 0;
  let unanswered = false;
  const respostas = {};

  questions.forEach((question, index) => {
    const selected = question.querySelector('input:checked');
    const feedback = question.querySelector('.feedback');
    const correctAnswer = question.dataset.answer;

    if (!selected) {
      unanswered = true;
      feedback.textContent = 'Escolha uma alternativa para esta questão.';
      feedback.className = 'feedback incorrect';
      return;
    }

    const legend = question.querySelector('legend')?.textContent?.trim() || `Questão ${index + 1}`;
    const selectedLabel = selected.closest('label')?.textContent?.trim() || selected.value;
    respostas[`questao_${index + 1}`] = { pergunta: legend, alternativa: selected.value, resposta: selectedLabel, correta: selected.value === correctAnswer };

    if (selected.value === correctAnswer) {
      score++;
      feedback.textContent = `Resposta correta! ${question.dataset.explanation}`;
      feedback.className = 'feedback correct';
    } else {
      feedback.textContent = `Resposta incorreta. ${question.dataset.explanation}`;
      feedback.className = 'feedback incorrect';
    }
  });

  if (unanswered) {
    result.textContent = 'Responda às três questões para conferir seu resultado.';
    return;
  }

  result.textContent = `Você acertou ${score} de ${questions.length} questões!`;
  checkButton.hidden = true;
  resetButton.hidden = false;
  document.dispatchEvent(new CustomEvent('fisica:quiz-concluido', {
    detail: {
      atividade: document.querySelector('main h1')?.textContent?.trim() || document.title,
      respostas,
      acertos: score,
      totalQuestoes: questions.length
    }
  }));
});

resetButton?.addEventListener('click', () => {
  questions.forEach((question) => {
    question.querySelectorAll('input').forEach((input) => { input.checked = false; });
    const feedback = question.querySelector('.feedback');
    feedback.textContent = '';
    feedback.className = 'feedback';
  });
  result.textContent = '';
  checkButton.hidden = false;
  resetButton.hidden = true;
  document.getElementById('firebase-quiz-feedback')?.remove();
});
