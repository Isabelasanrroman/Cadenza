const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function requisicao(endpoint, dados = null, metodo = "GET") {
    let resposta;

    try {
        resposta = await fetch(API + endpoint, {
            method: metodo,
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: dados === null ? null : JSON.stringify(dados)
        });
    } catch {
        throw new Error("Não foi possível conectar ao servidor. Confira se o Flask está aberto.");
    }

    const resultado = await resposta.json().catch(() => ({}));

    if (!resposta.ok) throw new Error(resultado.erro || "Ocorreu um erro.");

    return resultado;
}

export function formatarDinheiro(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

export function formatarData(valor) {
    if (!valor) return "—";
    return new Date(`${valor}T12:00:00`).toLocaleDateString("pt-BR");
}