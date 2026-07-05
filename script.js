(function(){
  const STORAGE_KEY = 'board_notes_v1';
  let notes = [];
  let filter = 'open';

  const board = document.getElementById('noteBoard');
  const countEl = document.getElementById('boardCount');
  const taskInput = document.getElementById('taskInput');
  const rushInput = document.getElementById('rushInput');
  const dueDateInput = document.getElementById('dueDateInput');
  const dueTimeInput = document.getElementById('dueTimeInput');
  const pinBtn = document.getElementById('pinBtn');

  function uid(){ return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }

  // Uses browser localStorage so the board persists between visits.
  // If you're running this inside claude.ai artifacts, swap this for
  // window.storage.get/set instead (see comments below).
  function loadNotes(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      notes = raw ? JSON.parse(raw) : [];
    }catch(e){
      notes = [];
    }
    render();
  }

  function saveNotes(){
    try{
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }catch(e){
      console.error('Could not save notes', e);
    }
  }

  function fmtDue(dateStr, timeStr){
    const dt = new Date(dateStr + 'T' + (timeStr || '00:00'));
    const now = new Date();
    const dayOnlyDiff = Math.round(
      (new Date(dateStr + 'T00:00:00') - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000
    );
    const dateLabel = dt.toLocaleDateString(undefined, { month:'short', day:'numeric' });
    const timeLabel = timeStr ? dt.toLocaleTimeString(undefined, { hour:'numeric', minute:'2-digit' }) : null;
    const overdue = dt < now;

    let dayWord;
    if(dayOnlyDiff === 0) dayWord = 'today';
    else if(dayOnlyDiff === 1) dayWord = 'tomorrow';
    else if(dayOnlyDiff === -1) dayWord = 'yesterday';
    else dayWord = dateLabel;

    let text = overdue ? 'was due ' : 'due ';
    text += dayWord;
    if(timeLabel) text += ' at ' + timeLabel;
    return { text, overdue };
  }

  function escapeHtml(str){
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function render(){
    let visible = notes.filter(n => {
      if(filter === 'open') return !n.done;
      if(filter === 'done') return n.done;
      return true;
    });

    visible = visible.slice().sort((a,b) => {
      if(a.done !== b.done) return a.done ? 1 : -1;
      if(a.rush !== b.rush) return a.rush ? -1 : 1;
      return b.created - a.created;
    });

    const openCount = notes.filter(n => !n.done).length;
    countEl.textContent = openCount + ' open';

    if(visible.length === 0){
      board.innerHTML = '<div class="empty"><span class="big">Board\'s clear!</span>Pin a note above to get started.</div>';
      return;
    }

    board.innerHTML = visible.map(n => {
      const dueInfo = (n.due && n.dueTime !== undefined) ? fmtDue(n.due, n.dueTime) : (n.due ? fmtDue(n.due, '') : null);
      return `
        <div class="note ${n.rush ? 'rush' : ''} ${n.done ? 'done' : ''}" data-id="${n.id}">
          <div class="pin"></div>
          <div class="note-actions">
            <button class="check-btn" data-action="toggle" aria-label="${n.done ? 'Mark not done' : 'Mark done'}">✓</button>
            <button class="void-btn" data-action="delete" aria-label="Remove note">✕</button>
          </div>
          <div class="note-text">${escapeHtml(n.text)}</div>
          <div class="note-meta">
            ${n.rush && !n.done ? '<span class="tag-rush">URGENT</span>' : ''}
            ${dueInfo ? `<span class="tag-due ${dueInfo.overdue && !n.done ? 'overdue' : ''}">${dueInfo.text}</span>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  function addNote(){
    const text = taskInput.value.trim();
    if(!text) return;
    notes.push({
      id: uid(),
      text,
      rush: rushInput.checked,
      due: dueDateInput.value || null,
      dueTime: dueDateInput.value ? (dueTimeInput.value || '') : undefined,
      done: false,
      created: Date.now()
    });
    taskInput.value = '';
    rushInput.checked = false;
    dueDateInput.value = '';
    dueTimeInput.value = '';
    render();
    saveNotes();
    taskInput.focus();
  }

  function toggleNote(id){
    const n = notes.find(x => x.id === id);
    if(!n) return;
    n.done = !n.done;
    render();
    const el = board.querySelector(`[data-id="${id}"]`);
    if(el) el.classList.add('stamp-anim');
    saveNotes();
  }

  function deleteNote(id){
    notes = notes.filter(x => x.id !== id);
    render();
    saveNotes();
  }

  pinBtn.addEventListener('click', addNote);
  taskInput.addEventListener('keydown', e => { if(e.key === 'Enter') addNote(); });

  board.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if(!btn) return;
    const noteEl = btn.closest('.note');
    if(!noteEl) return;
    const id = noteEl.getAttribute('data-id');
    if(btn.dataset.action === 'toggle') toggleNote(id);
    if(btn.dataset.action === 'delete') deleteNote(id);
  });

  document.querySelectorAll('.filter-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filter = btn.dataset.filter;
      render();
    });
  });

  loadNotes();
})();
