import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Check, Sparkles } from "lucide-react";
import { requisicao } from "../api";

export default function Cadastro() {
    const navegar = useNavigate();
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [profissao, setProfissao] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmar, setConfirmar] = useState("");
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function cadastrar(e) {
        e.preventDefault();
        setErro("");
        setCarregando(true);
        try {
            await requisicao("/cadastro", { nome, email, profissao, senha, confirmar_senha: confirmar }, "POST");
            navegar("/painel");
        } catch (error) {
            setErro(error.message);
        } finally {
            setCarregando(false);
        }
    }

    return <div className="auth-page"><div className="auth-side"><Link to="/" className="logo"><span className="logo-icon">C</span>CADENZA</Link><div className="auth-side-content"><span className="auth-tag"><Sparkles size={15}/> SUA ROTINA, EM HARMONIA</span><h1>Um novo jeito<span> de organizar</span> seu trabalho.</h1><p>Clientes, agenda e finanças. Tudo em um espaço feito para acompanhar você.</p><div className="auth-benefits"><div><Check/> Organização em um só lugar</div><div><Check/> Gestão simples e intuitiva</div><div><Check/> Mais clareza para sua rotina</div></div></div><div className="auth-side-footer">CADENZA · PROFESSIONAL MANAGEMENT</div><div className="auth-decoration"></div></div><div className="auth-form-side"><Link to="/" className="back-link"><ArrowLeft size={16}/> Voltar ao início</Link><div className="auth-form-container"><div className="auth-form-heading"><span className="section-label">CRIE SUA CONTA</span><h2>Comece sua jornada.</h2><p>Preencha seus dados para criar seu espaço profissional.</p></div><form onSubmit={cadastrar} className="auth-form"><div className="form-group"><label>Nome completo</label><input type="text" placeholder="Seu nome completo" value={nome} onChange={e => setNome(e.target.value)} required/></div><div className="form-group"><label>E-mail</label><input type="email" placeholder="seuemail@exemplo.com" value={email} onChange={e => setEmail(e.target.value)} required/></div><div className="form-group"><label>Profissão</label><select value={profissao} onChange={e => setProfissao(e.target.value)} required><option value="">Selecione sua profissão</option><option>Contabilista</option><option>Contador(a)</option><option>Advogado(a)</option><option>Cabeleireiro(a)</option><option>Esteticista</option><option>Psicólogo(a)</option><option>Consultor(a)</option><option>Designer</option><option>Manicure</option><option>Outro</option></select></div><div className="form-group"><label>Senha</label><div className="password-input"><input type={mostrarSenha ? "text" : "password"} placeholder="Crie uma senha com 8 caracteres" value={senha} onChange={e => setSenha(e.target.value)} minLength={8} required/><button type="button" onClick={() => setMostrarSenha(!mostrarSenha)}>{mostrarSenha ? <EyeOff/> : <Eye/>}</button></div></div><div className="form-group"><label>Confirmar senha</label><input type="password" placeholder="Digite sua senha novamente" value={confirmar} onChange={e => setConfirmar(e.target.value)} required/></div>{erro && <div className="form-error">{erro}</div>}<button className="button button-primary auth-submit" disabled={carregando}>{carregando ? "Criando sua conta..." : "Criar minha conta"}</button></form><div className="auth-bottom">Já possui uma conta? <Link to="/login">Entrar</Link></div><div className="auth-security"><Check size={14}/> Seus dados são protegidos e utilizados para disponibilizar sua conta.</div></div></div></div>;
}
