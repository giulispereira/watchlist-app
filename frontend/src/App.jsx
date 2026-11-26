import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [itens, setItens] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState('watchlist');

  const carregarWatchlist = async () => {
    try {
      const resposta = await fetch('http://localhost:3001/watchlist');
      const dados = await resposta.json();
      setItens(dados);
    } catch (erro) {
      console.error('Erro ao buscar lista:', erro);
    }
  };

  useEffect(() => {
    carregarWatchlist();
  }, []);

  const adicionarItem = async (e) => {
    e.preventDefault();
    if (!titulo.trim()) return;

    setCarregando(true);
    try {
      await fetch('http://localhost:3001/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo }),
      });
      setTitulo('');
      carregarWatchlist();
    } catch (erro) {
      console.error('Erro ao adicionar:', erro);
    } finally {
      setCarregando(false);
    }
  };

  const deletarItem = async (id) => {
    try {
      await fetch(`http://localhost:3001/watchlist/${id}`, {
        method: 'DELETE',
      });
      carregarWatchlist();
    } catch (erro) {
      console.error('Erro ao deletar:', erro);
    }
  };

  const alternarStatus = async (id, statusAtual) => {
    const novoStatus = statusAtual === 'Pendente' ? 'Assistido' : 'Pendente';
    try {
      await fetch(`http://localhost:3001/watchlist/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: novoStatus }),
      });
      carregarWatchlist();
    } catch (erro) {
      console.error('Erro ao atualizar status:', erro);
    }
  };

  return (
    <div style={{
      display: 'flex',
      width: '100vw',
      minHeight: '100vh',
      backgroundColor: '#030305',
      color: '#fff',
      boxSizing: 'border-box',
      position: 'relative',
      overflowX: 'hidden'
    }}>
      {/* Linha de Neon Vermelho com Blur no Topo */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '4px',
        backgroundColor: '#ff1e4d',
        boxShadow: '0 0 25px 5px #ff1e4d, 0 0 50px 15px rgba(255, 30, 77, 0.5)',
        zIndex: 100
      }}></div>

      {/* Barra Lateral (Sidebar) */}
      <aside style={{
        width: '260px',
        backgroundColor: 'rgba(8, 8, 12, 0.95)',
        backdropFilter: 'blur(15px)',
        borderRight: '1px solid rgba(255, 30, 77, 0.2)',
        display: 'flex',
        flexDirection: 'column',
        padding: '30px 20px',
        boxSizing: 'border-box',
        boxShadow: '5px 0 20px rgba(0,0,0,0.5)',
        zIndex: 10
      }}>
        {/* Título da Sidebar com o Ponto Brilhante */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '40px' }}>
          <span style={{
            width: '10px',
            height: '10px',
            backgroundColor: '#ff1e4d',
            borderRadius: '50%',
            boxShadow: '0 0 10px #ff1e4d, 0 0 20px #ff1e4d, 0 0 30px #ff1e4d',
            display: 'inline-block'
          }}></span>
          <h2 style={{
            color: '#ff1e4d',
            fontSize: '1.2rem',
            letterSpacing: '2px',
            margin: 0,
            textShadow: '0 0 10px rgba(255, 30, 77, 0.5)',
            fontWeight: 'bold'
          }}>
            PONTINHO
          </h2>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <button
            onClick={() => setAbaAtiva('watchlist')}
            style={{
              background: abaAtiva === 'watchlist' ? 'rgba(255, 30, 77, 0.15)' : 'transparent',
              color: abaAtiva === 'watchlist' ? '#ff1e4d' : '#aaa',
              border: abaAtiva === 'watchlist' ? '1px solid rgba(255, 30, 77, 0.4)' : '1px solid transparent',
              padding: '12px 16px',
              borderRadius: '10px',
              textAlign: 'left',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: '0.2s',
              boxShadow: abaAtiva === 'watchlist' ? '0 0 15px rgba(255, 30, 77, 0.2)' : 'none'
            }}
          >
            📋 Minha Lista
          </button>
          <button
            onClick={() => setAbaAtiva('estatisticas')}
            style={{
              background: abaAtiva === 'estatisticas' ? 'rgba(255, 30, 77, 0.15)' : 'transparent',
              color: abaAtiva === 'estatisticas' ? '#ff1e4d' : '#aaa',
              border: abaAtiva === 'estatisticas' ? '1px solid rgba(255, 30, 77, 0.4)' : '1px solid transparent',
              padding: '12px 16px',
              borderRadius: '10px',
              textAlign: 'left',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: '0.2s'
            }}
          >
            📊 Estatísticas IA
          </button>
        </nav>

        <div style={{ marginTop: 'auto', fontSize: '0.85rem', color: '#666', textAlign: 'center' }}>
          Trabalho #3 - ADS ⚡
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main style={{
        flex: 1,
        padding: '50px 40px',
        boxSizing: 'border-box',
        overflowY: 'auto'
      }}>
        <header style={{ marginBottom: '40px', borderBottom: '1px solid rgba(255, 30, 77, 0.2)', paddingBottom: '20px' }}>
          <h1 style={{
            color: '#ff1e4d',
            textShadow: '0 0 20px rgba(255, 30, 77, 0.7)',
            letterSpacing: '2px',
            margin: 0,
            fontWeight: '800',
            fontSize: '2rem'
          }}>
            LISTA DE VIGILÂNCIA INTELIGENTE
          </h1>
          <p style={{ color: '#888', margin: '8px 0 0 0', fontSize: '0.95rem' }}>
            Gerenciamento de filmes e séries potencializado por Inteligência Artificial.
          </p>
        </header>

        {abaAtiva === 'watchlist' ? (
          <>
            <form onSubmit={adicionarItem} style={{ display: 'flex', gap: '15px', marginBottom: '40px', width: '100%' }}>
              <input
                type="text"
                placeholder="Digite o nome do filme ou série..."
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                disabled={carregando}
                style={{
                  flex: 1,
                  padding: '16px 20px',
                  fontSize: '16px',
                  backgroundColor: 'rgba(15, 15, 20, 0.85)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 30, 77, 0.4)',
                  borderRadius: '12px',
                  color: '#fff',
                  outline: 'none',
                  boxShadow: 'inset 0 0 15px rgba(0,0,0,0.8), 0 0 10px rgba(255, 30, 77, 0.1)'
                }}
              />
              <button
                type="submit"
                disabled={carregando}
                style={{
                  padding: '16px 32px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  backgroundColor: '#ff1e4d',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 0 20px rgba(255, 30, 77, 0.6)',
                  transition: '0.2s'
                }}
              >
                {carregando ? 'Gerando IA...' : 'Adicionar'}
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
              {itens.map((item) => (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: 'rgba(12, 12, 18, 0.85)',
                    backdropFilter: 'blur(15px)',
                    border: '1px solid rgba(255, 30, 77, 0.35)',
                    boxShadow: '0 0 20px rgba(255, 30, 77, 0.15)',
                    borderRadius: '16px',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, color: '#ff6b8b', fontSize: '20px', letterSpacing: '0.5px' }}>{item.titulo}</h3>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <button
                        onClick={() => alternarStatus(item.id, item.status)}
                        style={{
                          background: item.status === 'Assistido' ? '#2ecc71' : '#f39c12',
                          color: '#000',
                          border: 'none',
                          padding: '8px 16px',
                          borderRadius: '8px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          fontSize: '13px',
                          boxShadow: '0 0 10px rgba(0,0,0,0.3)'
                        }}
                      >
                        {item.status}
                      </button>
                      <button
                        onClick={() => deletarItem(item.id)}
                        style={{
                          background: 'transparent',
                          color: '#ff4d4d',
                          border: '1px solid #ff4d4d',
                          padding: '8px 14px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: 'bold',
                          transition: '0.2s'
                        }}
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                  <p style={{ margin: 0, color: '#ccc', lineHeight: '1.6', fontSize: '15px' }}>{item.sinopse}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={{
            backgroundColor: 'rgba(12, 12, 18, 0.85)',
            backdropFilter: 'blur(15px)',
            border: '1px solid rgba(255, 30, 77, 0.35)',
            borderRadius: '16px',
            padding: '30px'
          }}>
            <h3 style={{ color: '#ff1e4d', marginTop: 0 }}>Métricas da Watchlist</h3>
            <p style={{ color: '#aaa' }}>Total de itens cadastrados: <strong>{itens.length}</strong></p>
            <p style={{ color: '#aaa' }}>Assistidos: <strong>{itens.filter(i => i.status === 'Assistido').length}</strong></p>
            <p style={{ color: '#aaa' }}>Pendentes: <strong>{itens.filter(i => i.status === 'Pendente').length}</strong></p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;