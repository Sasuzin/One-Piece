const fs = require('node:fs');
const assert = require('node:assert/strict');
const element = () => ({
  dataset:{},showModal(){this.open=true},close(value){this.open=false;this.returnValue=value;this.onclose?.()},scrollIntoView(){},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},
  children:[],append(...nodes){this.children.push(...nodes)},
  replaceChildren(...nodes){this.children=nodes},setAttribute(){}
});
const savedData = new Map();
const localStorage = {
  getItem(key) { return savedData.get(key) ?? null; },
  setItem(key, value) { savedData.set(key, value); }
};
const elements = {};
const document = {
  body:element(),baseURI:'http://localhost:8000/',createElement:element,
  querySelector:key=>elements[key]??=element(),
  querySelectorAll:()=>elements.nav.children,addEventListener(){}
};
function Image(){}
function Option(){}
eval(fs.readFileSync('JS/crews.js','utf8')+fs.readFileSync('JS/fruits.js','utf8')+fs.readFileSync('JS/index.js','utf8')+fs.readFileSync('JS/builder.js','utf8')+`
const descriptions = new Set();
function checkImage(file) {
  assert.ok(file.startsWith('Imagens/'), 'Esperado arquivo local: ' + file);
  const stat = fs.statSync(file);
  assert.ok(stat.isFile() && stat.size > 0, file);
}
const visibleFlags = () => find('nav').children.filter(b => !b.hidden).sort((a,b) => a.style.order-b.style.order);
assert.equal(visibleFlags().length,5);
assert.equal(visibleFlags()[2].title,crews[0].name);
find('#crew-up').onclick();
assert.equal(crew,crews.at(-1));
assert.equal(visibleFlags()[2].title,crew.name);
find('#crew-down').onclick();
assert.equal(crew,crews[0]);
assert.equal(visibleFlags().filter(b=>b.dataset.edge==='false').length,3);
console.log('Carrossel OK');
let count=0;
for (const [i,button] of find('nav').children.entries()){
  button.onclick();
  assert.equal(crew,crews[i]);
  checkImage(crew.flag);
  checkImage(crew.background);
  assert.equal(index,0);
  for (const m of crew.members){
    assert.equal(find('article h2').textContent,m.name);
    checkImage(m.image);
    const fruits = fruitsByName[m.name] ?? [];
    const rows = find('#fruit-list').children;
    if (!fruits.length) assert.deepEqual(rows, ['Nenhuma confirmada']);
    else assert.equal(rows.length, fruits.length);
    fruits.forEach((fruit, i) => {
      assert.ok(fruit.name && fruit.type && fruit.power);
      const parts = rows[i].children;
      if (fruit.image) {
        checkImage(fruit.image);
        assert.equal(parts[0].src, fruit.image);
      }
      assert.deepEqual(parts.at(-1).children.map(el => el.textContent),
        [fruit.type, fruit.name, fruit.power]);
    });
    if (m.name === 'Marshall D. Teach') assert.equal(fruits.length, 2);
    if (m.name === 'Monkey D. Luffy') assert.match(fruits[0].name, /Nika/);
    if (m.name === 'Roronoa Zoro') assert.equal(fruits.length, 0);
    assert.ok(m.haki.every(type => ['Observação','Armamento','Rei'].includes(type)));
    const displayed = find('#types').children.map(item => item.textContent ?? item);
    assert.deepEqual(displayed, m.haki.length ? m.haki : ['Não confirmado']);
    if (m.name === 'Monkey D. Luffy') assert.deepEqual(displayed, ['Observação','Armamento','Rei']);
    if (m.name === 'Usopp') assert.deepEqual(displayed, ['Observação']);
    if (m.name === 'Nami') assert.deepEqual(displayed, ['Não confirmado']);
    const description = m.description.trim();
    assert.ok(description && !descriptions.has(description), m.name);
    assert.equal(find('p').textContent, description);
    descriptions.add(description);
    find('#next').onclick();
    count++;
  }
  assert.equal(index,0);
  find('#previous').onclick();
  assert.equal(index,crew.members.length-1);
  picker.selectedIndex=Math.min(2,crew.members.length-1);
  picker.onchange();
  assert.equal(index,Math.min(2,crew.members.length-1));
}
find('#open-ranking').onclick();
assert.ok(ranking.open);
const rows = find('#ranking-list').children;
const entries = getRanking(crews);
assert.equal(rows.length, new Set(crews.flatMap(g => g.members.filter(m => m.bounty).map(m => m.name))).size);
assert.equal(entries[0].member.name, 'Gol D. Roger');
assert.equal(getRanking([{ members: [{name:'A',bounty:1},{name:'A',bounty:2}] }])[0].member.bounty, 2);
for (const [i,row] of rows.entries()) {
  const {member,group} = entries[i];
  if (i) assert.ok(entries[i-1].member.bounty >= member.bounty);
  const button = row.children[0];
  assert.equal(button.children[0].textContent, (entries.findIndex(e => e.member.bounty === member.bounty)+1)+'º');
  button.onclick();
  assert.ok(!ranking.open);
  assert.equal(crew,group);
  assert.equal(find('article h2').textContent,member.name);
  find('#open-ranking').onclick();
}
find('#close-ranking').onclick();
assert.ok(!ranking.open);
find('#open-crews').onclick();
assert.equal(results.children.length, crews.length);
search.value='doFlamingo';
search.oninput();
results.children[0].children[0].onclick();
assert.equal(crew.name, 'Piratas Donquixote');
assert.equal(find('article h2').textContent,'Donquixote Doflamingo');
find('#open-haki').onclick();
assert.ok(catalog.open && filter.hidden && !hakiFilter.hidden);
const allMembers = crews.flatMap(group => group.members);
const hakiUsers = new Set(allMembers.filter(m => m.haki.length).map(m => m.name));
assert.equal(results.children.length, hakiUsers.size);
for (const type of ['Observação', 'Armamento', 'Rei']) {
  hakiFilter.value = type;
  hakiFilter.onchange();
  const expected = new Set(allMembers.filter(m => m.haki.includes(type)).map(m => m.name));
  const items = [...results.children];
  assert.equal(items.length, expected.size);
  for (const row of items) {
    const button = row.children[0];
    const name = button.children[1].children[0].textContent;
    assert.ok(expected.delete(name), name);
    if (!catalog.open) catalog.showModal();
    button.onclick();
    assert.equal(find('article h2').textContent, name);
    assert.ok(!catalog.open && crew.members[index].haki.includes(type));
    assert.deepEqual(button.children[1].children[2].children.map(b => b.textContent), crew.members[index].haki);
  }
  console.log(type, items.length);
}
find('#open-haki').onclick();
assert.equal(hakiFilter.value, '');
hakiFilter.value = 'Observação';
search.value = 'fuJiToRa';
search.oninput();
assert.equal(results.children.length, 1);
results.children[0].children[0].onclick();
assert.equal(find('article h2').textContent, 'Issho');
find('#open-haki').onclick();
search.value = 'Nami';
search.oninput();
assert.equal(results.children.length, 0);
find('#close-catalog').onclick();
console.log(hakiUsers.size, 'Haki users OK');
find('#open-fruits').onclick();
assert.equal(results.children.length, Object.values(fruitsByName).flat().length);
for (const type of new Set(fruitEntries.map(e => e.type))) {
  filter.value = type;
  filter.onchange();
  const filtered = fruitEntries.filter(e => e.type === type);
  assert.equal(results.children.length, filtered.length);
  const items = [...results.children];
  items.forEach((row, i) => {
    catalog.showModal();
    row.children[0].onclick();
    assert.ok(!catalog.open);
    assert.equal(find('article h2').textContent, filtered[i].subtitle);
    assert.equal(crew,filtered[i].group);
  });
}
find('#open-fruits').onclick();
filter.value = 'Zoan*';
filter.onchange();
assert.equal(results.children.length, fruitEntries.filter(e => e.type.startsWith('Zoan')).length);
filter.value='Paramecia';
search.value='corazon';
search.oninput();
assert.equal(results.children.length,1);
search.value='gura gura';
search.oninput();
assert.equal(results.children.length,2);
search.value='xyz123';
search.oninput();
assert.equal(results.children.length,0);
find('#close-catalog').onclick();
assert.ok(!catalog.open);
for (const [term, group, name] of [
  ['Fujitora', 'Marinha', 'Issho'],
  ['Rob Lucci', 'Governo Mundial', 'Rob Lucci'],
  ['Belo Betty', 'Exército Revolucionário', 'Belo Betty']
]) {
  find('#open-crews').onclick();
  search.value = term;
  search.oninput();
  results.children[0].children[0].onclick();
  assert.equal(crew.name, group);
  assert.equal(find('article h2').textContent, name);
}
const navy = crews.find(g => g.name === 'Marinha');
chooseCrew(navy);
assert.equal(find('#reward-source').textContent, 'Cross Guild');
assert.equal(find('#reward').textContent, '฿ 5.000.000.000');
showMember(navy.members.findIndex(m => m.name === 'Tsuru'));
assert.match(find('#reward').textContent, /Pelo menos/);
assert.ok(!entries.some(e => e.member.name === 'Tsuru'));
chooseCrew(crews[0]);
assert.ok(find('#reward-source').hidden);
find('#open-characters').onclick();
assert.ok(!characterFilters.hidden && filter.hidden && hakiFilter.hidden);
const uniqueNames = new Set(allMembers.filter(m => !m.collective).map(m => m.name));
assert.equal(results.children.length, uniqueNames.size);
assert.equal(new Set(results.children.map(row => row.children[0].children[1].children[0].textContent)).size, uniqueNames.size);
const listedNames = () => results.children.map(row => row.children[0].children[1].children[0].textContent);
const alphabetical = [...uniqueNames].sort((a,b) => a.localeCompare(b,'pt-BR'));
assert.deepEqual(listedNames(), alphabetical);
controls.order.value = 'name-desc';
controls.order.onchange();
assert.deepEqual(listedNames(), alphabetical.reverse());
for (const order of ['reward-desc', 'reward-asc']) {
  controls.order.value = order;
  controls.order.onchange();
  const sorted = characterResults('').entries;
  assert.deepEqual(listedNames(), sorted.map(item => item.title));
  assert.ok(sorted[0].amount > 0 && sorted.at(-1).amount == null);
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i-1], next = sorted[i];
    if (prev.amount == null) assert.ok(next.amount == null);
    if (next.amount != null) {
      assert.ok(order === 'reward-desc' ? prev.amount >= next.amount : prev.amount <= next.amount);
      if (next.amount === prev.amount) assert.ok(byName(prev.title, next.title) <= 0);
    }
  }
}
controls.crew.value = 'Chapéus de Palha';
controls.crew.onchange();
assert.equal(listedNames()[0], 'Tony Tony Chopper');
controls.order.value = 'reward-desc';
controls.order.onchange();
assert.equal(listedNames()[0], 'Monkey D. Luffy');
assert.equal(results.children.length, 10);
find('#reset-characters').onclick();
assert.equal(controls.order.value, '');
search.value = 'doFLAmIngo';
controls.crew.value = 'Piratas Donquixote';
controls.haki.value = 'Rei';
controls.fruit.value = 'name:Ito Ito no Mi';
controls.min.value = '340000000';
controls.min.oninput();
assert.equal(controls.min.value,'340.000.000');
controls.max.value = '340.000.000';
controls.max.oninput();
assert.equal(results.children.length,1);
results.children[0].children[0].onclick();
assert.equal(crew.name, 'Piratas Donquixote');
assert.equal(find('article h2').textContent, 'Donquixote Doflamingo');
find('#open-characters').onclick();
assert.equal(results.children.length, uniqueNames.size);
search.value = 'corazon';
controls.crew.value = 'Marinha';
controls.crew.onchange();
assert.equal(results.children.length,1);
results.children[0].children[0].onclick();
assert.equal(crew.name, 'Marinha');
assert.equal(find('article h2').textContent,'Donquixote Rosinante');
find('#open-characters').onclick();
search.value = 'luffy';
controls.fruit.value = 'type:Zoan*';
controls.fruit.onchange();
assert.equal(results.children.length,1);
controls.min.value = '3000000001';
controls.min.oninput();
assert.equal(results.children.length,0);
controls.max.value = '100';
controls.max.oninput();
assert.match(find('#result-count').textContent,/mínimo/);
controls.bounty.value = 'unknown';
controls.bounty.onchange();
assert.ok(controls.min.disabled && controls.max.disabled && !controls.min.value);
assert.equal(results.children.length,0);
find('#reset-characters').onclick();
assert.ok(!controls.min.disabled && !controls.max.disabled);
assert.equal(results.children.length, uniqueNames.size);
controls.bounty.value = 'minimum';
controls.min.value = '500000000';
controls.max.value = '500000000';
controls.haki.value = 'Armamento';
controls.crew.value = 'Marinha';
controls.bounty.onchange();
assert.ok(results.children.length > 0);
for (const row of results.children) {
  assert.ok(row.children[0].children[1].children.some(c => c.textContent?.includes('≥ ฿ 500.000.000')));
}
find('#close-catalog').onclick();
find('#open-crews').onclick();
assert.ok(characterFilters.hidden);
assert.equal(results.children.length, crews.length);
find('#close-catalog').onclick();
find('#open-favorites').onclick();
assert.equal(results.children.length, 0);
assert.match(find('#result-count').textContent, /estrela/);
find('#close-catalog').onclick();
chooseCrew(crews[0]);
favoriteButton.onclick();
assert.equal(favoriteButton.textContent, '★');
const don = crews.find(g => g.name === 'Piratas Donquixote');
const lawIndex = don.members.findIndex(m => m.name === 'Trafalgar D. Water Law');
chooseCrew(don, lawIndex);
favoriteButton.onclick();
assert.equal(find('#favorite-count').textContent, '2');
chooseCrew(crews.find(g => g.members[0].name === 'Trafalgar D. Water Law'));
assert.equal(favoriteButton.textContent, '★');
favorites = loadFavorites();
find('#open-favorites').onclick();
assert.equal(results.children.length, 2);
search.value = 'donquixote';
search.oninput();
assert.equal(results.children.length, 1);
results.children[0].children[0].onclick();
assert.equal(crew, don);
assert.equal(index, lawIndex);
favoriteButton.onclick();
assert.equal(favoriteButton.textContent, '☆');
assert.deepEqual([...loadFavorites().keys()], ['Monkey D. Luffy']);
chooseCrew(crews[0]);
favoriteButton.onclick();
assert.equal(loadFavorites().size, 0);
assert.equal(find('#favorite-count').textContent, '0');
chooseCrew(crews.find(g => g.members[0].collective));
assert.ok(favoriteButton.hidden);
chooseCrew(crews[0]);
const write = localStorage.setItem;
localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
favoriteButton.onclick();
assert.ok(!find('#favorite-warning').hidden);
assert.equal(loadFavorites().size, 0);
localStorage.setItem = write;
favoriteButton.onclick();
assert.ok(find('#favorite-warning').hidden);
console.log('Favoritos OK');
recruitSearch.value = 'doflamingo';
recruitGroup.value = '';
find('#open-builder').onclick();
crewName.value = 'Piratas da Lua';
crewName.oninput();
const firstFlag = find('#flag-preview').src;
assert.equal(firstFlag, designFlag(crewName.value,0).flag);
assert.ok(decodeURIComponent(firstFlag).includes('>PL</text>'));
find('#generate-flag').onclick();
assert.notEqual(firstFlag, find('#flag-preview').src);
const recruit = find('#recruits').children[0];
assert.match(recruit.dataset.name,/Doflamingo/);
recruit.onclick();
const second = crews[0].members[0].name;
changeMember(second);
changeMember(second,true);
assert.deepEqual(readCrew().names,[second,recruit.dataset.name]);
find('#show-crew').onclick();
assert.equal(crew.name, crewName.value);
assert.equal(crew.members.length,2);
showMember(1);
assert.equal(find('article h2').textContent,recruit.dataset.name);
changeMember(second);
changeMember(recruit.dataset.name);
find('#close-builder').onclick();
assert.equal(crew,crews[0]);
assert.equal(readCrew().names.length,0);
console.log('Editor de tripulação OK');
console.log(uniqueNames.size, 'characters OK');
console.log(count,'cards OK,',rows.length,'ranking entries OK,',fruitEntries.length,'fruit links OK');
`);
