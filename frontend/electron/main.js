import { app, BrowserWindow, shell } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = !app.isPackaged;

// Must match the redirect URI registered in your Spotify dashboard
const REDIRECT_PREFIX = 'https://jam-6uhz.onrender.com';
const INDEX_PATH = path.join(__dirname, '../dist/index.html');

// Spotify-owned hosts that may load inside the app window
const isAuthUrl = (url) => {
  try {
    const host = new URL(url).hostname;
    return (
      host === 'accounts.spotify.com' ||
      host.endsWith('.spotify.com') ||
      host.endsWith('.scdn.co')
    );
  } catch {
    return false;
  }
};

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // ---- Debug logging (run Jam.exe from PowerShell to see these) ----
  win.webContents.on('did-fail-load', (_e, code, desc, url) => {
    console.log('FAILED LOAD:', code, desc, url);
  });

  // ---- Navigation handling ----
  const handleNavigation = (e, url) => {
    console.log('NAVIGATING TO:', url);

    // Spotify redirected back to the registered redirect URI.
    // In the packaged app nothing listens on 5173, so intercept it
    // and load the built app with the same ?code=...&state=... params.
    if (!isDev && url.startsWith(REDIRECT_PREFIX)) {
      e.preventDefault();
      const { search } = new URL(url);
      win.loadFile(INDEX_PATH, {
        search,              // window.location.search sees ?code=...&state=...
        hash: `/${search}`,  // React Router's useSearchParams sees it too
      });
      return;
    }

    // Pages that are allowed to load inside the app window
    const isOwnPage = isDev
      ? url.startsWith('http://localhost:5173') || url.startsWith('http://127.0.0.1:5173')
      : url.startsWith('file://');
    const isSpotifyLogin = isAuthUrl(url);

    // Anything else opens in the user's normal browser
    if (!isOwnPage && !isSpotifyLogin) {
      e.preventDefault();
      if (/^https?:\/\//.test(url)) shell.openExternal(url);
    }
  };

  win.webContents.on('will-navigate', handleNavigation);
  win.webContents.on('will-redirect', handleNavigation);

  // window.open / target="_blank"
  win.webContents.setWindowOpenHandler(({ url }) => {
    // Spotify login: load it in this window instead of a new one
    if (isAuthUrl(url)) {
      win.loadURL(url);
      return { action: 'deny' };
    }
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  // ---- Load the app ----
  if (isDev) {
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools();
  } else {
    win.loadFile(INDEX_PATH);
    // Uncomment temporarily to debug the packaged app:
    // win.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});