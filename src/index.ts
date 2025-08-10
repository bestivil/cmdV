import { app, BrowserWindow } from "electron";
import { ExampleHandler } from "./modules/exampleHandler";
declare const MAIN_WINDOW_WEBPACK_ENTRY: string;
declare const MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY: string;

if (require("electron-squirrel-startup")) {
  app.quit();
}

const createWindow = (): void => {
  const mainWindow = new BrowserWindow({
    height: 400,
    width: 800,
    resizable: false,
    frame: false,
    transparent: true,
    titleBarStyle: "hidden",
    titleBarOverlay: false,
    vibrancy: "under-window",
    skipTaskbar: true,
    backgroundColor: "#000000",
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);
  mainWindow.setMenuBarVisibility(false);

  mainWindow.webContents.openDevTools();
};

app.whenReady().then(() => {
  ExampleHandler.setupIPC();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
