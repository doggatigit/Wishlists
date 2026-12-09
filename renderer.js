// Detect if running in a regular web browser (not Electron)
// const isElectron = navigator.userAgent.toLowerCase().includes('electron');
const isWeb = !window.windowControls;
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth <= 768;

if (isWeb && isMobile) {
  document.querySelectorAll('.titlebar, .window-controls').forEach((el) => {
    el.classList.add('hidden');
  });
  document.body.classList.add('web-mode'); // Removes the gap left by the hidden top bar

  // Get the current filename (defaults to 'index.html' if at the root URL '/')
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  // Only redirect if we aren't already on a 'mobile-' page
  if (!currentPage.startsWith('mobile-')) {
    window.location.replace('./mobile-' + currentPage);
  }
}


document.getElementById('min-btn').addEventListener('click', () => {
  window.windowControls.minimize();
});

document.getElementById('max-btn').addEventListener('click', () => {
  window.windowControls.maximize();
});

document.getElementById('close-btn').addEventListener('click', () => {
  window.windowControls.close();
});

// --- 2. UNIVERSAL SETTINGS MENU ---
const root = document.documentElement;

// A. Load ALL saved CSS variables on EVERY page immediately
Object.keys(localStorage).forEach((key) => {
  if (key.startsWith('--')) {
    root.style.setProperty(key, localStorage.getItem(key));
  }
});

// B. Wire up every input/select that has a data-css-var attribute
document.querySelectorAll('[data-css-var]').forEach((control) => {
  const varName = control.getAttribute('data-css-var');
  const unit = control.getAttribute('data-unit') || '';
  const savedValue = localStorage.getItem(varName);

  // Sync the input's displayed value with what was saved
  if (savedValue) {
    control.value = unit ? savedValue.replace(unit, '') : savedValue;
  }

  // Update CSS variable & localStorage whenever the user changes it
  const eventType = control.tagName === 'SELECT' ? 'change' : 'input';
  control.addEventListener(eventType, (e) => {
    const finalValue = e.target.value + unit;
    root.style.setProperty(varName, finalValue);
    localStorage.setItem(varName, finalValue);
  });
});

// C. Example Toggle Checkbox (for showing/hiding features instead of CSS variables)
const toggleClock = document.getElementById('toggle-clock');
const clockEl = document.getElementById('clock-widget');

const savedClockPref = localStorage.getItem('show-clock');
if (savedClockPref === 'false') {
  if (clockEl) clockEl.classList.add('hidden');
  if (toggleClock) toggleClock.checked = false;
}

if (toggleClock) {
  toggleClock.addEventListener('change', (e) => {
    const isChecked = e.target.checked;
    localStorage.setItem('show-clock', isChecked);
    if (clockEl) clockEl.classList.toggle('hidden', !isChecked);
  });
}

// D. Reset All Settings Button
const resetBtn = document.getElementById('reset-settings-btn');
if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    localStorage.clear();
    location.reload();
  });
}

// --- 3. COPY LINK BUTTON ---
/*const copyBtn = document.getElementById('copy-link-btn');

if (copyBtn) {
  copyBtn.addEventListener('click', () => {
    const urlToCopy = copyBtn.getAttribute('data-link');

    navigator.clipboard.writeText(urlToCopy).then(() => {
      const originalText = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';

      // Reset button text after 1.5 seconds
      setTimeout(() => {
        copyBtn.textContent = originalText;
      }, 1500);
    });
  });
} */
document.querySelectorAll('.copy-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(btn.getAttribute('data-link')).then(() => {
      const originalText = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => (btn.textContent = originalText), 1500);
    });
  });
});





// --- 4. CHECK FOR GITHUB UPDATES (NO API NEEDED) ---
if (window.appUpdater) {
  async function checkForUpdates() {
  try {
    const currentVersion = await window.appUpdater.getVersion(); // e.g., "1.0.0"
    const res = await fetch('https://github.com/doggatigit/Wishlists/releases/latest/');
    if (!res.ok) return;

    // GitHub redirects /releases/latest to .../releases/tag/v1.0.1
    const latestTag = res.url.split('/').pop(); // Grabs "v1.0.1"
    const latestVersion = latestTag.replace(/^v/, ''); // Turns "v1.0.1" into "1.0.1"

    

    // Only show banner if it actually landed on a tag URL and the version differs
    if (res.url.includes('/releases/tag/') && latestVersion !== currentVersion) {
      const updateBar = document.createElement('div');
      updateBar.className = 'update-banner';
      updateBar.innerHTML = `
        Update available (v${latestVersion})! 
        <button id="dl-update-btn">Download</button>
      `;
      document.body.appendChild(updateBar);

      const targetEl = document.getElementById('updbtn');
  if (targetEl) targetEl.classList.add('hidden');

      document.getElementById('dl-update-btn').addEventListener('click', () => {
        window.appUpdater.openDownloadPage(res.url);
      });
    }
  } catch (err) {
    console.log('Update check skipped:', err);
  }
}
  checkForUpdates();

}