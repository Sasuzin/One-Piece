(() => {
  const release = /* BUILD_RELEASE */ {
    version: "local",
    notes: ["Consulte a versão e as novidades pelo rodapé."]
  };
  const previous = /* PUBLISHED_HISTORY */ [];
  const archive = [
    ...previous,
    {version:"1.0.2", date:"2026-12-18", title:"Novidades no rodapé", notes:[
      "A primeira abertura de cada versão passou a mostrar um resumo das mudanças.",
      "O número da versão no rodapé permite rever as novidades mesmo sem internet."
    ]},
    {date:"2026-12-18", title:"Atualizações automáticas", notes:[
      "O app procura atualizações ao abrir, ao voltar ao primeiro plano e durante o uso.",
      "Ao atualizar, a galeria espera o editor fechar e retoma a ficha que estava aberta."
    ]},
    {date:"2026-12-18", title:"Instalação pelo celular", notes:[
      "O botão Instalar app ganhou destaque no topo da página.",
      "Quando o navegador não oferece instalação direta, o app mostra instruções para Android e iPhone."
    ]},
    {date:"2026-12-18", title:"Tripulações e aplicativo móvel", notes:[
      "A galeria passou a reunir 148 grupos e 1.140 fichas, com busca, filtros, ranking, Haki e Akuma no Mi.",
      "Chegaram os favoritos e o editor para escolher integrantes, capitão e bandeira.",
      "O carrossel de bandeiras ganhou gestos de toque e o aplicativo passou a funcionar também offline."
    ]},
    {date:"2022-08-09", title:"Galeria original", notes:[
      "A primeira galeria reuniu nove integrantes dos Chapéus de Palha em cards com retrato e descrição.",
      "As setas permitiam percorrer os personagens em um layout adaptado a diferentes telas."
    ]}
  ];
  const key = "one-piece.last-release";
  const dialog = document.querySelector("#updates");
  const button = document.querySelector("#version");
  const historyList = document.querySelector("#release-history");
  button.textContent = "Versão " + release.version + " · Histórico";
  document.querySelector("#release-number").textContent = "Versão " + release.version;

  function fillNotes(list, notes) {
    for (const note of notes) {
      const item = document.createElement("li");
      item.textContent = note;
      list.append(item);
    }
  }

  function addEntry(entry) {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    const title = document.createElement("strong");
    title.textContent = entry.version ? "Versão " + entry.version : entry.title;
    const date = document.createElement("time");
    date.dateTime = entry.date;
    date.textContent = entry.date.split("-").reverse().join("/");
    summary.append(title, date);
    const notes = document.createElement("ul");
    fillNotes(notes, entry.notes);
    details.append(summary, notes);
    historyList.append(details);
  }

  fillNotes(document.querySelector("#release-notes"), release.notes);
  if (release.date) document.querySelector("#release-date").textContent = release.date.split("-").reverse().join("/");
  function show(history) {
    document.querySelector("#updates-title").textContent = history ? "Histórico de versões" : "Novidades da versão";
    historyList.hidden = !history;
    if (history && historyList.children.length === 1) archive.forEach(addEntry);
    dialog.showModal();
    document.querySelector("#release-body").scrollTop = 0;
  }
  button.onclick = () => show(true);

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
    show(false);
  }
  window.addEventListener("DOMContentLoaded", () => {
    document.addEventListener("visibilitychange", announce);
    document.addEventListener("close", announce, true);
    announce();
  });
})();
