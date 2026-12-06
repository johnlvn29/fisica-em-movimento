// Atividade interativa da aula de Energia Cinética
const checkButton = document.getElementById('checkAnswers');
const resetButton = document.getElementById('resetQuiz');
const result = document.getElementById('quizResult');
const questions = [...document.querySelectorAll('.quiz-question')];

checkButton?.addEventListener('click', () => {
  let score = 0;
  let unanswered = false;

  questions.forEach((question) => {
    const selected = question.querySelector('input:checked');
    const feedback = question.querySelector('.feedback');
    const correctAnswer = question.dataset.answer;

    if (!selected) {
      unanswered = true;
      feedback.textContent = 'Escolha uma alternativa para esta questão.';
      feedback.className = 'feedback incorrect';
      return;
    }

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
});
