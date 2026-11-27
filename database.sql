-- Execute este script dentro do banco "barbearia"

CREATE TABLE clientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    telefone VARCHAR(20) NOT NULL,
    senha VARCHAR(255) NOT NULL
);

CREATE TABLE barbeiros (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL
);

CREATE TABLE servicos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    preco NUMERIC(6, 2) NOT NULL,
    duracao INT NOT NULL
);

CREATE TABLE agendamentos (
    id SERIAL PRIMARY KEY,
    id_cliente INT NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    id_barbeiro INT NOT NULL REFERENCES barbeiros(id),
    id_servico INT NOT NULL REFERENCES servicos(id),
    data DATE NOT NULL,
    horario TIME NOT NULL,
    -- o mesmo barbeiro não pode ter dois clientes no mesmo dia e horário
    UNIQUE (id_barbeiro, data, horario)
);

INSERT INTO barbeiros (nome) VALUES
('Diego'),
('Matheus'),
('Rodrigo');

INSERT INTO servicos (nome, preco, duracao) VALUES
('Corte de cabelo', 40.00, 30),
('Barba', 30.00, 20),
('Corte + barba', 60.00, 50),
('Sobrancelha', 15.00, 10);
