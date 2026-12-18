const menuButton = document.querySelector("#menu-toggle");
const installButton = document.querySelector("#install");
function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "× Fechar" : "☰ Menu";
}
menuButton.onclick = () => setMenu(menuButton.getAttribute("aria-expanded") !== "true");
document.querySelector("#menu").addEventListener("click", event => {
  if (event.target.closest("button")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});

function swipe(element, vertical, change) {
  let start;
  element.addEventListener("touchstart", event => {
    start = event.touches.length === 1 && !event.target.closest("#favorite") ? event.touches[0] : null;
  }, {passive:true});
  element.addEventListener("touchcancel", () => { start = null; });
  element.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    const [distance, cross] = vertical ? [dy, dx] : [dx, dy];
    if (Math.abs(distance) < 36 || Math.abs(distance) < Math.abs(cross) * 1.4) return;
    if (event.cancelable) event.preventDefault();
    change(distance < 0 ? 1 : -1);
  }, {passive:false});
}
swipe(document.querySelector("nav"), true, step => moveCrew(step));
swipe(document.querySelector("article"), false, step => {
  if (crew.members.length > 1) showMember(index + step, step);
});

if (window.isSecureContext && "serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js").catch(error => console.warn("Modo offline indisponível", error));
}
const installHelp = document.querySelector("#install-help");
const standalone = window.matchMedia("(display-mode: standalone)");
const mobile = window.matchMedia("(max-width: 760px), (pointer: coarse)");
let installPrompt;
let installed = Boolean(navigator.standalone);

function updateInstallButton() {
  installButton.hidden = installed || standalone.matches || !(mobile.matches || installPrompt);
}
mobile.addEventListener("change", updateInstallButton);
standalone.addEventListener("change", updateInstallButton);
updateInstallButton();

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  updateInstallButton();
});
installButton.onclick = async () => {
  if (!installPrompt) return installHelp.showModal();
  const prompt = installPrompt;
  installPrompt = null;
  try {
    await prompt.prompt();
  } catch {
    installHelp.showModal();
  }
  updateInstallButton();
};
window.addEventListener("appinstalled", () => {
  installed = true;
  installHelp.close();
  updateInstallButton();
});
