// ─── STATE ────────────────────────────────────────────────────────────────────
const STORAGE_KEY = 'pe_roadmap_v2';
let currentPhase = 0;
const totalPhases = 5;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { phase: 0, checked: {} };
  } catch { return { phase: 0, checked: {} }; }
}

function saveState(checked) {
  const state = loadState();
  state.checked = checked;
  state.phase = currentPhase;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const state = loadState();
  currentPhase = state.phase || 0;

  // Restore checkboxes
  document.querySelectorAll('.check-input').forEach(cb => {
    if (state.checked && state.checked[cb.id]) cb.checked = true;
    updateSkillItem(cb);
    cb.addEventListener('change', () => {
      updateSkillItem(cb);
      const checked = {};
      document.querySelectorAll('.check-input').forEach(c => { if (c.checked) checked[c.id] = true; });
      saveState(checked);
      updateGlobalProgress();
      if (cb.checked) showToast('✅ Compétence marquée comme acquise !');
    });
  });

  setPhase(currentPhase, false);
  updateGlobalProgress();
});

// ─── PHASE NAVIGATION ─────────────────────────────────────────────────────────
function setPhase(i, animate = true) {
  currentPhase = i;

  document.querySelectorAll('.phase-card').forEach((c, j) => {
    c.classList.toggle('active', i === j);
  });
  document.querySelectorAll('.ph-btn').forEach((b, j) => {
    b.classList.toggle('active', i === j);
  });
  document.querySelectorAll('.tl-seg').forEach((s, j) => {
    s.classList.toggle('active', i === j);
  });

  // Prev / Next buttons
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  if (prevBtn) prevBtn.disabled = i === 0;
  if (nextBtn) nextBtn.disabled = i === totalPhases - 1;

  if (animate) window.scrollTo({ top: 0, behavior: 'smooth' });

  const state = loadState();
  state.phase = i;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function prevPhase() { if (currentPhase > 0) setPhase(currentPhase - 1); }
function nextPhase() { if (currentPhase < totalPhases - 1) setPhase(currentPhase + 1); }

// ─── PROGRESS ─────────────────────────────────────────────────────────────────
function updateGlobalProgress() {
  const all = document.querySelectorAll('.check-input');
  const done = document.querySelectorAll('.check-input:checked');
  const pct = all.length ? Math.round((done.length / all.length) * 100) : 0;

  const fill = document.getElementById('progress-fill');
  const pctEl = document.getElementById('progress-pct');
  const countEl = document.getElementById('progress-count');

  if (fill) fill.style.width = pct + '%';
  if (pctEl) pctEl.textContent = pct + '%';
  if (countEl) countEl.textContent = done.length + '/' + all.length + ' compétences';
}

// ─── SKILL ITEM VISUAL ────────────────────────────────────────────────────────
function updateSkillItem(cb) {
  const item = cb.closest('.skill-item');
  if (!item) return;
  if (cb.checked) {
    item.style.borderColor = 'rgba(52,211,153,0.4)';
    item.style.background = 'rgba(52,211,153,0.04)';
  } else {
    item.style.borderColor = '';
    item.style.background = '';
  }
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}
