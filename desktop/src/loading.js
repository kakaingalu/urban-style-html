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
    status: 'Starting your local POS…',
    detail: seconds > 0 ? `Starting the local API (${seconds}s).` : 'Preparing your desktop workspace.',
    showActions: false,
    spinning: true,
  });
});

window.startup.onSlow(({ seconds }) => {
  setState({
    status: 'The local service is taking longer…',
    detail: `Still starting after ${seconds} seconds. The first start can take a little longer.`,
    showActions: false,
    spinning: true,
  });
});

window.startup.onFailed(({ seconds, detail }) => {
  setState({
    status: 'Could not start the local POS',
    detail: detail || `The API did not respond after ${seconds} seconds. Check the setup file and try again.`,
    showActions: true,
    spinning: false,
  });
});

window.startup.onReady(() => {
  setState({ status: 'Opening Urban Style POS…', detail: '', showActions: false, spinning: true });
});

document.getElementById('retry').addEventListener('click', () => {
  setState({ status: 'Starting your local POS…', detail: 'Trying again.', showActions: false, spinning: true });
  window.startup.retry();
});
document.getElementById('quit').addEventListener('click', () => window.startup.quit());
