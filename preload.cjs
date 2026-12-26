const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("postureDesktop", {
  isDesktop: true,
  showNotification: (payload) => ipcRenderer.invoke("posture:notification", payload)
});
