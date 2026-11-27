import jwt from "jsonwebtoken"

// middleware: só deixa passar quem tem um token válido no cookie
export function verificarToken(req, res, next) {
    const token = req.cookies.token

    if (!token) {
        return res.status(401).json({ mensagem: "Faça login para continuar" })
    }

    try {
        req.cliente = jwt.verify(token, process.env.JWT_SECRET)
        next()
    } catch (erro) {
        res.clearCookie("token")
        return res.status(401).json({ mensagem: "Sessão expirada, faça login novamente" })
    }
}
