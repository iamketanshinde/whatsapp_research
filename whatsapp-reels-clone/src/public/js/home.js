let token = localStorage.getItem('wa_token') || null;
let currentUser = JSON.parse(localStorage.getItem('wa_user') || 'null');
let contacts = [];
let activeContact = null;
let activeConversationId = null;
let currentSidebarTab = 'chats';
let socket = null;

document.addEventListener('DOMContentLoaded', () => {
  if (token && currentUser) {
    initApp();
  } else {
    showAuthOverlay();
  }
});




window.showSection = function (section) {
  const chatsSection = document.getElementById("chats-section");
  const reelsSection = document.getElementById("reels-section");
  const postReelSection = document.getElementById("post-reel-section");

  if (chatsSection) chatsSection.style.display = "none";
  if (reelsSection) reelsSection.style.display = "none";
  if (postReelSection) postReelSection.style.display = "none";

  if (section === "chats" && chatsSection) {
    chatsSection.style.display = "block";
  }

  if (section === "reels" && reelsSection) {
    reelsSection.style.display = "block";
  }

  if (section === "post-reel" && postReelSection) {
    postReelSection.style.display = "block";
  }
};




function showAuthOverlay() {
  document.getElementById('auth-overlay').classList.remove('hidden');
  document.getElementById('app-container').classList.add('hidden');
  renderQR();
}

function initApp() {
  document.getElementById('auth-overlay').classList.add('hidden');
  document.getElementById('app-container').classList.remove('hidden');

  if (currentUser) {
    const initials = (currentUser.name || currentUser.username || 'U').charAt(0).toUpperCase();
    document.getElementById('rail-user-avatar').textContent = initials;
    document.getElementById('sidebar-my-avatar').textContent = initials;
  }

  initSocket();
  fetchContacts();
}

function initSocket() {
  if (socket) return;
  socket = io();

  socket.on('connect', () => {
    if (currentUser && currentUser._id) {
      socket.emit('user:setup', currentUser._id);
    }
  });

  socket.on('message:receive', (message) => {
    if (activeConversationId && message.conversation === activeConversationId) {
      appendMessageToUI(message);
      scrollToBottom();
    }
  });
}

function renderQR() {
  try {
    const canvas = document.getElementById('whatsapp-qr-canvas');
    if (canvas && window.QRious) {
      new QRious({
        element: canvas,
        value: 'WA_CLONE_LOGIN_' + Date.now(),
        size: 200
      });
    }
  } catch (e) {
    console.error('QR render error:', e);
  }
}

function switchLoginView(view) {
  document.getElementById('login-qr-section').classList.add('hidden');
  document.getElementById('login-phone-section').classList.add('hidden');
  document.getElementById('login-register-section').classList.add('hidden');

  if (view === 'qr') {
    document.getElementById('login-qr-section').classList.remove('hidden');
    renderQR();
  } else if (view === 'phone') {
    document.getElementById('login-phone-section').classList.remove('hidden');
  } else if (view === 'register') {
    document.getElementById('login-register-section').classList.remove('hidden');
  }
}

function simulateQRScan() {
  alert('QR simulation: Please use Register or Phone/Password login if database users are not pre-synced, or ensure backend mock auth is enabled.');
}

async function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('reg-username').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const password = document.getElementById('reg-password').value.trim();

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, username: phone, phone, password })
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.message || 'Registration failed');

    token = data.token;
    currentUser = data.user;
    localStorage.setItem('wa_token', token);
    localStorage.setItem('wa_user', JSON.stringify(currentUser));

    initApp();
  } catch (err) {
    alert(err.message);
  }
}

async function requestOtp(event) {
  event.preventDefault();
  const phone = document.getElementById('auth-phone').value.trim();

  // For standard login flow simulation via password or phone check
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, username: phone, password: 'defaultpassword123' })
    });
    const data = await res.json();

    if (!res.ok) {
      // If user doesn't exist, prompt registration
      alert('Account not found with this number. Please register first.');
      switchLoginView('register');
      return;
    }

    token = data.token;
    currentUser = data.user;
    localStorage.setItem('wa_token', token);
    localStorage.setItem('wa_user', JSON.stringify(currentUser));

    initApp();
  } catch (err) {
    alert('Login error: ' + err.message);
  }
}

function verifyOtp(event) {
  event.preventDefault();
  initApp();
}

function logout() {
  localStorage.removeItem('wa_token');
  localStorage.removeItem('wa_user');
  window.location.reload();
}

async function fetchContacts() {
  const container = document.getElementById('sidebar-content-area');
  try {
    const res = await fetch('/api/users', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to load users');

    contacts = Array.isArray(data) ? data : [];
    if (currentSidebarTab === 'chats') {
      filterContacts();
    }
  } catch (error) {
    console.error('Fetch users error:', error);
    container.innerHTML = `<p style="padding:18px;color:var(--text-secondary);">Unable to load users. Please refresh the page.</p>`;
  }
}

function renderChatsList(list) {
  const container = document.getElementById('sidebar-content-area');
  container.innerHTML = '';

  if (!list.length) {
    container.innerHTML = `<p style="padding:18px;color:var(--text-secondary);font-size:0.85rem;">No matching users found.</p>`;
    return;
  }

  list.forEach((user) => {
    const displayName = user.name || user.username || 'Unknown User';
    const item = document.createElement('div');
    item.className = 'contact-item' + (activeContact?._id === user._id ? ' active' : '');

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = displayName.charAt(0).toUpperCase();

    const info = document.createElement('div');
    info.className = 'contact-info';

    const heading = document.createElement('h4');
    heading.textContent = displayName;

    const subtitle = document.createElement('p');
    subtitle.textContent = user.about || ('@' + user.username);

    info.appendChild(heading);
    info.appendChild(subtitle);
    item.appendChild(avatar);
    item.appendChild(info);

    item.addEventListener('click', () => selectContact(user));
    container.appendChild(item);
  });
}

function filterContacts() {
  const input = document.getElementById('contact-search');
  const query = (input?.value || '').trim().toLowerCase();
  if (currentSidebarTab !== 'chats') return;

  const filteredContacts = contacts.filter((user) => {
    const name = (user.name || '').toLowerCase();
    const username = (user.username || '').toLowerCase();
    return name.includes(query) || username.includes(query);
  });

  renderChatsList(filteredContacts);
}

async function selectContact(user) {
  try {
    activeContact = user;
    activeConversationId = null;

    document.getElementById('chat-empty-state').classList.add('hidden');
    document.getElementById('active-chat-container').classList.remove('hidden');

    const displayName = user.name || user.username || 'Unknown User';
    document.getElementById('active-chat-name').textContent = displayName;
    document.getElementById('active-chat-avatar').textContent = displayName.charAt(0).toUpperCase();
    document.getElementById('active-chat-status').textContent = user.isOnline ? 'online' : 'offline';

    filterContacts();

    const messagesContainer = document.getElementById('messages-container');
    messagesContainer.innerHTML = `<p style="text-align:center;padding:20px;color:var(--text-secondary);">Loading messages...</p>`;

    const res = await fetch('/api/chat/conversation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ recipientId: user._id })
    });

    const conversation = await res.json();
    if (!res.ok || !conversation._id) throw new Error(conversation.message || 'Unable to open conversation');

    activeConversationId = conversation._id;
    if (socket) socket.emit('chat:join', activeConversationId);

    const msgRes = await fetch(`/api/chat/${activeConversationId}/messages`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const messages = await msgRes.json();
    if (!msgRes.ok) throw new Error(messages.message || 'Unable to load messages');

    messagesContainer.innerHTML = '';
    if (Array.isArray(messages)) {
      messages.forEach((msg) => appendMessageToUI(msg));
    }
    scrollToBottom();
  } catch (error) {
    console.error('Open chat error:', error);
  }
}

function appendMessageToUI(msg) {
  const container = document.getElementById('messages-container');
  const div = document.createElement('div');
  const isMe = msg.sender === currentUser._id || msg.sender?._id === currentUser._id;
  div.className = `message ${isMe ? 'sent' : 'received'}`;
  div.textContent = msg.text || msg.content || '';
  container.appendChild(div);
}

function scrollToBottom() {
  const container = document.getElementById('messages-container');
  container.scrollTop = container.scrollHeight;
}

async function sendMessage(event) {
  event.preventDefault();
  const input = document.getElementById('message-input');
  const text = input.value.trim();
  if (!text || !activeConversationId) return;

  try {
    const res = await fetch(`/api/chat/${activeConversationId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ text })
    });
    const data = await res.json();
    if (res.ok) {
      appendMessageToUI(data);
      input.value = '';
      scrollToBottom();
    }
  } catch (e) {
    console.error('Send message error:', e);
  }
}

function switchSidebarTab(tab) {
  currentSidebarTab = tab;
  document.querySelectorAll('.nav-rail-btn').forEach(b => b.classList.remove('active'));
  const activeBtn = document.getElementById(`rail-${tab}`);
  if (activeBtn) activeBtn.classList.add('active');
  if (tab === 'chats') filterContacts();
}

function switchMainView(view) {
  document.getElementById('view-chats').classList.add('hidden');
  document.getElementById('view-reels').classList.add('hidden');
  document.getElementById('view-profile').classList.add('hidden');

  if (view === 'chats') document.getElementById('view-chats').classList.remove('hidden');
  if (view === 'reels') document.getElementById('view-reels').classList.remove('hidden');
  if (view === 'profile') document.getElementById('view-profile').classList.remove('hidden');
}

function openProfilePage() {
  switchMainView('profile');
  if (currentUser) {
    document.getElementById('profile-page-name').value = currentUser.name || '';
    document.getElementById('profile-page-phone').value = currentUser.phone || currentUser.username || '';
  }
}

function openUploadModal() {
  document.getElementById('upload-modal').classList.remove('hidden');
}

function closeUploadModal() {
  document.getElementById('upload-modal').classList.add('hidden');
}