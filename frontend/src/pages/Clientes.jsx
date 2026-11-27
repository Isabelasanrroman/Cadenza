import React, { useEffect, useState } from "react";
import { Search, Plus, Pencil, Trash2, History, X, Users } from "lucide-react";
import Layout from "../components/Layout";
import { requisicao, formatarData, formatarDinheiro } from "../api";

const vazio = { nome: "", email: "", telefone: "", necessidade: "", observacoes: "", foto: "" };

function lerImagem(arquivo, setFoto) {
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => setFoto(leitor.result);
    leitor.readAsDataURL(arquivo);
}

export default function Clientes() {
    const [lista, setLista] = useState([]);
    const [busca, setBusca] = useState("");
    const [formAberto, setFormAberto] = useState(false);
    const [editando, setEditando] = useState(null);
    const [form, setForm] = useState(vazio);
    const [historicoCliente, setHistoricoCliente] = useState(null);
    const [historico, setHistorico] = useState([]);
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    async function carregar() {
        try { setLista(await requisicao("/clientes")); } catch (e) { setErro(e.message); }
    }
    useEffect(() => { carregar(); }, []);

    function novo() { setEditando(null); setForm(vazio); setFormAberto(true); setErro(""); }
    function editar(cliente) { setEditando(cliente.id); setForm({ nome: cliente.nome || "", email: cliente.email || "", telefone: cliente.telefone || "", necessidade: cliente.necessidade || "", observacoes: cliente.observacoes || "", foto: cliente.foto || "" }); setFormAberto(true); setErro(""); }
    async function salvar(e) {
        e.preventDefault(); setSalvando(true); setErro("");
        try { await requisicao(editando ? `/clientes/${editando}` : "/clientes", form, editando ? "PUT" : "POST"); setFormAberto(false); await carregar(); }
        catch (e) { setErro(e.message); }
        finally { setSalvando(false); }
    }
    async function excluir(cliente) {
        if (!window.confirm(`Excluir ${cliente.nome}? Os atendimentos associados também serão excluídos.`)) return;
        try { await requisicao(`/clientes/${cliente.id}`, null, "DELETE"); await carregar(); }
        catch (e) { setErro(e.message); }
    }
    async function abrirHistorico(cliente) {
        setHistoricoCliente(cliente);
        try { setHistorico(await requisicao(`/clientes/${cliente.id}/historico`)); }
        catch (e) { setErro(e.message); setHistorico([]); }
    }

    return <Layout><div className="dashboard-content page-content"><div className="page-heading"><div><span className="dashboard-eyebrow">SUA CARTEIRA</span><h1>Clientes</h1><p>Organize contatos e acompanhe o histórico de cada pessoa.</p></div><button className="dashboard-add-button" onClick={novo}><Plus size={17}/> Novo cliente</button></div>{erro && <div className="page-error">{erro}</div>}<div className="list-toolbar"><div className="search-box"><Search size={17}/><input placeholder="Buscar por nome, e-mail ou telefone" value={busca} onChange={e => setBusca(e.target.value)}/></div><span className="list-count">{lista.length} cliente(s)</span></div>
        {lista.filter(c => `${c.nome} ${c.email || ""} ${c.telefone || ""}`.toLowerCase().includes(busca.toLowerCase())).length ? <div className="client-grid">{lista.filter(c => `${c.nome} ${c.email || ""} ${c.telefone || ""}`.toLowerCase().includes(busca.toLowerCase())).map(cliente => <article className="client-card" key={cliente.id}><div className="client-card-top"><div className="client-avatar">{cliente.foto ? <img src={cliente.foto} alt={cliente.nome}/> : cliente.nome.charAt(0).toUpperCase()}</div><div className="client-card-name"><strong>{cliente.nome}</strong><span>{cliente.necessidade || "Cliente CADENZA"}</span></div><div className="client-actions"><button onClick={() => editar(cliente)} title="Editar"><Pencil size={16}/></button><button onClick={() => excluir(cliente)} title="Excluir"><Trash2 size={16}/></button></div></div><div className="client-contact"><span>{cliente.email || "E-mail não informado"}</span><span>{cliente.telefone || "Telefone não informado"}</span></div><div className="client-card-bottom"><button onClick={() => abrirHistorico(cliente)}><History size={15}/> Histórico de atendimentos</button></div></article>)}</div> : <div className="empty-state"><div className="empty-state-icon"><Users size={26}/></div><strong>{busca ? "Nenhum cliente encontrado" : "Sua lista de clientes está vazia"}</strong><span>{busca ? "Tente buscar por outro termo." : "Cadastre seu primeiro cliente para começar a organizar os atendimentos."}</span>{!busca && <button className="button button-primary" onClick={novo}><Plus size={16}/> Cadastrar cliente</button>}</div>}
        {formAberto && <div className="modal-backdrop" onClick={() => setFormAberto(false)}><div className="modal-card" onClick={e => e.stopPropagation()}><div className="modal-heading"><div><span className="section-label">CLIENTES</span><h2>{editando ? "Editar cliente" : "Novo cliente"}</h2></div><button className="modal-close" onClick={() => setFormAberto(false)}><X size={19}/></button></div><form onSubmit={salvar} className="form-grid"><div className="form-group form-full"><label>Nome completo *</label><input value={form.nome} onChange={e => setForm({...form,nome:e.target.value})} required/></div><div className="form-group"><label>E-mail</label><input type="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})}/></div><div className="form-group"><label>Telefone</label><input value={form.telefone} onChange={e => setForm({...form,telefone:e.target.value})}/></div><div className="form-group form-full"><label>Necessidade / serviço</label><input value={form.necessidade} onChange={e => setForm({...form,necessidade:e.target.value})} placeholder="Ex.: consultoria, corte, acompanhamento..."/></div><div className="form-group form-full"><label>Observações</label><textarea rows="3" value={form.observacoes} onChange={e => setForm({...form,observacoes:e.target.value})}/></div><div className="form-group form-full"><label>Foto do cliente</label><input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => lerImagem(e.target.files?.[0], foto => setForm({...form,foto}))}/>{form.foto && <div className="photo-preview"><img src={form.foto} alt="Prévia"/><button type="button" onClick={() => setForm({...form,foto:""})}>Remover foto</button></div>}</div>{erro && <div className="form-error form-full">{erro}</div>}<div className="form-actions form-full"><button type="button" className="button button-outline" onClick={() => setFormAberto(false)}>Cancelar</button><button className="button button-primary" disabled={salvando}>{salvando ? "Salvando..." : "Salvar cliente"}</button></div></form></div></div>}
        {historicoCliente && <div className="modal-backdrop" onClick={() => setHistoricoCliente(null)}><div className="modal-card history-modal" onClick={e => e.stopPropagation()}><div className="modal-heading"><div><span className="section-label">FICHA DO CLIENTE</span><h2>{historicoCliente.nome}</h2></div><button className="modal-close" onClick={() => setHistoricoCliente(null)}><X size={19}/></button></div>{historico.length ? <div className="history-list">{historico.map(item => <div className="history-row" key={item.id}><div><strong>{item.servico}</strong><span>{formatarData(item.data)} · {String(item.hora).slice(0,5)}</span></div><div><strong>{formatarDinheiro(item.valor)}</strong><span>{item.status} · {item.pagamento}</span></div></div>)}</div> : <div className="empty-state compact"><strong>Nenhum atendimento registrado</strong><span>O histórico aparecerá aqui depois dos agendamentos.</span></div>}</div></div>}
    </div></Layout>;
}


