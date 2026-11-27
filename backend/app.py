import os
from datetime import date, datetime, time, timedelta
from decimal import Decimal
from flask.json.provider import DefaultJSONProvider
from functools import wraps
from flask import Flask, request, jsonify, session
from flask_cors import CORS
from dotenv import load_dotenv
from werkzeug.security import generate_password_hash, check_password_hash
from database import consultar, executar

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))
class CadenzaJSONProvider(DefaultJSONProvider):
    def default(self, value):
        if isinstance(value, (date, datetime, time)):
            return value.isoformat()
        if isinstance(value, Decimal):
            return float(value)
        return super().default(value)


app = Flask(__name__)
app.json = CadenzaJSONProvider(app)
app.secret_key = os.getenv("FLASK_SECRET_KEY") or "cadenza-chave-local-trocar"
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "None"
app.config["SESSION_COOKIE_SECURE"] = True

CORS(
    app,
    origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://cadenza-eta.vercel.app/"
    ],
    supports_credentials=True
)

def login_obrigatorio(funcao):
    @wraps(funcao)
    def verificar(*args, **kwargs):
        if "usuario_id" not in session:
            return jsonify({"erro": "Faça login para continuar."}), 401
        return funcao(*args, **kwargs)
    return verificar


def usuario_id():
    return session["usuario_id"]


def erro(mensagem, codigo=400):
    return jsonify({"erro": mensagem}), codigo


def dados_json():
    return request.get_json(silent=True) or {}


def valor_numero(valor, padrao=0):
    try:
        return Decimal(str(valor if valor not in (None, "") else padrao))
    except Exception:
        return None


def verificar_conflito(data_atendimento, hora_atendimento, duracao, ignorar_id=None):
    inicio = datetime.combine(data_atendimento, hora_atendimento)
    fim = inicio + timedelta(minutes=duracao)
    if fim.date() != data_atendimento:
        return True
    sql = """
        SELECT id FROM atendimentos
        WHERE usuario_id = %s AND data = %s AND status <> 'cancelado'
        AND hora < %s AND (hora + (duracao * INTERVAL '1 minute')) > %s
    """
    valores = [usuario_id(), data_atendimento, fim.time(), hora_atendimento]
    if ignorar_id:
        sql += " AND id <> %s"
        valores.append(ignorar_id)
    return bool(consultar(sql, tuple(valores)))


@app.route("/")
def inicio():
    return jsonify({"mensagem": "CADENZA API funcionando!"})


@app.route("/cadastro", methods=["POST"])
def cadastro():
    dados = dados_json()
    nome = str(dados.get("nome", "")).strip()
    email = str(dados.get("email", "")).strip().lower()
    profissao = str(dados.get("profissao", "")).strip()
    senha = dados.get("senha", "")
    confirmar = dados.get("confirmar_senha", "")
    if not nome or not email or not profissao or not senha:
        return erro("Preencha todos os campos.")
    if senha != confirmar:
        return erro("As senhas não coincidem.")
    if len(senha) < 8:
        return erro("A senha deve ter pelo menos 8 caracteres.")
    if consultar("SELECT id FROM usuarios WHERE email = %s", (email,)):
        return erro("Este e-mail já está cadastrado.")
    executar("INSERT INTO usuarios (nome_completo, email, profissao, senha) VALUES (%s, %s, %s, %s)",
             (nome, email, profissao, generate_password_hash(senha)))
    usuario = consultar("SELECT id, nome_completo, email, profissao FROM usuarios WHERE email = %s", (email,))[0]
    session["usuario_id"] = usuario["id"]
    return jsonify({"mensagem": "Cadastro realizado!", "usuario": usuario}), 201


@app.route("/login", methods=["POST"])
def login():
    dados = dados_json()
    email = str(dados.get("email", "")).strip().lower()
    senha = dados.get("senha", "")
    usuario = consultar("SELECT * FROM usuarios WHERE email = %s", (email,))
    if not usuario or not check_password_hash(usuario[0]["senha"], senha):
        return erro("E-mail ou senha incorretos.", 401)
    session.clear()
    session["usuario_id"] = usuario[0]["id"]
    return jsonify({"mensagem": "Login realizado!", "usuario": {
        "id": usuario[0]["id"], "nome_completo": usuario[0]["nome_completo"],
        "email": usuario[0]["email"], "profissao": usuario[0]["profissao"]
    }})


@app.route("/usuario")
@login_obrigatorio
def usuario_logado():
    usuario = consultar("SELECT id, nome_completo, email, profissao, foto, nome_negocio, telefone FROM usuarios WHERE id = %s", (usuario_id(),))
    if not usuario:
        session.clear()
        return erro("Usuário não encontrado.", 404)
    return jsonify(usuario[0])


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"mensagem": "Você saiu da sua conta."})


@app.route("/perfil", methods=["PUT"])
@login_obrigatorio
def atualizar_perfil():
    dados = dados_json()
    nome = str(dados.get("nome_completo", "")).strip()
    email = str(dados.get("email", "")).strip().lower()
    profissao = str(dados.get("profissao", "")).strip()
    telefone = str(dados.get("telefone", "")).strip()
    nome_negocio = str(dados.get("nome_negocio", "")).strip()
    foto = dados.get("foto") or None
    if not nome or not email or not profissao:
        return erro("Nome, e-mail e profissão são obrigatórios.")
    duplicado = consultar("SELECT id FROM usuarios WHERE email = %s AND id <> %s", (email, usuario_id()))
    if duplicado:
        return erro("Este e-mail já está sendo utilizado.")
    nova_senha = dados.get("nova_senha", "")
    if nova_senha:
        atual = dados.get("senha_atual", "")
        usuario = consultar("SELECT senha FROM usuarios WHERE id = %s", (usuario_id(),))
        if not usuario or not check_password_hash(usuario[0]["senha"], atual):
            return erro("A senha atual está incorreta.")
        if len(nova_senha) < 8:
            return erro("A nova senha deve ter pelo menos 8 caracteres.")
        executar("UPDATE usuarios SET nome_completo=%s,email=%s,profissao=%s,telefone=%s,nome_negocio=%s,foto=%s,senha=%s WHERE id=%s",
                 (nome, email, profissao, telefone, nome_negocio, foto, generate_password_hash(nova_senha), usuario_id()))
    else:
        executar("UPDATE usuarios SET nome_completo=%s,email=%s,profissao=%s,telefone=%s,nome_negocio=%s,foto=%s WHERE id=%s",
                 (nome, email, profissao, telefone, nome_negocio, foto, usuario_id()))
    return jsonify({"mensagem": "Perfil atualizado!"})


@app.route("/painel")
@login_obrigatorio
def dados_painel():
    hoje = date.today()
    inicio_mes = hoje.replace(day=1)
    clientes = consultar("SELECT COUNT(*) AS total FROM clientes WHERE usuario_id=%s", (usuario_id(),))[0]["total"]
    atendimentos_hoje = consultar("SELECT COUNT(*) AS total FROM atendimentos WHERE usuario_id=%s AND data=%s AND status <> 'cancelado'", (usuario_id(), hoje))[0]["total"]
    agenda_hoje = consultar("""SELECT a.id,a.servico,a.data,a.hora,a.duracao,a.valor,a.status,a.pagamento,c.nome AS cliente_nome,c.foto AS cliente_foto
        FROM atendimentos a JOIN clientes c ON c.id=a.cliente_id
        WHERE a.usuario_id=%s AND a.data=%s AND a.status <> 'cancelado' ORDER BY a.hora""", (usuario_id(), hoje))
    proximo = consultar("""SELECT a.id,a.servico,a.data,a.hora,a.duracao,a.valor,a.status,a.pagamento,c.nome AS cliente_nome
        FROM atendimentos a JOIN clientes c ON c.id=a.cliente_id
        WHERE a.usuario_id=%s AND a.status <> 'cancelado' AND (a.data > %s OR (a.data=%s AND a.hora >= %s))
        ORDER BY a.data,a.hora LIMIT 1""", (usuario_id(), hoje, hoje, datetime.now().time()))
    receita = consultar("SELECT COALESCE(SUM(valor),0) AS total FROM atendimentos WHERE usuario_id=%s AND data >= %s AND data < %s AND pagamento='pago' AND status <> 'cancelado'", (usuario_id(), inicio_mes, (inicio_mes.replace(day=28)+timedelta(days=4)).replace(day=1)))[0]["total"]
    despesas = consultar("SELECT COALESCE(SUM(valor),0) AS total FROM despesas WHERE usuario_id=%s AND data >= %s AND data < %s", (usuario_id(), inicio_mes, (inicio_mes.replace(day=28)+timedelta(days=4)).replace(day=1)))[0]["total"]
    return jsonify({"clientes": clientes, "atendimentos_hoje": atendimentos_hoje, "agenda_hoje": agenda_hoje,
                   "proximo": proximo[0] if proximo else None, "receita_mes": receita,
                   "despesas_mes": despesas, "resultado_mes": receita-despesas})


@app.route("/clientes", methods=["GET", "POST"])
@login_obrigatorio
def clientes():
    if request.method == "POST":
        dados = dados_json()
        nome = str(dados.get("nome", "")).strip()
        if not nome:
            return erro("Informe o nome do cliente.")
        executar("INSERT INTO clientes (usuario_id,nome,email,telefone,necessidade,observacoes,foto) VALUES (%s,%s,%s,%s,%s,%s,%s)",
                 (usuario_id(), nome, dados.get("email", ""), dados.get("telefone", ""), dados.get("necessidade", ""), dados.get("observacoes", ""), dados.get("foto") or None))
        return jsonify({"mensagem": "Cliente cadastrado!"}), 201
    termo = request.args.get("busca", "").strip()
    if termo:
        resultado = consultar("SELECT * FROM clientes WHERE usuario_id=%s AND (nome ILIKE %s OR email ILIKE %s OR telefone ILIKE %s) ORDER BY nome", (usuario_id(), f"%{termo}%", f"%{termo}%", f"%{termo}%"))
    else:
        resultado = consultar("SELECT * FROM clientes WHERE usuario_id=%s ORDER BY nome", (usuario_id(),))
    return jsonify(resultado)


@app.route("/clientes/<int:cliente_id>", methods=["GET", "PUT", "DELETE"])
@login_obrigatorio
def cliente_individual(cliente_id):
    cliente = consultar("SELECT * FROM clientes WHERE id=%s AND usuario_id=%s", (cliente_id, usuario_id()))
    if not cliente:
        return erro("Cliente não encontrado.", 404)
    if request.method == "GET":
        return jsonify(cliente[0])
    if request.method == "DELETE":
        executar("DELETE FROM clientes WHERE id=%s AND usuario_id=%s", (cliente_id, usuario_id()))
        return jsonify({"mensagem": "Cliente excluído."})
    dados = dados_json()
    nome = str(dados.get("nome", "")).strip()
    if not nome:
        return erro("Informe o nome do cliente.")
    executar("UPDATE clientes SET nome=%s,email=%s,telefone=%s,necessidade=%s,observacoes=%s,foto=%s WHERE id=%s AND usuario_id=%s",
             (nome, dados.get("email", ""), dados.get("telefone", ""), dados.get("necessidade", ""), dados.get("observacoes", ""), dados.get("foto") or None, cliente_id, usuario_id()))
    return jsonify({"mensagem": "Cliente atualizado!"})


@app.route("/clientes/<int:cliente_id>/historico")
@login_obrigatorio
def historico_cliente(cliente_id):
    if not consultar("SELECT id FROM clientes WHERE id=%s AND usuario_id=%s", (cliente_id, usuario_id())):
        return erro("Cliente não encontrado.", 404)
    historico = consultar("SELECT id,servico,data,hora,duracao,valor,status,pagamento,observacoes FROM atendimentos WHERE usuario_id=%s AND cliente_id=%s ORDER BY data DESC,hora DESC", (usuario_id(), cliente_id))
    return jsonify(historico)


@app.route("/atendimentos", methods=["GET", "POST"])
@login_obrigatorio
def atendimentos():
    if request.method == "POST":
        dados = dados_json()
        try:
            dia = date.fromisoformat(dados.get("data", ""))
            horario = time.fromisoformat(dados.get("hora", ""))
            duracao = int(dados.get("duracao", 60))
        except Exception:
            return erro("Informe uma data, horário e duração válidos.")
        cliente_id = dados.get("cliente_id")
        servico = str(dados.get("servico", "")).strip()
        valor = valor_numero(dados.get("valor"))
        status = dados.get("status", "agendado")
        pagamento = dados.get("pagamento", "pendente")
        if status not in ("agendado", "concluido", "cancelado", "faltou") or pagamento not in ("pendente", "pago", "estornado"):
            return erro("Status ou pagamento inválido.")
        if not cliente_id or not servico or duracao < 1 or valor is None or valor < 0:
            return erro("Preencha cliente, serviço, duração e valor corretamente.")
        if not consultar("SELECT id FROM clientes WHERE id=%s AND usuario_id=%s", (cliente_id, usuario_id())):
            return erro("Selecione um cliente válido.")
        if verificar_conflito(dia, horario, duracao):
            return erro("Esse horário já está ocupado por outro atendimento.")
        executar("INSERT INTO atendimentos (usuario_id,cliente_id,servico,data,hora,duracao,valor,observacoes,status,pagamento) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)",
                 (usuario_id(), cliente_id, servico, dia, horario, duracao, valor, dados.get("observacoes", ""), status, pagamento))
        return jsonify({"mensagem": "Atendimento cadastrado!"}), 201
    dia = request.args.get("data")
    if dia:
        try:
            dia = date.fromisoformat(dia)
        except Exception:
            return erro("Data inválida.")
        resultado = consultar("""SELECT a.*,c.nome AS cliente_nome,c.telefone AS cliente_telefone FROM atendimentos a JOIN clientes c ON c.id=a.cliente_id
            WHERE a.usuario_id=%s AND a.data=%s ORDER BY a.hora""", (usuario_id(), dia))
    else:
        resultado = consultar("""SELECT a.*,c.nome AS cliente_nome,c.telefone AS cliente_telefone FROM atendimentos a JOIN clientes c ON c.id=a.cliente_id
            WHERE a.usuario_id=%s ORDER BY a.data DESC,a.hora DESC LIMIT 300""", (usuario_id(),))
    return jsonify(resultado)


@app.route("/atendimentos/<int:atendimento_id>", methods=["PUT", "DELETE"])
@login_obrigatorio
def atendimento_individual(atendimento_id):
    atual = consultar("SELECT * FROM atendimentos WHERE id=%s AND usuario_id=%s", (atendimento_id, usuario_id()))
    if not atual:
        return erro("Atendimento não encontrado.", 404)
    if request.method == "DELETE":
        executar("DELETE FROM atendimentos WHERE id=%s AND usuario_id=%s", (atendimento_id, usuario_id()))
        return jsonify({"mensagem": "Atendimento excluído."})
    dados = dados_json()
    try:
        dia = date.fromisoformat(dados.get("data", ""))
        horario = time.fromisoformat(dados.get("hora", ""))
        duracao = int(dados.get("duracao", 60))
    except Exception:
        return erro("Informe data, horário e duração válidos.")
    cliente_id = dados.get("cliente_id")
    servico = str(dados.get("servico", "")).strip()
    valor = valor_numero(dados.get("valor"))
    if not cliente_id or not servico or duracao < 1 or valor is None or valor < 0:
        return erro("Preencha os dados corretamente.")
    if not consultar("SELECT id FROM clientes WHERE id=%s AND usuario_id=%s", (cliente_id, usuario_id())):
        return erro("Cliente inválido.")
    status = dados.get("status", "agendado")
    pagamento = dados.get("pagamento", "pendente")
    if status not in ("agendado", "concluido", "cancelado", "faltou") or pagamento not in ("pendente", "pago", "estornado"):
        return erro("Status ou pagamento inválido.")
    if status != "cancelado" and verificar_conflito(dia, horario, duracao, atendimento_id):
        return erro("Esse horário já está ocupado por outro atendimento.")
    executar("UPDATE atendimentos SET cliente_id=%s,servico=%s,data=%s,hora=%s,duracao=%s,valor=%s,observacoes=%s,status=%s,pagamento=%s WHERE id=%s AND usuario_id=%s",
             (cliente_id, servico, dia, horario, duracao, valor, dados.get("observacoes", ""), status, pagamento, atendimento_id, usuario_id()))
    return jsonify({"mensagem": "Atendimento atualizado!"})


@app.route("/financeiro")
@login_obrigatorio
def financeiro():
    hoje = date.today()
    inicio_mes = hoje.replace(day=1)
    proximo_mes = (inicio_mes.replace(day=28) + timedelta(days=4)).replace(day=1)
    receita = consultar("SELECT COALESCE(SUM(valor),0) AS total FROM atendimentos WHERE usuario_id=%s AND data >= %s AND data < %s AND pagamento='pago' AND status <> 'cancelado'", (usuario_id(), inicio_mes, proximo_mes))[0]["total"]
    pendente = consultar("SELECT COALESCE(SUM(valor),0) AS total FROM atendimentos WHERE usuario_id=%s AND data >= %s AND data < %s AND pagamento='pendente' AND status <> 'cancelado'", (usuario_id(), inicio_mes, proximo_mes))[0]["total"]
    despesas = consultar("SELECT COALESCE(SUM(valor),0) AS total FROM despesas WHERE usuario_id=%s AND data >= %s AND data < %s", (usuario_id(), inicio_mes, proximo_mes))[0]["total"]
    lista_despesas = consultar("SELECT * FROM despesas WHERE usuario_id=%s ORDER BY data DESC,id DESC LIMIT 200", (usuario_id(),))
    recebimentos = consultar("SELECT a.id,a.servico,a.data,a.valor,a.pagamento,a.status,c.nome AS cliente_nome FROM atendimentos a JOIN clientes c ON c.id=a.cliente_id WHERE a.usuario_id=%s AND a.data >= %s AND a.data < %s AND a.status <> 'cancelado' ORDER BY a.data DESC,a.hora DESC", (usuario_id(), inicio_mes, proximo_mes))
    return jsonify({"receita": receita, "pendente": pendente, "despesas": despesas, "resultado": receita-despesas, "lista_despesas": lista_despesas, "recebimentos": recebimentos})


@app.route("/despesas", methods=["POST"])
@login_obrigatorio
def cadastrar_despesa():
    dados = dados_json()
    descricao = str(dados.get("descricao", "")).strip()
    categoria = str(dados.get("categoria", "")).strip()
    valor = valor_numero(dados.get("valor"))
    try:
        dia = date.fromisoformat(dados.get("data", date.today().isoformat()))
    except Exception:
        return erro("Data inválida.")
    if not descricao or valor is None or valor <= 0:
        return erro("Informe descrição e valor válido.")
    executar("INSERT INTO despesas (usuario_id,descricao,categoria,valor,data) VALUES (%s,%s,%s,%s,%s)", (usuario_id(), descricao, categoria, valor, dia))
    return jsonify({"mensagem": "Despesa cadastrada!"}), 201


@app.route("/despesas/<int:despesa_id>", methods=["DELETE"])
@login_obrigatorio
def excluir_despesa(despesa_id):
    existente = consultar("SELECT id FROM despesas WHERE id=%s AND usuario_id=%s", (despesa_id, usuario_id()))
    if not existente:
        return erro("Despesa não encontrada.", 404)
    executar("DELETE FROM despesas WHERE id=%s AND usuario_id=%s", (despesa_id, usuario_id()))
    return jsonify({"mensagem": "Despesa excluída."})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
