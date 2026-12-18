const builder = find("#builder");
const customKey = "one-piece.custom-crew.v1";
const crewName = find("#crew-name");
const recruitSearch = find("#recruit-search");
const recruitGroup = find("#recruit-group");
const candidates = [...owners.values()].filter(item => !item.member.collective && item.member.name);
const eligible = new Set(candidates.map(item => item.member.name));

function readCrew() {
  try {
    const data = JSON.parse(localStorage.getItem(customKey) || "{}");
    return {
      name: typeof data.name === "string" ? data.name.slice(0, 42) : "",
      variant: Number.isSafeInteger(data.variant) && data.variant >= 0 ? data.variant : 0,
      upload: /^data:image\/png;base64,[\w+/=]+$/.test(data.upload) ? data.upload : "",
      names: [...new Set(Array.isArray(data.names) ? data.names : [])].filter(name => eligible.has(name))
    };
  } catch {
    return { name: "", variant: 0, upload: "", names: [] };
  }
}

const custom = readCrew();
crewName.value = custom.name;

function saveCrew() {
  try {
    localStorage.setItem(customKey, JSON.stringify(custom));
    find("#crew-save").textContent = "Tripulação salva neste navegador.";
  } catch {
    find("#crew-save").textContent = "Não foi possível salvar. As mudanças só valem nesta página.";
  }
}

// O nome determina a composição. A variação muda a paleta e o desenho.
function designFlag(name, variant) {
  const words = normalize(name).match(/[a-z0-9]+/g) || [];
  const initials = (words.length > 1 ? words[0][0] + words.at(-1)[0] : words[0]?.slice(0,2) || "OP").toUpperCase();
  let hash = 2166136261;
  for (const ch of normalize(name)) hash = Math.imul(hash ^ ch.codePointAt(0), 16777619) >>> 0;
  const palettes = [
    ["#161326","#b32040","#ffd772"], ["#071d32","#087778","#88ffe3"],
    ["#221337","#832866","#ffbadb"], ["#181c24","#974014","#ffd59a"],
    ["#111731","#344998","#a7ddff"], ["#092b28","#207747","#ddff99"]
  ];
  const [ink, stripe, gold] = palettes[(hash + variant) % palettes.length];
  const pattern = ["M0 0H90L360 180V240H270L0 60Z","M0 75H360V165H0Z",
    "M0 0L180 120L0 240ZM360 0L180 120L360 240Z","M0 0H360L180 135Z M0 240H360L180 105Z"][((hash >>> 5) + variant) % 4];
  const hat = ((hash >>> 9) + variant) % 2
    ? '<path d="M120 78Q180 -4 240 78L228 89H132Z"/><path stroke-width="9" d="M113 85H247"/>'
    : '<path d="M133 78L117 40L158 58L180 26L202 58L243 40L227 78Z"/>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240" width="360" height="240">
    <rect width="360" height="240" fill="${ink}"/><path d="${pattern}" fill="${stripe}"/>
    <rect x="9" y="9" width="342" height="222" fill="none" stroke="${gold}" stroke-width="2"/>
    <g stroke="#fff5df" stroke-width="13" stroke-linecap="round">
      <path d="M82 63L278 177M82 177L278 63M78 70L86 56M274 184L282 170M78 170L86 184M274 56L282 70"/>
    </g>
    <path fill="#fff5df" stroke="${ink}" stroke-width="5" d="M148 151C88 126 118 48 180 48S272 126 212 151V174H148Z"/>
    <g fill="${ink}"><circle cx="154" cy="114" r="16"/><circle cx="206" cy="114" r="16"/>
    <path d="M180 130L172 143H188Z M167 158H172V176H167Z M188 158H193V176H188Z"/></g>
    <g fill="${stripe}" stroke="${gold}" stroke-linejoin="round" stroke-width="5">${hat}</g>
    <text x="180" y="216" text-anchor="middle" font-family="Georgia,serif" font-size="35" font-weight="bold" fill="${gold}">${initials}</text>
  </svg>`;
  return { flag: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg), color: gold };
}

function updateFlag() {
  const design = designFlag(custom.name.trim(), custom.variant);
  find("#flag-preview").src = custom.upload || design.flag;
  find("#generate-flag").textContent = custom.upload ? "Gerar pelo nome" : "Gerar outra";
  find("#flag-note").textContent = custom.upload ? "Imagem própria · PNG, JPEG ou WebP" : "Bandeira gerada pelo nome e pelas iniciais.";
}

let uploadId = 0;
crewName.oninput = () => {
  custom.name = crewName.value;
  custom.variant = 0;
  updateFlag();
  saveCrew();
};
find("#generate-flag").onclick = () => {
  uploadId++;
  custom.variant = custom.upload ? 0 : custom.variant + 1;
  custom.upload = "";
  updateFlag();
  saveCrew();
};
find("#upload-flag").onclick = () => find("#flag-file").click();
find("#flag-file").onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";
  const id = ++uploadId;
  try {
    if (!["image/png","image/jpeg","image/webp"].includes(file.type) || file.size > 10 * 1024 ** 2) throw Error();
    const bitmap = await createImageBitmap(file);
    try {
      if (id !== uploadId) return;
      const canvas = document.createElement("canvas");
      canvas.width = 360;
      canvas.height = 240;
      const scale = Math.min(360 / bitmap.width, 240 / bitmap.height);
      const w = bitmap.width * scale, h = bitmap.height * scale;
      canvas.getContext("2d").drawImage(bitmap, (360-w)/2, (240-h)/2, w, h);
      custom.upload = canvas.toDataURL("image/png");
      updateFlag();
      saveCrew();
    } finally {
      bitmap.close();
    }
  } catch {
    if (id === uploadId) find("#flag-note").textContent = "Use uma imagem PNG, JPEG ou WebP de até 10 MB.";
  }
};

function rosterButton(label, title, action) {
  const button = document.createElement("button");
  button.textContent = label;
  button.title = title;
  button.setAttribute("aria-label", title);
  button.onclick = action;
  return button;
}

function changeMember(name, promote = false) {
  const selected = custom.names.includes(name);
  custom.names = custom.names.filter(n => n !== name);
  if (promote) custom.names.unshift(name);
  else if (!selected) custom.names.push(name);
  saveCrew();
  renderRoster();
  for (const button of find("#recruits").children) {
    if (button.dataset?.name === name) markRecruit(button, name);
  }
}

function renderRoster() {
  const total = custom.names.length;
  find("#roster-count").textContent = total + (total === 1 ? " tripulante" : " tripulantes");
  find("#show-crew").disabled = !total;
  const roster = find("#roster");
  roster.replaceChildren();
  if (!total) roster.append("Escolha o primeiro tripulante para assumir o comando.");
  custom.names.forEach((name, i) => {
    const item = document.createElement("div");
    const label = document.createElement("span");
    label.textContent = name;
    item.append(rosterButton(i ? "♕" : "♛", i ? "Promover ao comando · " + name : "No comando · " + name,
      () => changeMember(name, true)), label, rosterButton("×", "Remover " + name, () => changeMember(name)));
    item.children[0].disabled = !i;
    roster.append(item);
  });
}

function markRecruit(button, name) {
  const selected = custom.names.includes(name);
  button.setAttribute("aria-pressed", String(selected));
  button.title = (selected ? "Remover " : "Adicionar ") + name;
}

function renderRecruits() {
  const term = normalize(recruitSearch.value.trim());
  const group = crews.find(g => g.name === recruitGroup.value);
  const pool = group ? group.members : candidates.map(item => item.member);
  const results = find("#recruits");
  results.replaceChildren();
  results.scrollTop = 0;
  for (const member of pool) {
    if (member.collective || !normalize([member.name, member.alias].join(" ")).includes(term)) continue;
    const button = document.createElement("button");
    button.dataset.name = member.name;
    const image = new Image();
    image.loading = "lazy";
    image.alt = "";
    image.src = member.image;
    const label = document.createElement("span");
    label.textContent = member.name;
    const origin = document.createElement("small");
    origin.textContent = (group || owners.get(member.name).group).name;
    label.append(origin);
    button.append(image, label);
    markRecruit(button, member.name);
    button.onclick = () => changeMember(member.name);
    results.append(button);
  }
  if (!results.children.length) results.append("Nenhum personagem encontrado.");
}

function viewCrew(position = 0) {
  if (!custom.names.length) return chooseCrew(crews[0]);
  const captain = owners.get(custom.names[0]);
  const name = custom.name.trim() || "Minha tripulação";
  const design = designFlag(custom.name.trim(), custom.variant);
  chooseCrew({
    personal: true, name, flag: custom.upload || design.flag, color: design.color,
    background: captain.group.background,
    members: custom.names.map(n => owners.get(n).member)
  }, position);
}

for (const group of [...crews].sort((a,b) => byName(a.name,b.name))) {
  if (group.members.some(m => !m.collective)) recruitGroup.append(new Option(group.name, group.name));
}
recruitSearch.oninput = recruitGroup.onchange = renderRecruits;
find("#open-builder").onclick = () => {
  updateFlag();
  renderRoster();
  builder.returnValue = "";
  builder.showModal();
  renderRecruits();
};
find("#close-builder").onclick = () => builder.close();
find("#show-crew").onclick = () => {
  builder.close("preview");
};
builder.onclose = () => {
  if (builder.returnValue === "preview") viewCrew();
  else if (crew.personal) viewCrew(Math.max(0, custom.names.indexOf(crew.members[index].name)));
};
