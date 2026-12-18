const asset = path => new URL(path, document.baseURI).href;
const find = selector => document.querySelector(selector);
const picker = find(".picker select");
const card = find("article");
let crew, index;

const favoriteButton = find("#favorite");
const favoritesKey = "one-piece.favorites.v1";

function storageWarning(message) {
  const notice = find("#favorite-warning");
  notice.textContent = message;
  notice.hidden = !message;
}

// Cada personagem tem um favorito, com a tripulação da ficha escolhida.
function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(favoritesKey) ?? "[]");
    const valid = saved.filter(([name, group]) =>
      crews.some(g => g.name === group && g.members.some(m => m.name === name && !m.collective))
    );
    return new Map(valid);
  } catch {
    storageWarning("Não foi possível ler os favoritos neste navegador.");
    return new Map();
  }
}

let favorites = loadFavorites();

function updateFavorite() {
  const member = crew.members[index];
  const active = favorites.has(member.name);
  favoriteButton.hidden = Boolean(member.collective);
  favoriteButton.textContent = active ? "★" : "☆";
  favoriteButton.title = active ? "Remover dos favoritos" : "Adicionar aos favoritos";
  favoriteButton.setAttribute("aria-label", favoriteButton.title + " · " + member.name);
  favoriteButton.setAttribute("aria-pressed", String(active));
  find("#favorite-count").textContent = String(favorites.size);
}

favoriteButton.onclick = () => {
  const member = crew.members[index];
  if (member.collective) return;
  if (favorites.has(member.name)) favorites.delete(member.name);
  else favorites.set(member.name, crew.personal ? owners.get(member.name).group.name : crew.name);
  try {
    localStorage.setItem(favoritesKey, JSON.stringify([...favorites]));
    storageWarning("");
  } catch {
    storageWarning("Alteração válida só nesta aba. O navegador não conseguiu salvar os favoritos.");
  }
  updateFavorite();
};

function fruitRow(fruit) {
  const row = document.createElement("div");
  row.className = "fruit";
  if (fruit.image) {
    const icon = new Image();
    icon.src = fruit.image;
    icon.alt = fruit.art === "Poder" ? "Poder em ação" : "Imagem da fruta";
    icon.title = icon.alt;
    row.append(icon);
  }
  const details = document.createElement("div");
  const type = document.createElement("small");
  type.textContent = fruit.type;
  const name = document.createElement("b");
  name.textContent = fruit.name;
  const power = document.createElement("span");
  power.textContent = fruit.power;
  details.append(type, name, power);
  row.append(details);
  return row;
}

function hakiBadges(types) {
  return types.map(type => {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.dataset.type = type;
    badge.textContent = type;
    return badge;
  });
}

function showMember(number, direction = 1) {
  const total = crew.members.length;
  index = (number + total) % total;
  const member = crew.members[index];
  picker.selectedIndex = index;
  find(".haki").hidden = find(".fruits").hidden = Boolean(member.collective);
  find("#reward").hidden = Boolean(member.collective);
  find("article strong").textContent = member.collective ? "TRIPULAÇÃO" : "WANTED";
  find("#position").textContent = (index + 1) + " / " + total;
  find("article h2").textContent = member.name;
  const amount = member.bounty ?? member.minimumBounty;
  const qualifier = member.minimumBounty ? "Pelo menos " : "";
  find("#reward").textContent = amount
    ? qualifier + "฿ " + amount.toLocaleString("pt-BR")
    : "Recompensa desconhecida";
  const source = find("#reward-source");
  source.textContent = member.issuer || (member.historical ? "Recompensa anterior" : "");
  source.hidden = !source.textContent;
  const badges = hakiBadges(member.haki);
  find("#types").replaceChildren(...(badges.length ? badges : ["Não confirmado"]));
  const fruits = fruitsByName[member.name] ?? [];
  const list = find("#fruit-list");
  if (fruits.length) list.replaceChildren(...fruits.map(fruitRow));
  else list.replaceChildren("Nenhuma confirmada");
  find("p").textContent = member.description;

  const portrait = new Image();
  portrait.alt = member.name;
  portrait.onerror = () => portrait.remove();
  portrait.src = member.image;
  find(".frame").replaceChildren(portrait, favoriteButton);
  updateFavorite();
  card.style.setProperty("--slide", direction * 45 + "px");
  card.classList.remove("enter");
  void card.offsetWidth;
  card.classList.add("enter");
}

function chooseCrew(selected, memberIndex = 0) {
  crew = selected;
  document.body.style.setProperty("--mark", 'url("' + asset(crew.flag) + '")');
  find("h1").textContent = crew.name;
  document.body.style.setProperty("--accent", crew.color);
  document.body.style.setProperty("--scene", 'url("' + asset(crew.background) + '")');
  document.body.style.setProperty("--captain", 'url("' + asset(crew.members[0].image) + '")');
  document.body.classList.toggle("original", crew === crews[0]);
  picker.replaceChildren(...crew.members.map(m => new Option(m.alias ? m.name + " · " + m.alias : m.name)));
  picker.disabled = crew.members.length === 1;
  find("#previous").disabled = find("#next").disabled = picker.disabled;
  document.body.classList.toggle("personal", Boolean(crew.personal));
  const selectedIndex = crews.indexOf(crew);
  if (selectedIndex >= 0) carouselIndex = selectedIndex;
  const total = crews.length;
  document.querySelectorAll("nav button").forEach((button, i) => {
    const offset = (i - carouselIndex + total + 2) % total - 2;
    button.hidden = offset > 2;
    button.dataset.edge = String(Math.abs(offset) === 2);
    button.style.order = offset;
    button.setAttribute("aria-pressed", String(i === selectedIndex));
  });
  find("#crew-page").textContent = (carouselIndex + 1) + " / " + total;
  showMember(memberIndex);
}

let carouselIndex = 0;
function moveCrew(direction) {
  chooseCrew(crews[(carouselIndex + direction + crews.length) % crews.length]);
}

find("#crew-up").onclick = () => moveCrew(-1);
find("#crew-down").onclick = () => moveCrew(1);

crews.forEach(group => {
  const button = document.createElement("button");
  button.title = group.name;
  button.setAttribute("aria-label", group.name);
  button.style.setProperty("--ink", group.color);
  const flag = new Image();
  flag.loading = "lazy";
  flag.alt = "";
  flag.onerror = () => flag.remove();
  flag.src = group.flag;
  const label = document.createElement("small");
  label.textContent = group.name;
  button.append(flag, label);
  button.onclick = () => chooseCrew(group);
  find("nav").append(button);
});

find("#previous").onclick = () => showMember(index - 1, -1);
find("#next").onclick = () => showMember(index + 1);
picker.onchange = () => showMember(picker.selectedIndex);
document.addEventListener("keydown", event => {
  if (find("#install-help").open || ranking.open || catalog.open || find("#builder").open || event.target === picker || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    event.preventDefault();
    moveCrew(event.key === "ArrowUp" ? -1 : 1);
  }
  if (event.key === "ArrowLeft") showMember(index - 1, -1);
  if (event.key === "ArrowRight") showMember(index + 1);
});
const ranking = find("#ranking");

function getRanking(groups) {
  const highest = new Map();
  for (const group of groups) {
    group.members.forEach((member, memberIndex) => {
      const previous = highest.get(member.name)?.member.bounty;
      if (!member.bounty || previous > member.bounty || (previous === member.bounty && memberIndex !== 0)) return;
      highest.set(member.name, { group, member, memberIndex });
    });
  }
  return [...highest.values()].sort((a, b) => b.member.bounty - a.member.bounty);
}

function renderRanking() {
  let rank = 0;
  const entries = getRanking(crews);
  entries.forEach(({ group, member, memberIndex }, i) => {
    if (member.bounty !== entries[i - 1]?.member.bounty) rank = i + 1;
    const row = document.createElement("li");
    const button = document.createElement("button");
    const place = document.createElement("b");
    place.textContent = rank + "º";
    const photo = new Image();
    photo.alt = "";
    photo.loading = "lazy";
    photo.src = member.image;
    const name = document.createElement("span");
    name.textContent = member.name;
    if (member.issuer || member.historical) {
      const source = document.createElement("small");
      source.textContent = member.issuer || "Recompensa anterior";
      name.append(source);
    }
    const amount = document.createElement("strong");
    amount.textContent = "฿ " + member.bounty.toLocaleString("pt-BR");
    button.append(place, photo, name, amount);
    button.onclick = () => {
      ranking.close();
      chooseCrew(group, memberIndex);
      card.scrollIntoView({ block: "nearest" });
    };
    row.append(button);
    find("#ranking-list").append(row);
  });
}

find("#open-ranking").onclick = () => {
  if (!find("#ranking-list").children.length) renderRanking();
  ranking.showModal();
};
find("#close-ranking").onclick = () => ranking.close();
const catalog = find("#catalog");
const filter = find("#fruit-filter");
const hakiFilter = find("#haki-filter");
const search = find("#search");
const results = find("#catalog-list");
const normalize = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const crewEntries = crews.map(group => ({
  group, memberIndex: 0, title: group.name, image: group.flag,
  subtitle: [
    group.members[0].collective ? "Ficha coletiva" : group.members[0].name,
    group.members.length + (group.members.length === 1 ? " ficha" : " fichas"),
    group.source
  ].filter(Boolean).join(" · "),
  keywords: [group.label, group.keywords, ...group.members.map(m => [m.name, m.alias].join(" "))].join(" ")
}));

// Um resultado por combinação de fruta e usuário, mesmo quando ele mudou de bando.
const fruitEntries = [];
const hakiEntries = [];
const owners = new Map();
for (const group of crews) {
  group.members.forEach((member, memberIndex) => {
    if (!owners.has(member.name) || (memberIndex === 0 && owners.get(member.name).memberIndex !== 0)) {
      owners.set(member.name, { group, member, memberIndex });
    }
  });
}
for (const { group, member, memberIndex } of owners.values()) {
  if (member.haki.length) {
    hakiEntries.push({
      group, memberIndex, title: member.name, image: member.image,
      subtitle: [member.alias, group.name].filter(Boolean).join(" · "),
      haki: member.haki
    });
  }
  for (const fruit of fruitsByName[member.name] ?? []) {
    fruitEntries.push({
      group, memberIndex, title: fruit.name, type: fruit.type,
      image: fruit.image ?? member.image, subtitle: member.name, keywords: [group.name, member.alias].join(" ")
    });
  }
}
for (const entries of [fruitEntries, hakiEntries]) {
  entries.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
}
for (const type of [...new Set(fruitEntries.map(item => item.type))].sort()) {
  if (type === "Zoan" || type === "Paramecia") {
    filter.append(new Option(type + " · todas", type + "*"));
    find("#character-fruit-types").append(new Option(type + " · todas", "type:" + type + "*"));
  }
  filter.append(new Option(type, type));
  find("#character-fruit-types").append(new Option(type, "type:" + type));
}

const characterFilters = find("#character-filters");
const controls = Object.fromEntries(
  ["crew", "haki", "fruit", "bounty", "min", "max", "order"].map(key => [key, find("#character-" + key)])
);
const byName = (a, b) => a.localeCompare(b, "pt-BR");
const characterGroups = crews.filter(group => group.members.some(m => !m.collective));
for (const group of [...characterGroups].sort((a,b) => byName(a.name, b.name))) {
  controls.crew.append(new Option(group.name, group.name));
}
for (const name of [...new Set(fruitEntries.map(entry => entry.title))].sort(byName)) {
  find("#character-fruit-names").append(new Option(name, "name:" + name));
}

function characterResults(term) {
  const team = controls.crew.value;
  const haki = controls.haki.value;
  const fruit = controls.fruit.value;
  const status = controls.bounty.value;
  const lower = controls.min.value;
  const upper = controls.max.value;
  const number = value => Number(value.replaceAll(".", ""));
  const min = lower ? number(lower) : 0;
  const max = upper ? number(upper) : Infinity;
  if (min > max) return { error: "O valor mínimo deve ser menor ou igual ao máximo." };

  // Filtrar as fichas antes de escolher uma por pessoa preserva o vínculo com o grupo.
  const matches = new Map();
  for (const group of characterGroups) {
    if (team && team !== group.name) continue;
    group.members.forEach((member, memberIndex) => {
      if (member.collective) return;
      if (term && !normalize([member.name, member.alias].join(" ")).includes(term)) return;
      if (haki === "none" ? member.haki.length : haki && !member.haki.includes(haki)) return;
      const fruits = fruitsByName[member.name] ?? [];
      if (fruit === "none" && fruits.length) return;
      if (fruit === "known" && !fruits.length) return;
      if (fruit.startsWith("name:") && !fruits.some(f => f.name === fruit.slice(5))) return;
      if (fruit.startsWith("type:") && !fruits.some(f => catalogs.fruits.matches(f, fruit.slice(5)))) return;

      const kind = member.bounty ? "exact" : member.minimumBounty ? "minimum" : "unknown";
      if (status && status !== kind) return;
      const amount = member.bounty ?? member.minimumBounty;
      if ((lower || upper) && (!amount || amount < min || amount > max)) return;

      const previous = matches.get(member.name);
      const priority = (member.bounty ? 4 : amount ? 2 : 0) + Number(memberIndex === 0);
      if (previous && previous.priority >= priority) return;
      const reward = amount
        ? (member.minimumBounty ? "≥ " : "") + "฿ " + amount.toLocaleString("pt-BR")
        : "Recompensa desconhecida";
      matches.set(member.name, {
        group, memberIndex, priority, amount, title: member.name, image: member.image,
        subtitle: [member.alias, group.name].filter(Boolean).join(" · "),
        haki: member.haki.length ? member.haki : null,
        fruitNames: fruits.map(f => f.name).join(" · "),
        reward: [reward, member.issuer, member.historical ? "Anterior" : ""].filter(Boolean).join(" · ")
      });
    });
  }
  const order = controls.order.value;
  const entries = [...matches.values()].sort((a, b) => {
    if (order === "name-desc") return byName(b.title, a.title);
    if (order === "reward-desc" || order === "reward-asc") {
      // Valores desconhecidos ficam no fim nos dois sentidos.
      if (a.amount == null && b.amount != null) return 1;
      if (b.amount == null && a.amount != null) return -1;
      if (a.amount != null && a.amount !== b.amount) {
        return order === "reward-desc" ? b.amount - a.amount : a.amount - b.amount;
      }
    }
    return byName(a.title, b.title);
  });
  return { entries };
}

function clearCharacters() {
  search.value = "";
  for (const input of Object.values(controls)) input.value = "";
  controls.min.disabled = controls.max.disabled = false;
}

function favoriteEntries() {
  return [...favorites].reverse().map(([name, groupName]) => {
    const group = crews.find(g => g.name === groupName);
    const memberIndex = group.members.findIndex(m => m.name === name);
    const member = group.members[memberIndex];
    return {
      group, memberIndex, title: name, image: member.image,
      subtitle: [member.alias, groupName].filter(Boolean).join(" · "),
      haki: member.haki.length ? member.haki : null
    };
  });
}

const catalogs = {
  favorites: {
    title: "Favoritos", placeholder: "Personagem ou grupo",
    get entries() { return favoriteEntries(); }
  },
  characters: { title: "Personagens", placeholder: "Nome ou apelido" },
  crews: { title: "Tripulações", placeholder: "Tripulação ou personagem", entries: crewEntries },
  fruits: {
    title: "Akuma no Mi", placeholder: "Fruta ou personagem", entries: fruitEntries, select: filter,
    matches: (item, type) => type.endsWith("*") ? item.type.startsWith(type.slice(0, -1)) : item.type === type
  },
  haki: {
    title: "Haki", placeholder: "Personagem ou grupo", entries: hakiEntries, select: hakiFilter,
    matches: (item, type) => item.haki.includes(type)
  }
};
let currentCatalog;

function renderCatalog() {
  const term = normalize(search.value.trim());
  const selected = currentCatalog.select?.value;
  const characters = currentCatalog === catalogs.characters ? characterResults(term) : null;
  if (characters?.error) {
    find("#result-count").textContent = characters.error;
    results.replaceChildren();
    return;
  }
  const matches = characters?.entries ?? currentCatalog.entries.filter(item =>
    (!selected || currentCatalog.matches(item, selected)) &&
    normalize([item.title, item.subtitle, item.keywords].join(" ")).includes(term)
  );
  const emptyFavorites = currentCatalog === catalogs.favorites && !favorites.size;
  find("#result-count").textContent = emptyFavorites
    ? "Clique na estrela do card para adicionar seu primeiro favorito."
    : matches.length
    ? matches.length + (matches.length === 1 ? " resultado" : " resultados")
    : "Nenhum resultado. Tente outro nome ou filtro.";
  results.replaceChildren(...matches.map(item => {
    const row = document.createElement("li");
    const button = document.createElement("button");
    const icon = new Image();
    icon.alt = "";
    icon.loading = "lazy";
    icon.src = item.image;
    const details = document.createElement("span");
    const title = document.createElement("b");
    title.textContent = item.title;
    const subtitle = document.createElement("span");
    const personIndex = currentCatalog === catalogs.crews && term && !normalize(item.title).includes(term)
      ? item.group.members.findIndex(m => normalize([m.name, m.alias].join(" ")).includes(term))
      : -1;
    subtitle.textContent = personIndex < 0 ? item.subtitle : item.group.members[personIndex].name;
    details.append(title, subtitle);
    if (item.reward) {
      for (const text of [item.fruitNames, item.reward]) {
        if (!text) continue;
        const line = document.createElement("span");
        line.className = text === item.reward ? "character-reward" : "character-fruits";
        line.textContent = text;
        details.append(line);
      }
    }
    if (item.haki) {
      const badges = document.createElement("span");
      badges.className = "catalog-haki";
      badges.append(...hakiBadges(item.haki));
      details.append(badges);
    }
    button.append(icon, details);
    if (item.type) {
      const type = document.createElement("em");
      type.textContent = item.type;
      button.append(type);
    }
    button.onclick = () => {
      catalog.close();
      chooseCrew(item.group, personIndex < 0 ? item.memberIndex : personIndex);
      card.scrollIntoView({ block: "nearest" });
    };
    row.append(button);
    return row;
  }));
  results.scrollTop = 0;
}

function openCatalog(config) {
  currentCatalog = config;
  characterFilters.hidden = config !== catalogs.characters;
  if (!characterFilters.hidden) clearCharacters();
  find("#catalog-title").textContent = config.title;
  filter.hidden = config.select !== filter;
  hakiFilter.hidden = config.select !== hakiFilter;
  if (config.select) config.select.value = "";
  search.value = "";
  search.placeholder = config.placeholder;
  renderCatalog();
  catalog.showModal();
}
for (const [key, config] of Object.entries(catalogs)) {
  find("#open-" + key).onclick = () => openCatalog(config);
  if (config.select) config.select.onchange = renderCatalog;
}
find("#close-catalog").onclick = () => catalog.close();
for (const input of [controls.crew, controls.haki, controls.fruit, controls.bounty]) {
  input.onchange = () => {
    const unknown = controls.bounty.value === "unknown";
    controls.min.disabled = controls.max.disabled = unknown;
    if (unknown) controls.min.value = controls.max.value = "";
    renderCatalog();
  };
}
for (const input of [controls.min, controls.max]) {
  input.oninput = () => {
    const digits = input.value.replace(/[^0-9]/g, "");
    input.value = digits ? Number(digits).toLocaleString("pt-BR") : "";
    renderCatalog();
  };
}
find("#reset-characters").onclick = () => {
  clearCharacters();
  renderCatalog();
};
controls.order.onchange = renderCatalog;
search.oninput = renderCatalog;
globalThis.addEventListener?.("storage", event => {
  if (event.key !== favoritesKey && event.key !== null) return;
  favorites = loadFavorites();
  updateFavorite();
  if (catalog.open && currentCatalog === catalogs.favorites) renderCatalog();
});
chooseCrew(crews[0]);
