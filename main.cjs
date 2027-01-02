const { app, BrowserWindow, Notification, ipcMain, dialog, session } = require("electron");
const path = require("node:path");

const APP_ID = "ru.postureassistant.desktop";
let mainWindow = null;
let cameraPermissionGranted = false;

if (process.platform === "win32") {
  app.setAppUserModelId(APP_ID);
}

function installPermissionHandlers() {
  session.defaultSession.setPermissionRequestHandler(async (webContents, permission, callback, details) => {
    if (permission !== "media" || !webContents.getURL().startsWith("file://")) {
      callback(false);
      return;
    }

    const mediaTypes = details && Array.isArray(details.mediaTypes) ? details.mediaTypes : [];
    if (mediaTypes.length > 0 && !mediaTypes.includes("video")) {
      callback(false);
      return;
    }

    if (cameraPermissionGranted) {
      callback(true);
      return;
    }

    const result = await dialog.showMessageBox(mainWindow, {
      type: "question",
      title: "Доступ к камере",
      message: "Разрешить приложению использовать веб-камеру?",
      detail: "Камера включается только после нажатия «Начать отслеживание». Изображение обрабатывается локально на этом компьютере.",
      buttons: ["Разрешить", "Запретить"],
      defaultId: 1,
      cancelId: 1
    });

    cameraPermissionGranted = result.response === 0;
    callback(cameraPermissionGranted);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 900,
    minHeight: 680,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: "#f8f5ed",
    icon: path.join(__dirname, "icon.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false
    }
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  mainWindow.loadFile(path.join(__dirname, "dist", "index.html"));
}

ipcMain.handle("posture:notification", (_event, payload) => {
  if (!Notification.isSupported()) return false;

  const title = String(payload && payload.title ? payload.title : "Ассистент осанки").slice(0, 120);
  const body = String(payload && payload.body ? payload.body : "").slice(0, 500);

  new Notification({ title, body, silent: false }).show();
  return true;
});

app.whenReady().then(() => {
  installPermissionHandlers();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
