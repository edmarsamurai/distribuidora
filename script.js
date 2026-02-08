let produtos = JSON.parse(localStorage.getItem('produtos')) || [];
let historico = JSON.parse(localStorage.getItem('historico')) || [];
let proximoPedido = parseInt(localStorage.getItem('proximoPedido')) || 1;
let itensVendaAtual = [];
let totalGeral = 0;

window.onload = () => {
    document.getElementById('displayNumPedido').innerText = proximoPedido;
    listarEstoque();
    atualizarSelect();
    listarHistorico();
};

function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(t => t.style.display = 'none');
    document.querySelectorAll('.tabs-mobile button').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).style.display = 'block';
    document.getElementById('btn-' + tabId.split('-')[1]).classList.add('active');
}

function cadastrarProduto() {
    const p = {
        codigo: document.getElementById('cadCodigo').value,
        nome: document.getElementById('cadNome').value,
        preco: parseFloat(document.getElementById('cadPreco').value),
        estoque: parseInt(document.getElementById('cadEstoque').value)
    };
    if(!p.nome || isNaN(p.preco)) return alert("Preencha Nome e Preço!");
    produtos.push(p);
    salvar();
    listarEstoque();
    atualizarSelect();
    alert("Produto Salvo!");
}

function listarEstoque() {
    document.getElementById('corpoEstoque').innerHTML = produtos.map((p, i) => `
        <tr><td>${p.codigo}</td><td>${p.nome}</td><td>${p.estoque}</td>
        <td><button onclick="excluirProd(${i})" style="color:red; background:none; border:none; font-weight:bold;">X</button></td></tr>`).join('');
}

function excluirProd(i) { if(confirm("Excluir?")) { produtos.splice(i,1); salvar(); listarEstoque(); atualizarSelect(); } }

function atualizarSelect() {
    const s = document.getElementById('selectProduto');
    s.innerHTML = '<option value="">Bebida...</option>' + 
        produtos.map(p => `<option value="${p.codigo}">${p.nome} - R$${p.preco.toFixed(2)}</option>`).join('');
}

function adicionarItem() {
    const cod = document.getElementById('selectProduto').value;
    const qtd = parseInt(document.getElementById('qtdProduto').value);
    const p = produtos.find(item => item.codigo === cod);

    if(!p || p.estoque < qtd) return alert("Estoque insuficiente!");

    p.estoque -= qtd;
    const subtotal = p.preco * qtd;
    totalGeral += subtotal;
    itensVendaAtual.push({ qtd, nome: p.nome, preco: p.preco, subtotal });

    document.querySelector('#tabelaVendaAtual tbody').innerHTML += `<tr><td>${qtd}</td><td>${p.nome}</td><td>R$ ${subtotal.toFixed(2)}</td></tr>`;
}

function finalizarEVender() {
    if(itensVendaAtual.length === 0) return alert("Adicione itens!");
    const pedido = {
        numero: proximoPedido,
        data: new Date().toLocaleString(),
        cliente: document.getElementById('nomeCliente').value || "Final",
        tel: document.getElementById('telCliente').value || "",
        rua: document.getElementById('enderecoCliente').value || "",
        local: `${document.getElementById('bairro').value} ${document.getElementById('cidade').value}`,
        itens: itensVendaAtual, total: totalGeral
    };
    historico.push(pedido);
    proximoPedido++;
    salvar();
    gerarReciboVisual(pedido);
    setTimeout(() => { window.print(); location.reload(); }, 300);
}

function gerarReciboVisual(p) {
    document.getElementById('numPedido').innerText = p.numero;
    document.getElementById('dataRecibo').innerText = p.data;
    document.getElementById('resCliente').innerText = p.cliente;
    document.getElementById('resTel').innerText = p.tel;
    document.getElementById('resRua').innerText = p.rua;
    document.getElementById('resLocal').innerText = p.local;
    document.getElementById('valorTotal').innerText = p.total.toFixed(2);
    document.querySelector('#tabelaItensRecibo tbody').innerHTML = p.itens.map(i => `<tr><td>${i.qtd}</td><td>${i.nome}</td><td>R$ ${i.subtotal.toFixed(2)}</td></tr>`).join('');
}

function listarHistorico() {
    document.getElementById('corpoHistorico').innerHTML = historico.map((p, i) => `
        <tr><td>#${p.numero}</td><td>${p.cliente}</td><td>R$${p.total.toFixed(2)}</td>
        <td>
            <button onclick="enviarZap(${i})" style="background:#25d366; border:none; color:white; padding:5px; border-radius:5px;">Zap</button>
            <button onclick="removerPedido(${i})" style="background:none; border:none; color:red; font-weight:bold;">X</button>
        </td></tr>`).join('');
}

function enviarZap(i) {
    const p = historico[i];
    const msg = `Pedido: #${p.numero}\nCliente: ${p.cliente}\nTotal: R$ ${p.total.toFixed(2)}`;
    window.open(`https://api.whatsapp.com/send?phone=55${p.tel}&text=${encodeURIComponent(msg)}`);
}

function removerPedido(i) { if(confirm("Excluir pedido?")) { historico.splice(i, 1); salvar(); listarHistorico(); } }

function limparHistoricoCompleto() { if(confirm("Limpar TODO o histórico?")) { historico = []; salvar(); listarHistorico(); } }

function salvar() {
    localStorage.setItem('produtos', JSON.stringify(produtos));
    localStorage.setItem('historico', JSON.stringify(historico));
    localStorage.setItem('proximoPedido', proximoPedido);
}

function limparTudo() { if(confirm("Limpar tela?")) location.reload(); }