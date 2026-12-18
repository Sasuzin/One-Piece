(() => {
  const release = /* BUILD_RELEASE */ {
    version: "local",
    notes: ["Consulte a versão e as novidades pelo rodapé."]
  };
  const key = "one-piece.last-release";
  const dialog = document.querySelector("#updates");
  const button = document.querySelector("#version");
  button.textContent = "Versão " + release.version + " · Novidades";
  document.querySelector("#release-number").textContent = "Versão " + release.version;
  for (const note of release.notes) {
    const item = document.createElement("li");
    item.textContent = note;
    document.querySelector("#release-notes").append(item);
  }
  button.onclick = () => dialog.showModal();

  function announce() {
    if (document.hidden || document.querySelector("dialog[open]")) return;
    document.removeEventListener("visibilitychange", announce);
    document.removeEventListener("close", announce, true);
    try {
      if (localStorage.getItem(key) === release.version) return;
      localStorage.setItem(key, release.version);
    } catch {
      // Sem armazenamento, mantenha as notas acessíveis pelo rodapé.
      return;
    }
    dialog.showModal();
  }
  window.addEventListener("DOMContentLoaded", () => {
    document.addEventListener("visibilitychange", announce);
    document.addEventListener("close", announce, true);
    announce();
  });
})();
