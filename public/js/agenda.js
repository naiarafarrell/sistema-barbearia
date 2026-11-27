const mensagem = document.getElementById("mensagem")

// faz a requisição e, se a sessão tiver acabado, volta para o login
async function api(url, opcoes = {}) {
    const resposta = await fetch(url, {
        headers: { "Content-Type": "application/json" },
        ...opcoes
    })

    if (resposta.status === 401) {
        window.location.href = "index.html"
        return null
    }

    const dados = await resposta.json()

    if (!resposta.ok) {
        mensagem.textContent = dados.mensagem
        return null
    }

    return dados
}

async function carregarPerfil() {
    const cliente = await api("/api/perfil")

    if (cliente) {
        document.getElementById("nome-cliente").textContent = `Olá, ${cliente.nome}`
    }
}

async function carregarOpcoes() {
    const barbeiros = await api("/api/barbeiros")
    const servicos = await api("/api/servicos")

    if (!barbeiros || !servicos) return

    const selectBarbeiro = document.getElementById("barbeiro")
    const selectServico = document.getElementById("servico")

    selectBarbeiro.innerHTML = `<option value="">Barbeiro</option>`
    selectServico.innerHTML = `<option value="">Serviço</option>`

    barbeiros.forEach((barbeiro) => {
        selectBarbeiro.innerHTML += `<option value="${barbeiro.id}">${barbeiro.nome}</option>`
    })

    servicos.forEach((servico) => {
        selectServico.innerHTML += `<option value="${servico.id}">${servico.nome} - R$ ${servico.preco}</option>`
    })
}

async function carregarAgendamentos() {
    const agendamentos = await api("/api/agendamentos")
    const tabela = document.getElementById("lista-agendamentos")

    if (!agendamentos) return

    tabela.innerHTML = ""

    if (agendamentos.length === 0) {
        tabela.innerHTML = `<tr><td colspan="6">Você ainda não tem horários marcados.</td></tr>`
        return
    }

    agendamentos.forEach((agendamento) => {
        tabela.innerHTML += `
            <tr>
                <td>${agendamento.data}</td>
                <td>${agendamento.horario}</td>
                <td>${agendamento.barbeiro}</td>
                <td>${agendamento.servico}</td>
                <td>R$ ${agendamento.preco}</td>
                <td><button onclick="cancelar(${agendamento.id})">Cancelar</button></td>
            </tr>
        `
    })
}

document.getElementById("form-agendamento").addEventListener("submit", async (evento) => {
    evento.preventDefault()

    const resultado = await api("/api/agendamentos", {
        method: "POST",
        body: JSON.stringify({
            id_barbeiro: document.getElementById("barbeiro").value,
            id_servico: document.getElementById("servico").value,
            data: document.getElementById("data").value,
            horario: document.getElementById("horario").value
        })
    })

    if (resultado) {
        mensagem.textContent = resultado.mensagem
        document.getElementById("form-agendamento").reset()
        carregarAgendamentos()
    }
})

async function cancelar(id) {
    if (!confirm("Deseja cancelar este horário?")) return

    const resultado = await api(`/api/agendamentos/${id}`, { method: "DELETE" })

    if (resultado) {
        mensagem.textContent = resultado.mensagem
        carregarAgendamentos()
    }
}

document.getElementById("btn-sair").addEventListener("click", async () => {
    await api("/api/logout", { method: "POST" })
    window.location.href = "index.html"
})

// bloqueia datas que já passaram no calendário
document.getElementById("data").min = new Date().toLocaleDateString("en-CA")

carregarPerfil()
carregarOpcoes()
carregarAgendamentos()
