const briefingButton = document.getElementById('showBriefing');
const briefing = document.getElementById('briefing');

briefingButton.addEventListener('click', () => {
  briefing.hidden = false;
  briefing.scrollIntoView({ behavior: 'smooth', block: 'center' });
  briefingButton.textContent = 'Transmissão recebida ✓';
  briefingButton.disabled = true;
  briefingButton.setAttribute('aria-expanded', 'true');
});
