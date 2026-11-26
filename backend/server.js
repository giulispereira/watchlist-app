require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { neon } = require('@neondatabase/serverless');

const app = express();
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
const sql = neon(process.env.DATABASE_URL);

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// ================= ROTAS DA WATCHLIST =================

app.get('/watchlist', async (req, res) => {
    try {
        const itens = await sql`SELECT * FROM watchlist ORDER BY id DESC`;
        res.json(itens);
    } catch (error) {
        console.error('Erro ao buscar itens:', error);
        res.status(500).json({ erro: 'Erro ao buscar itens' });
    }
});

app.post('/watchlist', async (req, res) => {
    try {
        const { titulo } = req.body;
        if (!titulo) {
            return res.status(400).json({ erro: 'Informe o título.' });
        }

        let sinopseGerada = "Sinopse indisponível no momento.";

        try {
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
                    max_tokens: 1000
                })
            });

            const data = await aiResponse.json();

            if (data && data.choices && data.choices.length > 0) {
                const messageObj = data.choices[0].message;
                if (messageObj && messageObj.content && messageObj.content.trim() !== "") {
                    sinopseGerada = messageObj.content.trim();
                } else if (messageObj && messageObj.reasoning) {
                    const partes = messageObj.reasoning.split('"');
                    sinopseGerada = partes.length > 1 ? partes[partes.length - 1].trim() : messageObj.reasoning.trim();
                }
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

app.delete('/watchlist/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await sql`DELETE FROM pasta_itens WHERE watchlist_id = ${id}`;
        await sql`DELETE FROM watchlist WHERE id = ${id}`;
        res.json({ mensagem: 'Item removido com sucesso' });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        res.status(500).json({ erro: 'Erro ao deletar item' });
    }
});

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

// ================= ROTAS DE PASTAS E RELAÇÕES =================

app.get('/pastas', async (req, res) => {
    try {
        const pastas = await sql`SELECT * FROM pastas ORDER BY id DESC`;
        res.json(pastas);
    } catch (error) {
        console.error('Erro ao buscar pastas:', error);
        res.status(500).json({ erro: 'Erro ao buscar pastas' });
    }
});

app.post('/pastas', async (req, res) => {
    try {
        const { nome, cor, itensIds } = req.body;
        if (!nome) {
            return res.status(400).json({ erro: 'Informe o nome da pasta.' });
        }

        const novaPasta = await sql`
            INSERT INTO pastas (nome, cor) VALUES (${nome}, ${cor || '#ff1e4d'}) RETURNING *
        `;
        const pastaId = novaPasta[0].id;

        // Vinculação segura dos IDs selecionados
        if (itensIds && Array.isArray(itensIds) && itensIds.length > 0) {
            for (const itemId of itensIds) {
                await sql`
                    INSERT INTO pasta_itens (pasta_id, watchlist_id) 
                    VALUES (${pastaId}, ${parseInt(itemId)})
                    ON CONFLICT DO NOTHING
                `;
            }
        }

        res.status(201).json(novaPasta[0]);
    } catch (error) {
        console.error('Erro ao criar pasta:', error);
        res.status(500).json({ erro: 'Erro ao criar pasta' });
    }
});

app.delete('/pastas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await sql`DELETE FROM pasta_itens WHERE pasta_id = ${id}`;
        await sql`DELETE FROM pastas WHERE id = ${id}`;
        res.json({ mensagem: 'Pasta removida com sucesso' });
    } catch (error) {
        console.error('Erro ao deletar pasta:', error);
        res.status(500).json({ erro: 'Erro ao deletar pasta' });
    }
});

app.get('/pastas/:id/itens', async (req, res) => {
    try {
        const { id } = req.params;
        const itens = await sql`
            SELECT w.* FROM watchlist w
            JOIN pasta_itens pi ON w.id = pi.watchlist_id
            WHERE pi.pasta_id = ${id}
            ORDER BY w.id DESC
        `;
        res.json(itens);
    } catch (error) {
        console.error('Erro ao buscar itens da pasta:', error);
        res.status(500).json({ erro: 'Erro ao buscar itens da pasta' });
    }
});

app.post('/pastas/:id/itens', async (req, res) => {
    try {
        const { id } = req.params;
        const { watchlist_id } = req.body;
        await sql`
            INSERT INTO pasta_itens (pasta_id, watchlist_id) 
            VALUES (${id}, ${parseInt(watchlist_id)})
            ON CONFLICT DO NOTHING
        `;
        res.status(201).json({ mensagem: 'Item adicionado à pasta com sucesso' });
    } catch (error) {
        console.error('Erro ao adicionar item à pasta:', error);
        res.status(500).json({ erro: 'Erro ao adicionar item à pasta' });
    }
});

app.delete('/pastas/:pastaId/itens/:itemId', async (req, res) => {
    try {
        const { pastaId, itemId } = req.params;
        await sql`
            DELETE FROM pasta_itens WHERE pasta_id = ${pastaId} AND watchlist_id = ${itemId}
        `;
        res.json({ mensagem: 'Item removido da pasta' });
    } catch (error) {
        console.error('Erro ao remover item da pasta:', error);
        res.status(500).json({ erro: 'Erro ao remover item da pasta' });
    }
});

// ================= ROTAS DO PERFIL =================

app.get('/perfil', async (req, res) => {
    try {
        const resultado = await sql`SELECT * FROM perfil WHERE id = 1`;
        if (resultado.length > 0) {
            res.json(resultado[0]);
        } else {
            res.json({
                nome: 'Cinéfilo(a) Pontinho',
                username: '@pontinho_fan',
                bio: 'Amante de cinema e séries.',
                genero_favorito: 'Ficção Científica',
                avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=Pontinho&backgroundColor=ff1e4d'
            });
        }
    } catch (error) {
        console.error('Erro ao buscar perfil:', error);
        res.status(500).json({ erro: 'Erro ao buscar perfil' });
    }
});

app.put('/perfil', async (req, res) => {
    try {
        const { nome, username, bio, genero_favorito, avatar } = req.body;
        const atualizado = await sql`
            UPDATE perfil 
            SET nome = ${nome}, username = ${username}, bio = ${bio}, genero_favorito = ${genero_favorito}, avatar = ${avatar}
            WHERE id = 1
            RETURNING *
        `;
        res.json(atualizado[0]);
    } catch (error) {
        console.error('Erro ao atualizar perfil:', error);
        res.status(500).json({ erro: 'Erro ao atualizar perfil' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});