// Loading screen logic. Driven by messages from the main process via the preload bridge.
const statusEl = document.getElementById('status');
const detailEl = document.getElementById('detail');
const actionsEl = document.getElementById('actions');
const spinnerEl = document.getElementById('spinner');

function setState({ status, detail, showActions, spinning }) {
  if (status !== undefined) statusEl.textContent = status;
  if (detail !== undefined) detailEl.textContent = detail;
  if (showActions !== undefined) actionsEl.classList.toggle('show', showActions);
  if (spinning !== undefined) spinnerEl.style.display = spinning ? 'block' : 'none';
}

window.startup.onChecking(({ seconds }) => {
  setState({
    status: 'Connecting to the server…',
    detail: seconds > 0 ? `Still connecting (${seconds}s). Please wait.` : 'This can take up to a minute the first time after a quiet period.',
    showActions: false,
    spinning: true,
  });
});

window.startup.onSlow(({ seconds }) => {
  setState({
    status: 'The server is waking up…',
    detail: `This is taking longer than usual (${seconds}s). The server is starting after a quiet period. It will open automatically.`,
    showActions: false,
    spinning: true,
  });
});

window.startup.onFailed(({ seconds }) => {
  setState({
    status: 'Could not reach the server',
    detail: `The server did not respond after ${seconds} seconds. Check your internet connection, then try again. If it keeps failing, contact the office.`,
    showActions: true,
    spinning: false,
  });
});

window.startup.onReady(() => {
  setState({ status: 'Opening…', detail: '', showActions: false, spinning: true });
});

document.getElementById('retry').addEventListener('click', () => {
  setState({ status: 'Connecting to the server…', detail: 'Trying again.', showActions: false, spinning: true });
  window.startup.retry();
});
document.getElementById('quit').addEventListener('click', () => window.startup.quit());
