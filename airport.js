const airportRows = [...document.querySelectorAll('#airport-rows tr')];
const airportSearch = document.querySelector('#airport-search');
const airportScene = document.querySelector('#airport-scene');
const airportStatus = document.querySelector('#airport-status');
const airportSort = document.querySelector('#airport-sort');
const airportCount = document.querySelector('#airport-count');
const airportEmpty = document.querySelector('#airport-empty');

const statusLabels = {
  review: '来源有测评',
  pending: '待核验资料',
  sponsor: '来源商业展示',
  risk: '来源风险观察',
};

function renderAirportRows() {
  const query = airportSearch.value.trim().toLocaleLowerCase();
  const scene = airportScene.value;
  const status = airportStatus.value;
  const matches = airportRows.filter((row) => {
    const textMatches = !query || row.dataset.search.toLocaleLowerCase().includes(query);
    const sceneMatches = scene === 'all' || row.dataset.tags.split(' ').includes(scene);
    const statusMatches = status === 'all' || row.dataset.status === status;
    return textMatches && sceneMatches && statusMatches;
  });

  matches.sort((a, b) => {
    if (airportSort.value === 'name') return a.dataset.name.localeCompare(b.dataset.name, 'zh-CN');
    if (airportSort.value === 'price') {
      const aPrice = Number(a.dataset.monthly) || Number.POSITIVE_INFINITY;
      const bPrice = Number(b.dataset.monthly) || Number.POSITIVE_INFINITY;
      return aPrice - bPrice || a.dataset.name.localeCompare(b.dataset.name, 'zh-CN');
    }
    return Number(a.dataset.order) - Number(b.dataset.order);
  });

  const visible = new Set(matches);
  airportRows.forEach((row) => { row.hidden = !visible.has(row); });
  matches.forEach((row) => document.querySelector('#airport-rows').append(row));
  airportCount.textContent = String(matches.length);
  airportEmpty.hidden = matches.length > 0;
}

airportSearch.addEventListener('input', renderAirportRows);
airportScene.addEventListener('change', renderAirportRows);
airportStatus.addEventListener('change', renderAirportRows);
airportSort.addEventListener('change', renderAirportRows);
document.querySelector('#airport-reset').addEventListener('click', () => {
  airportSearch.value = '';
  airportScene.value = 'all';
  airportStatus.value = 'all';
  airportSort.value = 'default';
  renderAirportRows();
});

document.querySelectorAll('[data-scene]').forEach((button) => {
  button.addEventListener('click', () => {
    airportScene.value = button.dataset.scene;
    airportStatus.value = 'all';
    airportSearch.value = '';
    renderAirportRows();
    document.querySelector('#airport-directory').scrollIntoView({ behavior: 'smooth' });
  });
});

window.airports.forEach((item, index) => {
  const row = document.createElement('tr');
  row.id = `provider-${index + 1}`;
  row.dataset.order = String(index);
  row.dataset.name = item.name;
  row.dataset.status = item.status;
  row.dataset.monthly = String(item.monthly || '');
  row.dataset.tags = item.tags.join(' ');
  row.dataset.search = `${item.name} ${item.line} ${item.client} ${item.price} ${item.note}`;

  const nameCell = document.createElement('td');
  nameCell.innerHTML = `<strong class="provider-name"></strong><span class="status-badge"></span><small class="provider-note"></small>`;
  nameCell.querySelector('.provider-name').textContent = item.name;
  const badge = nameCell.querySelector('.status-badge');
  badge.textContent = statusLabels[item.status];
  badge.dataset.status = item.status;
  nameCell.querySelector('.provider-note').textContent = item.note;

  const lineCell = document.createElement('td');
  lineCell.textContent = item.line;
  const clientCell = document.createElement('td');
  clientCell.textContent = item.client;
  const priceCell = document.createElement('td');
  priceCell.textContent = item.price;
  const noteCell = document.createElement('td');
  noteCell.textContent = item.status === 'risk'
    ? '先查看来源事件，不建议直接下单'
    : item.tags.includes('trial')
      ? '先确认试用门槛和流量规则'
      : item.tags.includes('usage')
        ? '核对流量有效期与倍率'
        : '价格、节点与条款以当前公告为准';

  row.append(nameCell, lineCell, clientCell, priceCell, noteCell);
  document.querySelector('#airport-rows').append(row);
});

renderAirportRows();
