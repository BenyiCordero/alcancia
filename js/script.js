const VALID = [1, 2, 5, 10, 20, 50, 100, 200, 500];
const LS_KEY = 'alcancia_movimientos_simple_v1';

const $ = id => document.getElementById(id);
const format = n => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

function read() {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    try { return JSON.parse(raw) } catch { return [] }
}
function save(arr) {
    localStorage.setItem(LS_KEY, JSON.stringify(arr));
}

function totals(movs) {
    let inT = 0, outT = 0;
    movs.forEach(m => m.type === 'in' ? inT += m.amount : outT += m.amount);
    return { inT, outT, balance: inT - outT };
}

function add(type, amount) {
    amount = Number(amount);
    if (!Number.isFinite(amount) || amount <= 0) { alert('Cantidad inválida'); return false; }

    const movs = read();
    const { balance } = totals(movs);
    if (type === 'out' && amount > balance) { alert('Saldo insuficiente'); return false; }

    const m = { id: Date.now(), type, amount, date: new Date().toISOString() };
    movs.unshift(m);
    save(movs);
    render();
    return true;
}

function render() {
    const movs = read();
    const t = totals(movs);

    $('totalIn').textContent = format(t.inT);
    $('totalOut').textContent = format(t.outT);
    $('balance').textContent = format(t.balance);
    $('count').textContent = movs.length;

    const cont = $('movements');
    cont.innerHTML = '';
    if (movs.length === 0) {
        cont.innerHTML = '<div style="color:#666;padding:8px">Sin movimientos todavía.</div>';
        return;
    }
    movs.forEach(m => {
        const div = document.createElement('div');
        div.className = 'mov-item ' + (m.type === 'in' ? 'in' : 'out');
        div.innerHTML = `
        <div>
        <div style="font-weight:700">${m.type === 'in' ? 'Ahorro' : 'Retiro'}</div>
        <div style="font-size:12px;color:#666">${new Date(m.date).toLocaleString()}</div>
        </div>
        <div style="text-align:right">
        <div style="font-weight:700">${format(m.amount)}</div>
        <div style="font-size:12px;color:#666">id:${m.id}</div>
        </div>
    `;
        cont.appendChild(div);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.createElement('div');
    grid.className = 'grid';
    VALID.forEach(v => {
        const btn = document.createElement('button');
        btn.className = 'money-btn';
        btn.textContent = '$' + v;
        btn.addEventListener('click', () => add('in', v));
        grid.appendChild(btn);
    });
    document.getElementById('moneyGrid').appendChild(grid);

    $('btnAddCustom').addEventListener('click', () => {
        const val = Number($('customAmount').value);
        if (add('in', val)) $('customAmount').value = '';
    });

    $('btnWithdraw').addEventListener('click', () => {
        const val = Number($('withdrawAmount').value);
        if (add('out', val)) $('withdrawAmount').value = '';
    });

    render();
});
