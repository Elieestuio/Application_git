const form = document.getElementById('createForm');
const debateList = document.getElementById('debateList');

async function loadDebates() {
  debateList.innerHTML = '';
  const res = await fetch('/api/debates');
  const debates = await res.json();
  debates.forEach(d => {
    const li = document.createElement('li');
    li.textContent = d.sujet;
    li.style.cursor = 'pointer';
    li.onclick = () => {
      const username = prompt('Votre pseudo ?');
      if (username) {
        window.location.href = `/chat.html?id=${d.id}&username=${encodeURIComponent(username)}`;
      }
    };
    debateList.appendChild(li);
  });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const sujet = document.getElementById('sujet').value.trim();
  const username = document.getElementById('username').value.trim();
  if (!sujet || !username) return;

  const res = await fetch('/api/debates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sujet })
  });
  const data = await res.json();
  window.location.href = `/chat.html?id=${data.id}&username=${encodeURIComponent(username)}`;
});

loadDebates();
