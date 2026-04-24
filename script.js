const taskNameInput = document.getElementById('task-name');
const taskDurationInput = document.getElementById('task-duration');
const displayTime = document.getElementById('display-time');
const startButton = document.getElementById('start-btn');
const cancelButton = document.getElementById('cancel-btn');
const resetButton = document.getElementById('reset-btn');
const finishButton = document.getElementById('finish-btn');
const historyButton = document.getElementById('history-btn');
const toastElement = document.getElementById('toast');
const historyModal = document.getElementById('history-modal');
const historyBody = document.getElementById('history-table-body');
const closeHistory = document.getElementById('close-history');
const progressCircle = document.querySelector('.ring-progress');

const circleRadius = 85;
const circumference = 2 * Math.PI * circleRadius;
let timerInterval = null;
let remainingSeconds = 0;
let totalSeconds = 0;
let currentTask = {
  nom: '',
  duree: 0,
  actif: false
};

progressCircle.style.strokeDasharray = circumference;
progressCircle.style.strokeDashoffset = circumference;

function pad(value) {
  return String(value).padStart(2, '0');
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${pad(minutes)}:${pad(secs)}`;
}

function updateDisplay(seconds, status = 'default') {
  displayTime.textContent = formatTime(seconds);
  displayTime.className = status;
}

function updateProgress() {
  const progress = totalSeconds > 0 ? (totalSeconds - remainingSeconds) / totalSeconds : 0;
  progressCircle.style.strokeDashoffset = circumference * (1 - progress);
}

function setButtons() {
  startButton.disabled = currentTask.actif;
  cancelButton.disabled = !currentTask.actif && remainingSeconds === 0;
  resetButton.disabled = !currentTask.actif && remainingSeconds === 0;
  finishButton.disabled = !currentTask.actif && remainingSeconds === 0;
}

function showToast(message, type = 'success') {
  toastElement.textContent = message;
  toastElement.className = '';
  toastElement.classList.add(type === 'error' ? 'error' : 'success', 'show');
  clearTimeout(toastElement.hideTimeout);
  toastElement.hideTimeout = setTimeout(() => {
    toastElement.classList.remove('show');
  }, 3500);
}

function resetState() {
  clearInterval(timerInterval);
  timerInterval = null;
  remainingSeconds = 0;
  totalSeconds = 0;
  currentTask = { nom: '', duree: 0, actif: false };
  updateDisplay(0, 'done');
  updateProgress();
  setButtons();
}

function startTimer() {
  const name = taskNameInput.value.trim();
  const duration = Number(taskDurationInput.value);

  if (!name) {
    showToast('Veuillez indiquer le nom de la tâche.', 'error');
    return;
  }

  if (!Number.isInteger(duration) || duration <= 0) {
    showToast('Veuillez indiquer une durée en minutes valide.', 'error');
    return;
  }

  if (timerInterval) {
    return;
  }

  currentTask = { nom: name, duree: duration, actif: true };
  totalSeconds = duration * 60;
  remainingSeconds = totalSeconds;
  updateDisplay(remainingSeconds, 'running');
  updateProgress();
  setButtons();

  timerInterval = setInterval(() => {
    if (remainingSeconds <= 1) {
      completeByTimeout();
      return;
    }
    remainingSeconds -= 1;
    updateDisplay(remainingSeconds, 'running');
    updateProgress();
  }, 1000);
}

function completeByTimeout() {
  clearInterval(timerInterval);
  timerInterval = null;
  currentTask.actif = false;
  remainingSeconds = 0;
  updateDisplay(0, 'done');
  updateProgress();
  setButtons();
  showToast(`Tâche : vous n'avez pas fini de ${currentTask.nom}`, 'error');
  saveTask(currentTask.nom, currentTask.duree, 'Non terminé');
}

function cancelTask() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  taskNameInput.value = '';
  taskDurationInput.value = '';
  resetState();
  showToast('Minuteur arrêté et données effacées.', 'error');
}

function resetTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  if (currentTask.nom && currentTask.duree > 0) {
    remainingSeconds = currentTask.duree * 60;
    totalSeconds = remainingSeconds;
    updateDisplay(remainingSeconds, 'paused');
    updateProgress();
    currentTask.actif = false;
    showToast('Minuteur réinitialisé.', 'success');
  } else {
    resetState();
    showToast('Minuteur remis à zéro.', 'success');
  }

  setButtons();
}

function finishTask() {
  if (!currentTask.nom || currentTask.duree <= 0) {
    showToast('Aucune tâche en cours à terminer.', 'error');
    return;
  }

  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  currentTask.actif = false;
  updateDisplay(0, 'done');
  updateProgress();
  setButtons();
  saveTask(currentTask.nom, currentTask.duree, 'Terminé');
}

function saveTask(nom, duree, etat) {
  fetch('action.php?action=enregistrer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ nom, duree, etat })
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        showToast(data.message, 'success');
      } else {
        showToast(data.message || 'Erreur lors de l\'enregistrement.', 'error');
      }
    })
    .catch(() => {
      showToast('Impossible de joindre le serveur.', 'error');
    });
}

function loadHistory() {
  fetch('action.php?action=historique')
    .then(response => response.json())
    .then(data => {
      if (!data.success) {
        throw new Error(data.message || 'Erreur de récupération');
      }
      renderHistory(data.data);
      openModal();
    })
    .catch(() => {
      showToast('Impossible de charger l\'historique.', 'error');
    });
}

function renderHistory(items) {
  if (!items.length) {
    historyBody.innerHTML = '<tr><td colspan="4" class="empty-state">Aucune tâche enregistrée pour le moment.</td></tr>';
    return;
  }

  historyBody.innerHTML = items.map(item => {
    const badgeClass = item.etat === 'Terminé' ? 'done' : 'undone';
    return `
      <tr>
        <td>${escapeHtml(item.nom)}</td>
        <td>${escapeHtml(item.duree)} min</td>
        <td><span class="badge ${badgeClass}">${escapeHtml(item.etat)}</span></td>
        <td>${escapeHtml(item.date_creation)}</td>
      </tr>
    `;
  }).join('');
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function openModal() {
  historyModal.classList.add('open');
  historyModal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  historyModal.classList.remove('open');
  historyModal.setAttribute('aria-hidden', 'true');
}

startButton.addEventListener('click', startTimer);
cancelButton.addEventListener('click', cancelTask);
resetButton.addEventListener('click', resetTimer);
finishButton.addEventListener('click', finishTask);
historyButton.addEventListener('click', loadHistory);
closeHistory.addEventListener('click', closeModal);
historyModal.addEventListener('click', (event) => {
  if (event.target === historyModal) {
    closeModal();
  }
});

setButtons();
