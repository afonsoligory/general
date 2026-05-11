const products = [];
let logoDataUrl = '';

const el = (id) => document.getElementById(id);
const money = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function renderTable() {
  const tbody = el('productsBody');
  tbody.innerHTML = '';
  products.forEach((p, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="checkbox" data-idx="${idx}" ${p.selected ? 'checked' : ''}></td>
      <td>${p.codigo}</td>
      <td>${p.nome}</td>
      <td>${money(p.varejo)}</td>
      <td>${money(p.atacarejo)}</td>
      <td><button data-del="${idx}" class="secondary">Excluir</button></td>`;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('input[type=checkbox]').forEach((c) => {
    c.addEventListener('change', (e) => {
      products[e.target.dataset.idx].selected = e.target.checked;
    });
  });
  tbody.querySelectorAll('button[data-del]').forEach((b) => {
    b.addEventListener('click', (e) => {
      products.splice(Number(e.target.dataset.del), 1);
      renderTable();
    });
  });
}

function addProduct(prod) {
  if (!prod.codigo || !prod.nome) return;
  products.push({ ...prod, selected: true });
  renderTable();
}

el('addManual').addEventListener('click', () => {
  addProduct({
    codigo: el('mCodigo').value.trim(),
    nome: el('mNome').value.trim(),
    varejo: Number(el('mVarejo').value || 0),
    atacarejo: Number(el('mAtacarejo').value || 0),
  });
  ['mCodigo', 'mNome', 'mVarejo', 'mAtacarejo'].forEach((id) => (el(id).value = ''));
});

el('csvFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const text = await file.text();
  const lines = text.split(/\r?\n/).filter(Boolean);
  const header = lines.shift().split(',').map((s) => s.trim().toLowerCase());
  const map = {
    codigo: header.indexOf('codigo'),
    nome: header.indexOf('nome'),
    varejo: header.indexOf('varejo'),
    atacarejo: header.indexOf('atacarejo'),
  };
  lines.forEach((line) => {
    const cols = line.split(',').map((s) => s.trim());
    addProduct({
      codigo: cols[map.codigo] || '',
      nome: cols[map.nome] || '',
      varejo: Number((cols[map.varejo] || '0').replace(',', '.')),
      atacarejo: Number((cols[map.atacarejo] || '0').replace(',', '.')),
    });
  });
});

el('logoFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  logoDataUrl = await new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(file);
  });
});

el('selectAll').addEventListener('click', () => { products.forEach((p) => (p.selected = true)); renderTable(); });
el('clearSel').addEventListener('click', () => { products.forEach((p) => (p.selected = false)); renderTable(); });

el('renderBtn').addEventListener('click', () => {
  const area = el('printArea');
  const w = Number(el('labelW').value || 90);
  const h = Number(el('labelH').value || 50);
  area.style.setProperty('--label-width', `${w}mm`);
  area.style.setProperty('--label-height', `${h}mm`);
  area.innerHTML = '';

  products.filter((p) => p.selected).forEach((p) => {
    const d = document.createElement('div');
    d.className = 'label';
    d.innerHTML = `
      ${logoDataUrl ? `<img class="logo" src="${logoDataUrl}" alt="logo" />` : ''}
      <div class="code">CÓD: ${p.codigo}</div>
      <div class="name">${p.nome}</div>
      <div class="prices">
        <div class="pbox"><div class="t">Varejo</div><div class="v">${money(p.varejo)}</div></div>
        <div class="pbox"><div class="t">Atacarejo</div><div class="v">${money(p.atacarejo)}</div></div>
      </div>`;
    area.appendChild(d);
  });
});

el('printBtn').addEventListener('click', () => window.print());

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
