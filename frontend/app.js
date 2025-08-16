/**
 * Set your API base URL after deploying SAM.
 * Example: const API = "https://abc123.execute-api.eu-west-1.amazonaws.com";
 */
const API = "https://dtia69vttc.execute-api.eu-west-1.amazonaws.com";

const $ = (sel) => document.querySelector(sel);

async function listNotes() {
  const res = await fetch(`${API}/notes`);
  const data = await res.json();
  const container = $("#notes");
  container.innerHTML = "";
  data.forEach(n => {
    const div = document.createElement('div');
    div.className = 'note';
    div.innerHTML = `<strong>${n.title || '(untitled)'}</strong>
      <div class="meta">${new Date(n.createdAt).toLocaleString()}</div>
      <div>${(n.content || '').replace(/</g, '&lt;')}</div>
      <button data-id="${n.id}" class="del">Delete</button>`;
    container.appendChild(div);
  });

  document.querySelectorAll('.del').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id');
      await fetch(`${API}/notes/${id}`, { method: 'DELETE' });
      await listNotes();
    });
  });
}

async function addNote() {
  const title = $("#title").value.trim();
  const content = $("#content").value.trim();
  if (!title) {
    alert("Please enter a title");
    return;
  }
  await fetch(`${API}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content })
  });
  $("#title").value = "";
  $("#content").value = "";
  await listNotes();
}

$("#add").addEventListener('click', addNote);
$("#refresh").addEventListener('click', listNotes);
listNotes();
