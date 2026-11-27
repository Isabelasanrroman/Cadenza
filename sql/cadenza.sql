CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nome_completo VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    profissao VARCHAR(100) NOT NULL,
    senha VARCHAR(255) NOT NULL,
    foto TEXT,
    nome_negocio VARCHAR(150),
    telefone VARCHAR(30),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS foto TEXT;
ALTER TABLE usuarios ALTER COLUMN foto TYPE TEXT;
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS nome_negocio VARCHAR(150);
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS telefone VARCHAR(30);

CREATE TABLE IF NOT EXISTS clientes (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150),
    telefone VARCHAR(30),
    necessidade VARCHAR(250),
    observacoes TEXT,
    foto TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS atendimentos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    servico VARCHAR(180) NOT NULL,
    data DATE NOT NULL,
    hora TIME NOT NULL,
    duracao INTEGER NOT NULL DEFAULT 60,
    valor NUMERIC(12,2) NOT NULL DEFAULT 0,
    observacoes TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'agendado',
    pagamento VARCHAR(30) NOT NULL DEFAULT 'pendente',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS despesas (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    descricao VARCHAR(180) NOT NULL,
    categoria VARCHAR(100),
    valor NUMERIC(12,2) NOT NULL,
    data DATE NOT NULL DEFAULT CURRENT_DATE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_clientes_usuario ON clientes(usuario_id);
CREATE INDEX IF NOT EXISTS idx_atendimentos_usuario_data ON atendimentos(usuario_id, data);
CREATE INDEX IF NOT EXISTS idx_despesas_usuario_data ON despesas(usuario_id, data);
