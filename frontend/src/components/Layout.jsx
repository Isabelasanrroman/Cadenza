import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, CalendarDays, Users, Wallet, Settings, LogOut, Menu, X } from "lucide-react";
import { requisicao } from "../api";

export default function Layout({ children }) {
    const navegar = useNavigate();
    const [usuario, setUsuario] = useState(null);
    const [hora, setHora] = useState(new Date());
    const [menuAberto, setMenuAberto] = useState(false);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        requisicao("/usuario")
            .then(setUsuario)
            .catch(() => navegar("/login", { replace: true }))
            .finally(() => setCarregando(false));
    }, [navegar]);

    useEffect(() => {
        const intervalo = setInterval(() => setHora(new Date()), 1000);
        return () => clearInterval(intervalo);
    }, []);

    async function sair() {
        try {
            await requisicao("/logout", null, "POST");
        } finally {
            navegar("/", { replace: true });
        }
    }

    if (carregando) return <div className="loading-page"><div className="loading-logo">CADENZA</div><div className="loading-circle"></div><span>Preparando seu espaço...</span></div>;
    if (!usuario) return null;

    const links = [
        { to: "/painel", nome: "Início", icon: LayoutDashboard },
        { to: "/agenda", nome: "Agenda", icon: CalendarDays },
        { to: "/clientes", nome: "Clientes", icon: Users },
        { to: "/financeiro", nome: "Financeiro", icon: Wallet }
    ];
    const data = hora.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const horario = hora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

    return (
        <div className="app-dashboard">
            {menuAberto && <div className="sidebar-overlay" onClick={() => setMenuAberto(false)}></div>}
            <aside className={`sidebar ${menuAberto ? "sidebar-open" : ""}`}>
                <div className="sidebar-brand"><div className="logo-icon">C</div><span>CADENZA</span><button className="sidebar-close" onClick={() => setMenuAberto(false)}><X size={19}/></button></div>
                <div className="sidebar-label">MENU PRINCIPAL</div>
                <nav className="sidebar-nav">
                    {links.map(({ to, nome, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setMenuAberto(false)} className={({ isActive }) => `sidebar-item ${isActive ? "sidebar-active" : ""}`}><Icon size={19}/><span>{nome}</span></NavLink>)}
                </nav>
                <div className="sidebar-bottom">
                    <NavLink to="/perfil" onClick={() => setMenuAberto(false)} className={({ isActive }) => `sidebar-item ${isActive ? "sidebar-active" : ""}`}><Settings size={19}/><span>Meu perfil</span></NavLink>
                    <div className="sidebar-profile">
                        <div className="profile-avatar">{usuario.foto ? <img src={usuario.foto} alt="Perfil"/> : usuario.nome_completo.charAt(0).toUpperCase()}</div>
                        <div className="profile-info"><strong>{usuario.nome_completo}</strong><span>{usuario.profissao}</span></div>
                        <button className="profile-logout" onClick={sair} title="Sair"><LogOut size={17}/></button>
                    </div>
                </div>
            </aside>
            <main className="dashboard-main">
                <header className="dashboard-header">
                    <button className="mobile-dashboard-menu" onClick={() => setMenuAberto(true)}><Menu size={21}/></button>
                    <div className="dashboard-date"><span>{data}</span><strong>{horario}</strong></div>
                    <div className="dashboard-header-actions"><div className="header-user"><div className="profile-avatar">{usuario.foto ? <img src={usuario.foto} alt="Perfil"/> : usuario.nome_completo.charAt(0).toUpperCase()}</div></div></div>
                </header>
                {children}
            </main>
        </div>
    );
}
