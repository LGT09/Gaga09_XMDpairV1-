
async function getJSON(url, opts={}) {
  const res = await fetch(url, { headers:{'Content-Type':'application/json'}, ...opts });
  return res.json();
}

document.getElementById('showQR').onclick = async () => {
  const out = await getJSON('/api/qr');
  if (out.ok) document.getElementById('qr').src = out.dataURL;
  else alert(out.message || 'QR not ready yet. Keep this page open.');
};

document.getElementById('getSession').onclick = async () => {
  const out = await getJSON('/api/getsession');
  if (out.ok) {
    document.getElementById('session').value = out.session;
    alert('Session exported (base64). Keep it secret!');
  } else alert(out.error || 'Failed to export session');
};

document.getElementById('setSession').onclick = async () => {
  const session = document.getElementById('session').value.trim();
  if (!session) return alert('Paste a base64 session first');
  const out = await getJSON('/api/setsession', { method:'POST', body: JSON.stringify({ session }) });
  if (out.ok) alert('Session imported. Restart the bot.');
  else alert(out.error || 'Failed to import session');
};

document.getElementById('saveOwners').onclick = async () => {
  const owners = document.getElementById('owners').value.trim();
  const out = await getJSON('/api/owners', { method:'POST', body: JSON.stringify({ owners }) });
  if (out.ok) alert('Owners saved');
};

document.getElementById('deployBtn').onclick = async () => {
  const platform = document.getElementById('platform').value;
  const repo = document.getElementById('repo').value;
  const out = await getJSON('/api/deploy', { method:'POST', body: JSON.stringify({ platform, repo }) });
  document.getElementById('deployOut').textContent = JSON.stringify(out, null, 2);
};
