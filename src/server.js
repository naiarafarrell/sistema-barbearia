import "dotenv/config"
import express from "express"
import cookieParser from "cookie-parser"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import pool from "./db.js"
import { verificarToken } from "./auth.js"

const app = express()
const PORT = 3000

app.use(express.json())
app.use(cookieParser())
app.use(express.static("public"))

/* ------------------------------ CADASTRO E LOGIN ------------------------------ */

app.post("/api/cadastro", async (req, res) => {
    const { nome, email, telefone, senha } = req.body

    if (!nome || !email || !telefone || !senha) {
        return res.status(400).json({ mensagem: "Preencha todos os campos" })
    }

    if (senha.length < 6) {
        return res.status(400).json({ mensagem: "A senha precisa ter pelo menos 6 caracteres" })
    }

    try {
        const senhaCriptografada = await bcrypt.hash(senha, 10)

        await pool.query(
            "INSERT INTO clientes (nome, email, telefone, senha) VALUES ($1, $2, $3, $4)",
            [nome, email, telefone, senhaCriptografada]
        )

        res.status(201).json({ mensagem: "Cadastro realizado com sucesso" })
    } catch (erro) {
        if (erro.code === "23505") {
            return res.status(409).json({ mensagem: "Esse email já está cadastrado" })
        }
        res.status(500).json({ mensagem: "Erro ao cadastrar" })
    }
})

app.post("/api/login", async (req, res) => {
    const { email, senha } = req.body

    try {
        const resultado = await pool.query("SELECT * FROM clientes WHERE email = $1", [email])
        const cliente = resultado.rows[0]

        if (!cliente || !(await bcrypt.compare(senha, cliente.senha))) {
            return res.status(401).json({ mensagem: "Email ou senha incorretos" })
        }

        const token = jwt.sign(
            { id: cliente.id, nome: cliente.nome },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        )

        // o token fica guardado no cookie (httpOnly = o JavaScript da página não consegue ler)
        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "strict",
            maxAge: 60 * 60 * 1000
        })

        res.json({ mensagem: "Login realizado" })
    } catch (erro) {
        res.status(500).json({ mensagem: "Erro ao fazer login" })
    }
})

app.post("/api/logout", (req, res) => {
    res.clearCookie("token")
    res.json({ mensagem: "Você saiu da conta" })
})

app.get("/api/perfil", verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            "SELECT id, nome, email, telefone FROM clientes WHERE id = $1",
            [req.cliente.id]
        )
        res.json(resultado.rows[0])
    } catch (erro) {
        res.status(500).json({ mensagem: "Erro ao buscar perfil" })
    }
})

/* ------------------------------ BARBEIROS E SERVIÇOS ------------------------------ */

app.get("/api/barbeiros", verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query("SELECT * FROM barbeiros ORDER BY nome")
        res.json(resultado.rows)
    } catch (erro) {
        res.status(500).json({ mensagem: "Erro ao listar barbeiros" })
    }
})

app.get("/api/servicos", verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query("SELECT * FROM servicos ORDER BY nome")
        res.json(resultado.rows)
    } catch (erro) {
        res.status(500).json({ mensagem: "Erro ao listar serviços" })
    }
})

/* ------------------------------ AGENDAMENTOS ------------------------------ */

// lista só os agendamentos do cliente que está logado
app.get("/api/agendamentos", verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query(`
            SELECT a.id,
                   TO_CHAR(a.data, 'DD/MM/YYYY') AS data,
                   TO_CHAR(a.horario, 'HH24:MI') AS horario,
                   b.nome AS barbeiro,
                   s.nome AS servico,
                   s.preco
            FROM agendamentos a
            JOIN barbeiros b ON b.id = a.id_barbeiro
            JOIN servicos s ON s.id = a.id_servico
            WHERE a.id_cliente = $1
            ORDER BY a.data, a.horario
        `, [req.cliente.id])

        res.json(resultado.rows)
    } catch (erro) {
        res.status(500).json({ mensagem: "Erro ao listar agendamentos" })
    }
})

app.post("/api/agendamentos", verificarToken, async (req, res) => {
    const { id_barbeiro, id_servico, data, horario } = req.body

    if (!id_barbeiro || !id_servico || !data || !horario) {
        return res.status(400).json({ mensagem: "Preencha todos os campos" })
    }

    if (new Date(`${data}T${horario}`) < new Date()) {
        return res.status(400).json({ mensagem: "Escolha uma data e horário que ainda não passaram" })
    }

    try {
        await pool.query(
            "INSERT INTO agendamentos (id_cliente, id_barbeiro, id_servico, data, horario) VALUES ($1, $2, $3, $4, $5)",
            [req.cliente.id, id_barbeiro, id_servico, data, horario]
        )

        res.status(201).json({ mensagem: "Horário agendado" })
    } catch (erro) {
        if (erro.code === "23505") {
            return res.status(409).json({ mensagem: "Esse barbeiro já tem cliente nesse horário" })
        }
        if (erro.code === "23503") {
            return res.status(400).json({ mensagem: "Barbeiro ou serviço inválido" })
        }
        res.status(500).json({ mensagem: "Erro ao agendar" })
    }
})

app.delete("/api/agendamentos/:id", verificarToken, async (req, res) => {
    try {
        // o "id_cliente" garante que ninguém cancele o horário de outra pessoa
        const resultado = await pool.query(
            "DELETE FROM agendamentos WHERE id = $1 AND id_cliente = $2",
            [req.params.id, req.cliente.id]
        )

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensagem: "Agendamento não encontrado" })
        }

        res.json({ mensagem: "Agendamento cancelado" })
    } catch (erro) {
        res.status(500).json({ mensagem: "Erro ao cancelar agendamento" })
    }
})

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`)
})
