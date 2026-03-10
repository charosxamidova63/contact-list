const COLORS = [
    '#e05c3a','#3a8fd9','#9b59b6','#27ae60','#e67e22',
    '#e91e8c','#00bcd4','#f39c12','#2ecc71','#e74c3c'
  ];

  let contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
  let trash    = JSON.parse(localStorage.getItem('trash')    || '[]');
  let currentTab = 'contacts';

  function save() {
    localStorage.setItem('contacts', JSON.stringify(contacts));
    localStorage.setItem('trash',    JSON.stringify(trash));
  }

  function colorFor(name) {
    let hash = 0;
    for (let c of name) hash = c.charCodeAt(0) + ((hash << 5) - hash);
    return COLORS[Math.abs(hash) % COLORS.length];
  }

  function initials(name) {
    return name.split(' ').map(w => w[0]?.toUpperCase()).slice(0,2).join('');
  }

  function addContact() {
    const name  = document.getElementById('inputName').value.trim();
    const phone = document.getElementById('inputPhone').value.trim();
    if (!name)  { toast('❗ Ism kiriting!'); return; }
    if (!phone) { toast('❗ Telefon raqamini kiriting!'); return; }

    contacts.push({ id: Date.now(), name, phone });
    save();
    document.getElementById('inputName').value  = '';
    document.getElementById('inputPhone').value = '';
    renderContacts();
    toast('✅ Kontakt qo\'shildi: ' + name);
  }

  function moveToTrash(id) {
    const idx = contacts.findIndex(c => c.id === id);
    if (idx === -1) return;
    trash.push(contacts.splice(idx, 1)[0]);
    save();
    renderContacts();
    renderTrash();
    toast('🗑️ Kontakt axlatga ko\'chirildi');
  }

  function restoreContact(id) {
    const idx = trash.findIndex(c => c.id === id);
    if (idx === -1) return;
    contacts.push(trash.splice(idx, 1)[0]);
    save();
    renderContacts();
    renderTrash();
    toast('♻️ Kontakt tiklandi');
  }

  function deleteForever(id) {
    trash = trash.filter(c => c.id !== id);
    save();
    renderTrash();
    toast('🗑️ Butunlay o\'chirildi');
  }

  function clearTrash() {
    if (!trash.length) { toast('Axlat qutig\'i bo\'sh!'); return; }
    trash = [];
    save();
    renderTrash();
    toast('🧹 Axlat tozalandi');
  }

  function renderContacts() {
    const q    = document.getElementById('searchInput').value.toLowerCase();
    const list = document.getElementById('contacts-list');
    const data = contacts.filter(c =>
      c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );

    document.getElementById('badge-contacts').textContent = contacts.length;
    document.getElementById('contact-count').textContent =
      contacts.length + ' ta kontakt saqlangan';

    if (!data.length) {
      list.innerHTML = `<div class="empty">
        <div class="emoji">${q ? '🔍' : '👥'}</div>
        <p>${q ? 'Hech narsa topilmadi' : 'Kontaktlar yo\'q'}</p>
        <small>${q ? '"'+q+'" bo\'yicha natija yo\'q' : 'Yuqoridan yangi kontakt qo\'shing'}</small>
      </div>`;
      return;
    }

    list.innerHTML = data.map(c => `
      <div class="contact-card" id="card-${c.id}">
        <div class="avatar" style="background:${colorFor(c.name)}">${initials(c.name)}</div>
        <div class="contact-info">
          <div class="contact-name">${c.name}</div>
          <div class="contact-phone">${c.phone}</div>
        </div>
        <div class="contact-actions">
          <button class="action-btn trash" title="Axlatga tashlash" onclick="moveToTrash(${c.id})">🗑️</button>
        </div>
      </div>
    `).join('');
  }

  function renderTrash() {
    const list = document.getElementById('trash-list');
    document.getElementById('badge-trash').textContent = trash.length;

    if (!trash.length) {
      list.innerHTML = `<div class="empty">
        <div class="emoji">✨</div>
        <p>Axlat qutig'i bo'sh</p>
        <small>O'chirilgan kontaktlar bu yerda saqlanadi</small>
      </div>`;
      return;
    }

    list.innerHTML = trash.map(c => `
      <div class="contact-card trashed">
        <div class="avatar" style="background:${colorFor(c.name)};opacity:0.7">${initials(c.name)}</div>
        <div class="contact-info">
          <div class="contact-name">${c.name}</div>
          <div class="contact-phone">${c.phone}</div>
        </div>
        <div class="contact-actions">
          <button class="action-btn restore" title="Tiklash" onclick="restoreContact(${c.id})">♻️</button>
          <button class="action-btn delete" title="Butunlay o'chirish" onclick="deleteForever(${c.id})">❌</button>
        </div>
      </div>
    `).join('');
  }

  function switchTab(tab) {
    currentTab = tab;
    document.getElementById('tab-contacts').classList.toggle('active', tab === 'contacts');
    document.getElementById('tab-trash').classList.toggle('active',    tab === 'trash');
    document.getElementById('contacts-section').classList.toggle('hidden', tab !== 'contacts');
    document.getElementById('trash-section').classList.toggle('hidden',    tab !== 'trash');
    document.getElementById('form-section').classList.toggle('hidden',     tab !== 'contacts');
    document.getElementById('search-section').classList.toggle('hidden',   tab !== 'contacts');
    if (tab === 'trash') renderTrash();
  }

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    document.getElementById('toastContainer').appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }

  // Theme toggle
  document.getElementById('themeBtn').addEventListener('click', () => {
    const html = document.documentElement;
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', html.dataset.theme);
  });

  // Enter key support
  document.getElementById('inputPhone').addEventListener('keydown', e => {
    if (e.key === 'Enter') addContact();
  });
  document.getElementById('inputName').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('inputPhone').focus();
  });

  // Init
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.dataset.theme = savedTheme;
  renderContacts();