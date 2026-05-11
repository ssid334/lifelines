(function () {
  let events = [];

  const form = document.getElementById('event-form');
  const dateInput = document.getElementById('event-date');
  const descInput = document.getElementById('event-description');
  const feelingsInput = document.getElementById('event-feelings');
  const scoreInput = document.getElementById('event-score');
  const scoreValue = document.getElementById('score-value');
  const eventList = document.getElementById('event-list');
  const eventCount = document.getElementById('event-count');

  const IMPORT_MARKER = 'lifeline-import';
  const importInput = document.createElement('input');
  importInput.type = 'file';
  importInput.accept = '.json';
  importInput.style.display = 'none';
  importInput.id = IMPORT_MARKER;
  document.body.appendChild(importInput);

  function init() {
    document.getElementById('event-date').valueAsDate = new Date();

    scoreInput.addEventListener('input', () => {
      scoreValue.textContent = scoreInput.value;
      scoreValue.style.color = Chart.scoreToColor(parseInt(scoreInput.value));
    });
    scoreValue.style.color = Chart.scoreToColor(0);

    form.addEventListener('submit', onAddEvent);

    eventList.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const li = btn.closest('[data-id]');
      if (!li) return;
      const id = li.dataset.id;

      if (btn.classList.contains('delete-btn')) {
        deleteEvent(id);
      } else if (btn.classList.contains('edit-btn')) {
        editEvent(id);
      }
    });

    importInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const imported = await Storage.importJSON(file);
        events = imported;
        Storage.save(events);
        render();
      } catch (err) {
        alert('Failed to import: ' + err.message);
      }
      importInput.value = '';
    });

    addToolbarButtons();
    addInfoModalHandlers();

    events = Storage.load();
    render();
    Chart.init('chart-canvas');
    drawChart();

    window.addEventListener('resize', () => drawChart());
  }

  function addToolbarButtons() {
    const section = document.getElementById('events-section');
    const h2 = section.querySelector('h2');

    const toolbar = document.createElement('span');
    toolbar.className = 'toolbar';

    const exportBtn = document.createElement('button');
    exportBtn.textContent = 'Export';
    exportBtn.type = 'button';
    exportBtn.className = 'toolbar-btn';
    exportBtn.addEventListener('click', () => Storage.exportJSON(events));
    toolbar.appendChild(exportBtn);

    const importBtn = document.createElement('button');
    importBtn.textContent = 'Import';
    importBtn.type = 'button';
    importBtn.className = 'toolbar-btn';
    importBtn.addEventListener('click', () => importInput.click());
    toolbar.appendChild(importBtn);

    h2.appendChild(toolbar);
  }

  function onAddEvent(e) {
    e.preventDefault();

    const date = dateInput.value;
    const description = descInput.value.trim();
    const feelings = feelingsInput.value.trim();
    const score = parseInt(scoreInput.value);

    if (!date || !description) return;

    const event = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      date,
      description,
      feelings,
      score
    };

    events.push(event);
    Storage.save(events);
    render();
    form.reset();
    dateInput.valueAsDate = new Date();
    scoreInput.value = 0;
    scoreValue.textContent = '0';
    scoreValue.style.color = Chart.scoreToColor(0);
    descInput.focus();
  }

  function deleteEvent(id) {
    events = events.filter(e => e.id !== id);
    Storage.save(events);
    render();
  }

  function editEvent(id) {
    const event = events.find(e => e.id === id);
    if (!event) return;

    dateInput.value = event.date;
    descInput.value = event.description;
    feelingsInput.value = event.feelings || '';
    scoreInput.value = event.score;
    scoreValue.textContent = event.score;
    scoreValue.style.color = Chart.scoreToColor(event.score);

    events = events.filter(e => e.id !== id);
    Storage.save(events);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function render() {
    const sorted = [...events].sort((a, b) => new Date(b.date) - new Date(a.date));

    eventCount.textContent = `(${sorted.length})`;

    if (sorted.length === 0) {
      eventList.innerHTML = '<li class="empty-state">No events yet. Start adding your life moments above!</li>';
      drawChart();
      return;
    }

    eventList.innerHTML = sorted.map(e => {
      const color = Chart.scoreToColor(e.score);
      const dateStr = new Date(e.date).toLocaleDateString('en-GB', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      return `
        <li class="event-item" data-id="${e.id}">
          <div class="event-score-badge" style="background: ${color}; color: #fff;">
            ${e.score > 0 ? '+' : ''}${e.score}
          </div>
          <div class="event-body">
            <div class="event-date">${dateStr}</div>
            <div class="event-description">${escapeHtml(e.description)}</div>
            ${e.feelings ? `<div class="event-feelings">"${escapeHtml(e.feelings)}"</div>` : ''}
          </div>
          <div class="event-actions">
            <button class="edit-btn" title="Edit">Edit</button>
            <button class="delete-btn" title="Delete">Delete</button>
          </div>
        </li>
      `;
    }).join('');

    drawChart();
  }

  function drawChart() {
    if (Chart.canvas) {
      Chart.draw(events);
    }
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function addInfoModalHandlers() {
    const btn = document.getElementById('info-btn');
    const modal = document.getElementById('info-modal');
    const closeBtn = document.getElementById('modal-close');
    const gotIt = document.getElementById('modal-gotit');

    function show() { modal.style.display = 'flex'; }
    function hide() { modal.style.display = 'none'; }

    btn.addEventListener('click', show);
    closeBtn.addEventListener('click', hide);
    gotIt.addEventListener('click', hide);
    modal.addEventListener('click', (e) => { if (e.target === modal) hide(); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
