# Sistema de Barbearia

Sistema onde o cliente cria uma conta, faz login e agenda horários com os barbeiros. Ele escolhe o barbeiro, o serviço, a data e o horário, e pode cancelar os horários marcados.

**Tecnologias:** Node.js, Express, PostgreSQL (`pg`), HTML, CSS e JavaScript.

**Segurança:**
- senhas criptografadas com `bcrypt`
- login com token **JWT** guardado em cookie `httpOnly` (`cookie-parser`)
- as rotas de agendamento só funcionam para quem está logado, e cada cliente só vê e cancela os próprios horários

## Estrutura

```
database.sql      → tabelas + barbeiros e serviços iniciais
src/db.js         → conexão com o PostgreSQL
src/auth.js       → middleware que verifica o token
src/server.js     → rotas da API
public/           → telas (login, cadastro e agenda)
```

## Como rodar

1. Crie o banco `barbearia` no PostgreSQL e execute o `database.sql`.
2. Copie o arquivo `.env.example` para `.env` e preencha os dados do seu banco e o `JWT_SECRET`.
3. No terminal:

```bash
npm install
npm run dev
```

4. Acesse `http://localhost:3000`, crie uma conta e faça login.

## Rotas

| Método | Rota | Login? | Descrição |
|---|---|---|---|
| POST | `/api/cadastro` | Não | Cria a conta do cliente |
| POST | `/api/login` | Não | Faz login e salva o token no cookie |
| POST | `/api/logout` | Não | Apaga o cookie |
| GET | `/api/perfil` | Sim | Dados do cliente logado |
| GET | `/api/barbeiros` | Sim | Lista os barbeiros |
| GET | `/api/servicos` | Sim | Lista os serviços |
| GET | `/api/agendamentos` | Sim | Horários do cliente logado |
| POST | `/api/agendamentos` | Sim | Agenda um horário |
| DELETE | `/api/agendamentos/:id` | Sim | Cancela um horário |
