const chats = [
  {
    id: 'family',
    name: 'Family Group',
    status: 'Active now',
    avatar: 'F',
    unread: 2,
    messages: [
      { sender: 'them', text: 'Dinner is at 7 tonight. Bring the dessert.', time: '18:02', status: 'read' },
      { sender: 'me', text: 'On my way! I will send you a picture of the cake.', time: '18:04', status: 'delivered' }
    ]
  },
  {
    id: 'besties',
    name: 'Besties',
    status: 'Typing...',
    avatar: 'B',
    unread: 4,
    messages: [
      { sender: 'them', text: 'Check this cool GIF 😎', time: '17:50', status: 'read' }
    ]
  },
  {
    id: 'work',
    name: 'Work Updates',
    status: 'Last seen 2m ago',
    avatar: 'W',
    unread: 0,
    messages: [
      { sender: 'them', text: 'Here is the project file. Review it when you can.', time: '16:22', status: 'read' }
    ]
  }
];

const chatListEl = document.getElementById('chatList');
const chatBodyEl = document.getElementById('chatBody');
const activeChatNameEl = document.getElementById('activeChatName');
const activeChatStatusEl = document.getElementById('activeChatStatus');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const attachmentInput = document.getElementById('attachmentInput');
const emojiButton = document.getElementById('emojiButton');
const chatSearch = document.getElementById('chatSearch');

let activeChatId = null;
let storedData = JSON.parse(localStorage.getItem('whatsappCloneData') || 'null');

if (storedData && storedData.chats) {
  storedData.chats.forEach(storedChat => {
    const chat = chats.find(c => c.id === storedChat.id);
    if (chat) {
      chat.messages = storedChat.messages;
      chat.unread = storedChat.unread;
      chat.status = storedChat.status;
    }
  });
}

function saveData() {
  localStorage.setItem('whatsappCloneData', JSON.stringify({ chats }));
}

function formatSnippet(message) {
  if (!message) return '';
  if (message.type === 'image') return '📷 Photo attached';
  if (message.type === 'video') return '🎬 Video attached';
  return message.text.substring(0, 40);
}

function renderChatList(filter = '') {
  chatListEl.innerHTML = '';
  const filtered = chats.filter(chat => chat.name.toLowerCase().includes(filter.toLowerCase()));
  filtered.forEach(chat => {
    const card = document.createElement('article');
    card.className = 'chat-card' + (chat.id === activeChatId ? ' active' : '');
    card.innerHTML = `
      <div class="avatar small">${chat.avatar}</div>
      <div class="chat-meta">
        <div class="chat-title-row">
          <span class="chat-title">${chat.name}</span>
          <span class="chat-time">${chat.messages.slice(-1)[0]?.time || '...'} </span>
        </div>
        <div class="chat-snippet">${formatSnippet(chat.messages.slice(-1)[0])}</div>
      </div>
      <span class="unread-badge">${chat.unread || ''}</span>
    `;

    if (!chat.unread) {
      card.querySelector('.unread-badge').style.opacity = '0';
    }

    card.addEventListener('click', () => setActiveChat(chat.id));
    chatListEl.appendChild(card);
  });
}

function createMessageBubble(message) {
  const row = document.createElement('div');
  row.className = 'message-row ' + (message.sender === 'me' ? 'outgoing' : 'incoming');

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';

  if (message.type === 'image' || message.type === 'video') {
    const media = document.createElement(message.type === 'image' ? 'img' : 'video');
    media.src = message.src;
    if (message.type === 'video') media.controls = true;
    bubble.appendChild(media);
    if (message.text) {
      const text = document.createElement('p');
      text.className = 'message-text';
      text.textContent = message.text;
      bubble.appendChild(text);
    }
  } else {
    const text = document.createElement('p');
    text.className = 'message-text';
    text.textContent = message.text;
    bubble.appendChild(text);
  }

  const meta = document.createElement('div');
  meta.className = 'message-meta';
  meta.innerHTML = `<span>${message.time}</span><span class="message-status">${renderStatus(message.status)}</span>`;
  bubble.appendChild(meta);

  row.appendChild(bubble);
  return row;
}

function renderStatus(status) {
  if (status === 'read') return '✔✔';
  if (status === 'delivered') return '✔';
  return '⏳';
}

function renderActiveChat() {
  const chat = chats.find(c => c.id === activeChatId);
  if (!chat) return;
  activeChatNameEl.textContent = chat.name;
  activeChatStatusEl.textContent = chat.status;
  chatBodyEl.innerHTML = '';
  chat.messages.forEach(message => chatBodyEl.appendChild(createMessageBubble(message)));
  chatBodyEl.scrollTop = chatBodyEl.scrollHeight;
}

function setActiveChat(id) {
  activeChatId = id;
  const chat = chats.find(c => c.id === id);
  if (!chat) return;
  chat.unread = 0;
  renderChatList(chatSearch.value);
  renderActiveChat();
}

function appendMessage(message) {
  const chat = chats.find(c => c.id === activeChatId);
  if (!chat) return;
  chat.messages.push(message);
  if (!message.sender || message.sender === 'me') {
    chat.status = 'Typing...';
  }
  chat.unread = 0;
  saveData();
  renderChatList(chatSearch.value);
  renderActiveChat();
  messageInput.value = '';
  sendButton.textContent = '➤';
  sendButton.classList.remove('active');

  if (message.sender === 'me') {
    simulateReply();
  }
}

function simulateReply() {
  const chat = chats.find(c => c.id === activeChatId);
  if (!chat) return;
  chat.status = 'Typing...';
  renderActiveChat();
  setTimeout(() => {
    const responses = [
      'Sounds great 👍',
      'I will check that and reply soon.',
      'Perfect, sending it now! 😊',
      'Got it, thanks!',
      'That looks amazing!' 
    ];
    const replyText = responses[Math.floor(Math.random() * responses.length)];
    const message = {
      sender: 'them',
      text: replyText,
      time: messageTime(),
      status: 'read'
    };
    chat.messages.push(message);
    chat.status = 'Active now';
    saveData();
    renderChatList(chatSearch.value);
    renderActiveChat();
  }, 1200);
}

function messageTime() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

sendButton.addEventListener('click', () => {
  const text = messageInput.value.trim();
  if (!text && !attachmentInput.files.length) return;
  if (!activeChatId) {
    alert('Select a chat before sending.');
    return;
  }

  if (attachmentInput.files.length) {
    const file = attachmentInput.files[0];
    const reader = new FileReader();
    reader.onload = event => {
      const type = file.type.startsWith('video/') ? 'video' : 'image';
      appendMessage({ sender: 'me', text, time: messageTime(), status: 'delivered', type, src: event.target.result });
      attachmentInput.value = '';
    };
    reader.readAsDataURL(file);
  } else {
    appendMessage({ sender: 'me', text, time: messageTime(), status: 'delivered' });
  }
});

messageInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendButton.click();
  }
});

attachmentInput.addEventListener('change', () => {
  if (!attachmentInput.files.length) return;
  const file = attachmentInput.files[0];
  sendButton.classList.add('active');
  sendButton.textContent = file.type.startsWith('video/') ? '🎬' : '📷';
});

attachmentInput.addEventListener('blur', () => {
  sendButton.textContent = '➤';
});

emojiButton.addEventListener('click', () => {
  const emoji = '😊';
  messageInput.value += emoji;
  messageInput.focus();
});

chatSearch.addEventListener('input', () => renderChatList(chatSearch.value));

window.addEventListener('DOMContentLoaded', () => {
  renderChatList();
  if (chats.length) setActiveChat(chats[0].id);
});
