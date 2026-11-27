import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Users, Wallet, ChartNoAxesCombined, Check, Sparkles, Clock3, ShieldCheck, Menu } from "lucide-react";

export default function Landing() {
    return (
        <div className="landing">
            <header className="header">
                <Link to="/" className="logo"><span className="logo-icon">C</span>CADENZA</Link>
                <nav className="nav"><a href="#recursos">Recursos</a><a href="#sobre">Sobre</a><a href="#beneficios">Benefícios</a></nav>
                <div className="header-actions"><Link to="/login" className="login-link">Entrar</Link><Link to="/cadastro" className="button button-dark">Começar agora <ArrowRight size={16}/></Link></div>
                <button className="mobile-menu" onClick={() => document.querySelector(".nav")?.classList.toggle("nav-open")}><Menu size={21}/></button>
            </header>
            <main>
                <section className="hero">
                    <div className="hero-content">
                        <div className="hero-tag"><Sparkles size={14}/> ORGANIZAÇÃO E GESTÃO PROFISSIONAL</div>
                        <h1>Sua rotina profissional.<span> Em perfeita harmonia.</span></h1>
                        <p className="hero-description">Clientes, agenda e finanças organizados em uma única plataforma. Mais clareza para administrar. Mais tranquilidade para evoluir.</p>
                        <div className="hero-buttons"><Link to="/cadastro" className="button button-primary">Quero começar agora <ArrowRight size={17}/></Link><Link to="/login" className="button button-outline">Já tenho uma conta</Link></div>
                        <div className="hero-trust"><ShieldCheck size={16}/><span>Seus dados, organizados com segurança.</span></div>
                    </div>
                    <div className="hero-visual">
                        <div className="visual-decoration decoration-one"></div><div className="visual-decoration decoration-two"></div>
                        <div className="dashboard-preview">
                            <div className="preview-top"><div><span className="preview-small">SUA ROTINA PROFISSIONAL</span><h3>Bem-vinda à CADENZA <span>✦</span></h3></div><div className="preview-avatar">C</div></div>
                            <div className="preview-cards"><div className="preview-card"><span>Atendimentos</span><strong>—</strong><small>Para hoje</small><div className="mini-icon pink"><CalendarDays size={17}/></div></div><div className="preview-card"><span>Clientes</span><strong>—</strong><small>Em sua carteira</small><div className="mini-icon green"><Users size={17}/></div></div></div>
                            <div className="preview-revenue"><div className="revenue-header"><span>Resumo financeiro</span><span className="revenue-badge">Financeiro</span></div><strong>Seus dados em um só lugar</strong><div className="chart"><div style={{height:"35%"}}></div><div style={{height:"50%"}}></div><div style={{height:"42%"}}></div><div style={{height:"68%"}}></div><div style={{height:"55%"}}></div><div style={{height:"78%"}}></div><div style={{height:"95%"}}></div><div style={{height:"72%"}}></div><div style={{height:"100%"}}></div><div style={{height:"82%"}}></div><div style={{height:"90%"}}></div><div style={{height:"100%"}}></div></div></div>
                            <div className="preview-appointment"><div className="appointment-heading"><span>Organize seus horários</span><Clock3 size={15}/></div><div className="appointment-person"><div className="person-avatar">C</div><div><strong>Agenda integrada</strong><small>Clientes e compromissos</small></div><span className="appointment-time">✦</span></div></div>
                        </div>
                        <div className="floating-note"><div className="floating-check"><Check size={17}/></div><div><strong>Agenda organizada</strong><span>Seu dia em perfeita ordem</span></div></div>
                    </div>
                </section>
                <section className="brand-strip"><span>UMA PLATAFORMA COMPLETA PARA SUA ROTINA</span><div><span>GESTÃO</span><span>ORGANIZAÇÃO</span><span>PRATICIDADE</span><span>CONTROLE</span></div></section>
                <section className="features-section" id="recursos"><div className="section-heading"><span className="section-label">SEU NEGÓCIO, MAIS ORGANIZADO</span><h2>Tudo o que você precisa.<span> Em um só lugar.</span></h2><p>Recursos pensados para facilitar sua rotina e ajudar você a administrar seu trabalho.</p></div>
                    <div className="feature-grid"><article className="feature-card feature-pink"><div className="feature-icon"><CalendarDays/></div><h3>Agenda inteligente</h3><p>Organize seus compromissos, acompanhe seus horários e tenha seu dia sempre planejado.</p><span className="feature-number">01</span></article><article className="feature-card feature-white"><div className="feature-icon"><Users/></div><h3>Gestão de clientes</h3><p>Mantenha informações, contatos e históricos de atendimento organizados em fichas individuais.</p><span className="feature-number">02</span></article><article className="feature-card feature-green"><div className="feature-icon"><Wallet/></div><h3>Controle financeiro</h3><p>Acompanhe receitas, despesas e resultados com mais clareza e facilidade.</p><span className="feature-number">03</span></article><article className="feature-card feature-white"><div className="feature-icon"><ChartNoAxesCombined/></div><h3>Visão completa</h3><p>Visualize os principais indicadores do seu negócio e acompanhe sua evolução.</p><span className="feature-number">04</span></article></div>
                </section>
                <section className="about-section" id="sobre"><div className="about-visual"><div className="about-card"><div className="about-card-top"><span>CADENZA</span><Sparkles size={17}/></div><div className="about-circle"><CalendarDays size={38}/></div><h3>Seu tempo é valioso.</h3><p>Organize sua rotina com mais leveza.</p><div className="about-lines"><span></span><span></span><span></span></div></div></div><div className="about-content"><span className="section-label">SOBRE A CADENZA</span><h2>Mais organização.<span> Menos complicação.</span></h2><p>A CADENZA foi pensada para profissionais que precisam administrar clientes, compromissos e finanças sem perder tempo com ferramentas complicadas.</p><div className="about-list"><div><Check/> Tudo organizado em um só lugar</div><div><Check/> Interface simples e intuitiva</div><div><Check/> Acesso aos seus dados com praticidade</div><div><Check/> Gestão adaptada à sua profissão</div></div><Link to="/cadastro" className="button button-dark">Conheça a CADENZA <ArrowRight size={17}/></Link></div></section>
                <section className="benefits-section" id="beneficios"><div className="benefits-inner"><span className="section-label">UMA NOVA FORMA DE ORGANIZAR</span><h2>Sua gestão merece<span> mais simplicidade.</span></h2><p>Concentre sua rotina em uma plataforma feita para acompanhar seu trabalho, do primeiro atendimento ao controle financeiro.</p><Link to="/cadastro" className="button button-primary">Quero começar agora <ArrowRight size={17}/></Link></div></section>
            </main>
            <footer className="footer"><Link to="/" className="logo"><span className="logo-icon">C</span>CADENZA</Link><span>Gestão profissional em perfeita harmonia.</span><span>© 2026 CADENZA</span></footer>
        </div>
    );
}
