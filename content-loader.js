if (document.getElementById('vibebug-root')) {
  window.dispatchEvent(new CustomEvent('vibebug:toggle'))
} else {
  import(`${chrome.runtime.getURL('content-script.js')}?t=${Date.now()}`)
}
