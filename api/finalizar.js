export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Método não permitido' });
    }

    try {
        const { nome, cpf, email, total } = req.body;

        // Validação rápida dos campos obrigatórios
        if (!nome || !cpf || !email || !total) {
            return res.status(400).json({ message: 'Dados incompletos' });
        }

        // Requisição para a API da Cakto (endpoint padrão de emissão de transações/Pix)
        const response = await fetch('https://api.cakto.com.br/v1/transactions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.CAKTO_API_KEY}`
            },
            body: JSON.stringify({
                payment_method: 'pix',
                amount: Math.round(parseFloat(total) * 100), // Valor convertido para centavos (ex: 5.80 vira 580)
                customer: {
                    name: nome.trim(),
                    document: cpf.replace(/\D/g, ''), // Envia apenas os números do CPF
                    email: email.trim()
                },
                items: [
                    {
                        title: "Figurinhas Copa 2026",
                        unit_price: Math.round(parseFloat(total) * 100),
                        quantity: 1
                    }
                ]
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("Erro retornado pela Cakto:", data);
            return res.status(response.status).json(data);
        }

        // Retorna a resposta de sucesso para o front-end
        return res.status(200).json(data);

    } catch (error) {
        console.error("Erro crítico no servidor backend:", error.message);
        return res.status(500).json({ message: "Erro interno ao processar com a Cakto" });
    }
}