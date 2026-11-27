import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Check, Sparkles } from "lucide-react";
import { requisicao } from "../api";

export default function Login() {
    const navegar = useNavigate();
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [mostrar, setMostrar] = useState(false);
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function entrar(e) {
        e.preventDefault();
        setErro("");
        setCarregando(true);
        try {
            await requisicao("/login", { email, senha }, "POST");
            navegar("/painel");
        } catch (error) {
            setErro(error.message);
        } finally {
            setCarregando(false);
        }
    }

    return <div className="auth-page"><div className="auth-side"><Link to="/" className="logo"><span className="logo-icon">C</span>CADENZA</Link><div className="auth-side-content"><span className="auth-tag"><Sparkles size={15}/> BEM-VINDA DE VOLTA</span><h1>Seu espaço.<span> Seu ritmo.</span> Sua organização.</h1><p>Tudo o que você precisa para acompanhar sua rotina profissional, sempre ao seu alcance.</p></div><div className="auth-side-footer">CADENZA · PROFESSIONAL MANAGEMENT</div><div className="auth-decoration"></div></div><div className="auth-form-side"><Link to="/" className="back-link"><ArrowLeft size={16}/> Voltar ao início</Link><div className="auth-form-container"><div className="auth-form-heading"><span className="section-label">ACESSO À PLATAFORMA</span><h2>Que bom ter você aqui.</h2><p>Entre na sua conta para continuar.</p></div><form onSubmit={entrar} className="auth-form"><div className="form-group"><label>E-mail</label><input type="email" placeholder="seuemail@exemplo.com" value={email} onChange={e => setEmail(e.target.value)} required/></div><div className="form-group"><label>Senha</label><div className="password-input"><input type={mostrar ? "text" : "password"} placeholder="Sua senha" value={senha} onChange={e => setSenha(e.target.value)} required/><button type="button" onClick={() => setMostrar(!mostrar)}>{mostrar ? <EyeOff/> : <Eye/>}</button></div></div>{erro && <div className="form-error">{erro}</div>}<button className="button button-primary auth-submit" disabled={carregando}>{carregando ? "Entrando..." : "Entrar na minha conta"}</button></form><div className="auth-bottom">Ainda não possui uma conta? <Link to="/cadastro">Criar conta</Link></div></div></div></div>;
}
