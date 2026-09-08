import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// Register the push service worker early so it stays active in the
// background and can display Web Push notifications even when the app/tab
// is closed. Registration itself is silent — it only prepares the SW; a
// push subscription (and notifications) is only created when the user
// enables push in Wellness Reminders.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* non-fatal */ });
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)