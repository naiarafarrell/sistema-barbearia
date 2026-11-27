const formCadastro = document.getElementById("form-cadastro")
const mensagem = document.getElementById("mensagem")

formCadastro.addEventListener("submit", async (evento) => {
    evento.preventDefault()

    const resposta = await fetch("/api/cadastro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            nome: document.getElementById("nome").value,
            email: document.getElementById("email").value,
            telefone: document.getElementById("telefone").value,
            senha: document.getElementById("senha").value
        })
    })

    const dados = await resposta.json()
    mensagem.textContent = dados.mensagem

    if (resposta.ok) {
        setTimeout(() => {
            window.location.href = "index.html"
        }, 1500)
    }
})
