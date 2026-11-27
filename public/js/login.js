const formLogin = document.getElementById("form-login")
const mensagem = document.getElementById("mensagem")

formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault()

    const resposta = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: document.getElementById("email").value,
            senha: document.getElementById("senha").value
        })
    })

    const dados = await resposta.json()

    if (!resposta.ok) {
        mensagem.textContent = dados.mensagem
        return
    }

    // o servidor já salvou o token no cookie, é só ir para a agenda
    window.location.href = "agenda.html"
})
