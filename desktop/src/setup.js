const pathEl = document.getElementById('configPath');
const issuesEl = document.getElementById('issues');

window.startup.getConfigPath().then((configPath) => {
  pathEl.textContent = configPath;
});

window.startup.onSetupRequired(({ reason, envPath }) => {
  if (envPath) pathEl.textContent = envPath;
  issuesEl.textContent = reason || 'Complete the .env configuration file.';
});

document.getElementById('openFolder').addEventListener('click', () => window.startup.openConfigFolder());
document.getElementById('retry').addEventListener('click', () => window.startup.retry());
document.getElementById('quit').addEventListener('click', () => window.startup.quit());
