const socket = io();
const url = new URLSearchParams(window.location.search);
const debateId = url.get('id');
const username = url.get('username');
const password = url.get('password');

const msgInput = document.getElementById('msgInput');
const messagesDiv = document.getElementById('messages');
const chatForm = document.getElementById('chatForm');

socket.emit('joinDebate', { debateId, username, password });

socket.on('chatHistory', (msgs) => {
  msgs.forEach(addMessage);
});

socket.on('newMessage', addMessage);

socket.on('errorMessage', (err) => {
  alert(err);
  window.location.href = '/';
});

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (msgInput.value.trim()) {
    socket.emit('sendMessage', msgInput.value);
    msgInput.value = '';
  }
});

function addMessage(msg) {
  const p = document.createElement('p');
  p.textContent = `${msg.user}: ${msg.text}`;
  messagesDiv.appendChild(p);
}
