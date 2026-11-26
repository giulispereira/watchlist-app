require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { neon } = require('@neondatabase/serverless');

const app = express();
const PORT = process.env.PORT || 3001;
const sql = neon(process.env.DATABASE_URL);

app.use(cors());
app.use(express.json());

// Rota para listar os filmes/séries
app.get('/watchlist', async (req, res) => {
    try {
        const itens = await sql`SELECT * FROM watchlist ORDER BY id DESC`;
        res.json(itens);
    } catch (error) {
        console.error('Erro ao buscar itens:', error);
        res.status(500).json({ erro: 'Erro ao buscar itens' });
    }
});

// Rota para cadastrar usando a IA da Groq
app.post('/watchlist', async (req, res) => {
    try {
        const { titulo } = req.body;
        if (!titulo) {
            return res.status(400).json({ erro: 'Informe o título.' });
        }

        let sinopseGerada = "Sinopse indisponível no momento.";

        try {
            console.log(`\n🤖 Consultando a Groq para: "${titulo}"...`);
            
            const aiResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'openai/gpt-oss-20b',
                    messages: [
                        {
                            role: 'user',
                            content: `Gere uma sinopse curta e atraente de até 2 linhas em português para o filme ou série: "${titulo}". Responda apenas com o texto da sinopse.`
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 1000 // Aumentado para dar espaço ao modelo de raciocínio
                })
            });

            const data = await aiResponse.json();
            console.log("📥 Resposta da Groq recebida com sucesso!");

            if (data && data.choices && data.choices.length > 0) {
                const messageObj = data.choices[0].message;
                
                // Se o content veio preenchido, usamos ele. Se veio vazio, pegamos do reasoning
                if (messageObj && messageObj.content && messageObj.content.trim() !== "") {
                    sinopseGerada = messageObj.content.trim();
                } else if (messageObj && messageObj.reasoning) {
                    // Pega o final do raciocínio caso o content venha vazio
                    const partes = messageObj.reasoning.split('"');
                    if (partes.length > 1) {
                        sinopseGerada = partes[partes.length - 1].trim();
                    } else {
                        sinopseGerada = messageObj.reasoning.trim();
                    }
                }
            } else if (data && data.error) {
                console.error("❌ Erro da Groq:", data.error.message);
            }
        } catch (aiError) {
            console.error('⚠️ Falha na requisição da IA:', aiError.message);
        }

        const novoItem = await sql`
            INSERT INTO watchlist (titulo, sinopse, genero, status)
            VALUES (${titulo}, ${sinopseGerada}, 'Geral', 'Pendente')
            RETURNING *
        `;

        res.status(201).json(novoItem[0]);
    } catch (error) {
        console.error('Erro ao cadastrar no banco:', error);
        res.status(500).json({ erro: 'Erro interno no servidor' });
    }
});

// Rota para deletar um item
app.delete('/watchlist/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await sql`DELETE FROM watchlist WHERE id = ${id}`;
        res.json({ mensagem: 'Item removido com sucesso' });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        res.status(500).json({ erro: 'Erro ao deletar item' });
    }
});

// Rota para alterar o status
app.patch('/watchlist/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const atualizado = await sql`
            UPDATE watchlist SET status = ${status} WHERE id = ${id} RETURNING *
        `;
        res.json(atualizado[0]);
    } catch (error) {
        console.error('Erro ao atualizar:', error);
        res.status(500).json({ erro: 'Erro ao atualizar status' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});