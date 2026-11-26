import { useState, useEffect } from 'react';
import './App.css';

const AVATARES_PREDEFINIDOS = [
  'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=Pontinho&backgroundColor=ff1e4d',
  'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=Neo&backgroundColor=1e1e2e',
  'https://api.dicebear.com/9.x/fun-emoji/svg?seed=Cinema&backgroundColor=ff1e4d',
  'https://api.dicebear.com/9.x/shapes/svg?seed=NeonRed&backgroundColor=0f0f15',
  'https://api.dicebear.com/9.x/thumbs/svg?seed=Popcorn&backgroundColor=ff1e4d'
];

function App() {
  const [itens, setItens] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState('watchlist');

  // Estados de Pastas
  const [pastas, setPastas] = useState([]);
  const [nomeNovaPasta, setNomeNovaPasta] = useState('');
  const [corNovaPasta, setCorNovaPasta] = useState('#ff1e4d');
  const [filmesSelecionadosCriacao, setFilmesSelecionadosCriacao] = useState([]);
  
  const [pastaAtivaDetalhe, setPastaAtivaDetalhe] = useState(null);
  const [itensDaPastaAtiva, setItensDaPastaAtiva] = useState([]);
  const [filmeParaAdicionarNaPasta, setFilmeParaAdicionarNaPasta] = useState('');

  // Estados do Perfil
  const [perfil, setPerfil] = useState({
    nome: 'Cinéfilo(a) Pontinho',
    username: '@pontinho_fan',
    bio: 'Amante de cinema, maratonas de séries e boas histórias.',
    genero_favorito: 'Ficção Científica & Suspense',
    avatar: AVATARES_PREDEFINIDOS[0]
  });
  const [salvandoPerfil, setSalvandoPerfil] = useState(false);
  const [mensagemPerfil, setMensagemPerfil] = useState('');

  const carregarWatchlist = async () => {
    try {
      const resposta = await fetch('http://localhost:3001/watchlist');
      const dados = await resposta.json();
      setItens(dados);
    } catch (erro) {
      console.error('Erro ao buscar lista:', erro);
    }
  };

  const carregarPastas = async () => {
    try {
      const resposta = await fetch('http://localhost:3001/pastas');
      const dados = await resposta.json();
      setPastas(dados);
    } catch (erro) {
      console.error('Erro ao buscar pastas:', erro);
    }
  };

  const carregarItensDaPasta = async (pastaId) => {
    try {
      const resposta = await fetch(`http://localhost:3001/pastas/${pastaId}/itens`);
      const dados = await resposta.json();
      setItensDaPastaAtiva(dados);
    } catch (erro) {
      console.error('Erro ao buscar itens da pasta:', erro);
    }
  };

  const carregarPerfil = async () => {
    try {
      const resposta = await fetch('http://localhost:3001/perfil');
      const dados = await resposta.json();
      if (dados && dados.nome) {
        setPerfil(dados);
      }
    } catch (erro) {
      console.error('Erro ao buscar perfil:', erro);
    }
  };

  useEffect(() => {
    carregarWatchlist();
    carregarPastas();
    carregarPerfil();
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
      await fetch(`http://localhost:3001/watchlist/${id}`, { method: 'DELETE' });
      carregarWatchlist();
      if (pastaAtivaDetalhe) {
        carregarItensDaPasta(pastaAtivaDetalhe.id);
      }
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
      if (pastaAtivaDetalhe) {
        carregarItensDaPasta(pastaAtivaDetalhe.id);
      }
    } catch (erro) {
      console.error('Erro ao atualizar status:', erro);
    }
  };

  const toggleFilmeCriacao = (id) => {
    if (filmesSelecionadosCriacao.includes(id)) {
      setFilmesSelecionadosCriacao(filmesSelecionadosCriacao.filter(item => item !== id));
    } else {
      setFilmesSelecionadosCriacao([...filmesSelecionadosCriacao, id]);
    }
  };

  const criarPasta = async (e) => {
    e.preventDefault();
    if (!nomeNovaPasta.trim()) return;

    try {
      await fetch('http://localhost:3001/pastas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          nome: nomeNovaPasta, 
          cor: corNovaPasta,
          itensIds: filmesSelecionadosCriacao
        })
      });
      setNomeNovaPasta('');
      setFilmesSelecionadosCriacao([]);
      carregarPastas();
    } catch (erro) {
      console.error('Erro ao criar pasta:', erro);
    }
  };

  const deletarPasta = async (id) => {
    try {
      await fetch(`http://localhost:3001/pastas/${id}`, { method: 'DELETE' });
      if (pastaAtivaDetalhe && pastaAtivaDetalhe.id === id) {
        setPastaAtivaDetalhe(null);
      }
      carregarPastas();
    } catch (erro) {
      console.error('Erro ao deletar pasta:', erro);
    }
  };

  const adicionarFilmeExistenteNaPasta = async (e) => {
    e.preventDefault();
    if (!filmeParaAdicionarNaPasta || !pastaAtivaDetalhe) return;

    try {
      await fetch(`http://localhost:3001/pastas/${pastaAtivaDetalhe.id}/itens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ watchlist_id: parseInt(filmeParaAdicionarNaPasta) })
      });
      setFilmeParaAdicionarNaPasta('');
      carregarItensDaPasta(pastaAtivaDetalhe.id);
    } catch (erro) {
      console.error('Erro ao adicionar filme na pasta:', erro);
    }
  };

  const removerFilmeDaPasta = async (watchlistId) => {
    if (!pastaAtivaDetalhe) return;
    try {
      await fetch(`http://localhost:3001/pastas/${pastaAtivaDetalhe.id}/itens/${watchlistId}`, {
        method: 'DELETE'
      });
      carregarItensDaPasta(pastaAtivaDetalhe.id);
    } catch (erro) {
      console.error('Erro ao remover filme da pasta:', erro);
    }
  };

  const abrirDetalhesPasta = (pasta) => {
    setPastaAtivaDetalhe(pasta);
    carregarItensDaPasta(pasta.id);
  };

  const handleUploadFoto = (e) => {
    const arquivo = e.target.files[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onloadend = () => {
      setPerfil({ ...perfil, avatar: leitor.result });
    };
    leitor.readAsDataURL(arquivo);
  };

  const salvarPerfil = async (e) => {
    e.preventDefault();
    setSalvandoPerfil(true);
    setMensagemPerfil('');

    try {
      const resposta = await fetch('http://localhost:3001/perfil', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(perfil),
      });
      if (resposta.ok) {
        setMensagemPerfil('Perfil atualizado com sucesso!');
        setTimeout(() => setMensagemPerfil(''), 3000);
      }
    } catch (erro) {
      console.error('Erro ao salvar perfil:', erro);
      setMensagemPerfil('Erro ao salvar perfil.');
    } finally {
      setSalvandoPerfil(false);
    }
  };

  const totalAssistidos = itens.filter(i => i.status === 'Assistido').length;
  const nivelCinefilo = totalAssistidos >= 10 ? 'Mestre da Sétima Arte 🏆' : totalAssistidos >= 5 ? 'Maratonista Experiente 🍿' : 'Explorador(a) Iniciante 🎬';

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
      {/* Linha Neon Superior */}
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

      {/* Sidebar */}
      <aside style={{
        width: '270px',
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '25px' }}>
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
            fontSize: '1.25rem',
            letterSpacing: '2px',
            margin: 0,
            textShadow: '0 0 10px rgba(255, 30, 77, 0.5)',
            fontWeight: 'bold'
          }}>
            PONTINHO
          </h2>
        </div>

        {/* Mini-perfil */}
        <div 
          onClick={() => { setAbaAtiva('perfil'); setPastaAtivaDetalhe(null); }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px',
            backgroundColor: 'rgba(255, 30, 77, 0.08)',
            border: '1px solid rgba(255, 30, 77, 0.25)',
            borderRadius: '12px',
            marginBottom: '25px',
            cursor: 'pointer'
          }}
        >
          <img 
            src={perfil.avatar} 
            alt="Avatar" 
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2px solid #ff1e4d',
              boxShadow: '0 0 10px rgba(255, 30, 77, 0.5)'
            }}
          />
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#fff', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
              {perfil.nome}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#ff6b8b' }}>
              {perfil.username}
            </div>
          </div>
        </div>

        {/* Menu */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { id: 'watchlist', label: '📋 Minha Lista' },
            { id: 'pastas', label: '📁 Minhas Pastas' },
            { id: 'estatisticas', label: '📊 Estatísticas IA' },
            { id: 'perfil', label: '👤 Meu Perfil' }
          ].map(aba => (
            <button
              key={aba.id}
              onClick={() => { setAbaAtiva(aba.id); setPastaAtivaDetalhe(null); }}
              style={{
                background: abaAtiva === aba.id ? 'rgba(255, 30, 77, 0.15)' : 'transparent',
                color: abaAtiva === aba.id ? '#ff1e4d' : '#aaa',
                border: abaAtiva === aba.id ? '1px solid rgba(255, 30, 77, 0.4)' : '1px solid transparent',
                padding: '12px 16px',
                borderRadius: '10px',
                textAlign: 'left',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: '0.2s',
                boxShadow: abaAtiva === aba.id ? '0 0 15px rgba(255, 30, 77, 0.2)' : 'none'
              }}
            >
              {aba.label}
            </button>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', fontSize: '0.85rem', color: '#666', textAlign: 'center' }}>
          Trabalho #3 - ADS ⚡
        </div>
      </aside>

      {/* Conteúdo */}
      <main style={{
        flex: 1,
        padding: '50px 40px',
        boxSizing: 'border-box',
        overflowY: 'auto'
      }}>
        {/* ABA WATCHLIST */}
        {abaAtiva === 'watchlist' && (
          <>
            <header style={{ marginBottom: '40px', borderBottom: '1px solid rgba(255, 30, 77, 0.2)', paddingBottom: '20px' }}>
              <h1 style={{ color: '#ff1e4d', textShadow: '0 0 20px rgba(255, 30, 77, 0.7)', letterSpacing: '2px', margin: 0, fontWeight: '800', fontSize: '2rem' }}>
                LISTA DE VIGILÂNCIA INTELIGENTE
              </h1>
              <p style={{ color: '#888', margin: '8px 0 0 0', fontSize: '0.95rem' }}>
                Olá, <strong style={{ color: '#fff' }}>{perfil.nome}</strong>! Gerencie seus filmes e séries com sinopses geradas por IA.
              </p>
            </header>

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
                  boxShadow: '0 0 20px rgba(255, 30, 77, 0.6)'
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
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, color: '#ff6b8b', fontSize: '20px' }}>{item.titulo}</h3>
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
                          fontSize: '13px'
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
                          fontWeight: 'bold'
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
        )}

        {/* ABA PASTAS */}
        {abaAtiva === 'pastas' && (
          <div>
            <header style={{ marginBottom: '35px', borderBottom: '1px solid rgba(255, 30, 77, 0.2)', paddingBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h1 style={{ color: '#ff1e4d', textShadow: '0 0 20px rgba(255, 30, 77, 0.7)', letterSpacing: '2px', margin: 0, fontWeight: '800', fontSize: '2rem' }}>
                  {pastaAtivaDetalhe ? `📁 ${pastaAtivaDetalhe.nome}` : 'MINHAS PASTAS'}
                </h1>
                <p style={{ color: '#888', margin: '8px 0 0 0', fontSize: '0.95rem' }}>
                  {pastaAtivaDetalhe ? 'Gerencie os filmes e séries desta pasta:' : 'Crie pastas selecionando seus títulos favoritos em formato checklist.'}
                </p>
              </div>
              {pastaAtivaDetalhe && (
                <button
                  onClick={() => setPastaAtivaDetalhe(null)}
                  style={{
                    backgroundColor: 'rgba(255, 30, 77, 0.2)',
                    border: '1px solid #ff1e4d',
                    color: '#fff',
                    padding: '10px 20px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  ← Voltar para todas as Pastas
                </button>
              )}
            </header>

            {!pastaAtivaDetalhe && (
              <>
                {/* Criar pasta com checklist */}
                <form onSubmit={criarPasta} style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                  marginBottom: '40px',
                  backgroundColor: 'rgba(12, 12, 18, 0.85)',
                  backdropFilter: 'blur(15px)',
                  padding: '24px',
                  borderRadius: '16px',
                  border: '1px solid rgba(255, 30, 77, 0.35)'
                }}>
                  <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <input
                      type="text"
                      placeholder="Nome da nova pasta (ex: Maratona Sci-Fi)..."
                      value={nomeNovaPasta}
                      onChange={(e) => setNomeNovaPasta(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '14px 18px',
                        backgroundColor: 'rgba(20, 20, 28, 0.9)',
                        border: '1px solid rgba(255, 30, 77, 0.35)',
                        borderRadius: '10px',
                        color: '#fff',
                        outline: 'none',
                        fontSize: '15px'
                      }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <label style={{ fontSize: '13px', color: '#aaa' }}>Cor:</label>
                      <input
                        type="color"
                        value={corNovaPasta}
                        onChange={(e) => setCorNovaPasta(e.target.value)}
                        style={{ width: '40px', height: '40px', border: 'none', cursor: 'pointer', background: 'transparent' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '14px', color: '#ff6b8b', fontWeight: 'bold', display: 'block', marginBottom: '10px' }}>
                      Selecione os filmes ou séries iniciais (Checklist):
                    </label>
                    {itens.length === 0 ? (
                      <div style={{ fontSize: '13px', color: '#888' }}>Nenhum filme cadastrado na sua lista principal ainda.</div>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '10px', maxHeight: '150px', overflowY: 'auto', padding: '5px' }}>
                        {itens.map(item => (
                          <label key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer', backgroundColor: 'rgba(255,255,255,0.03)', padding: '8px 12px', borderRadius: '8px' }}>
                            <input
                              type="checkbox"
                              checked={filmesSelecionadosCriacao.includes(item.id)}
                              onChange={() => toggleFilmeCriacao(item.id)}
                              style={{ accentColor: '#ff1e4d', cursor: 'pointer' }}
                            />
                            <span style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{item.titulo}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    style={{
                      padding: '14px 28px',
                      backgroundColor: '#ff1e4d',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '10px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      boxShadow: '0 0 15px rgba(255, 30, 77, 0.5)',
                      alignSelf: 'flex-end'
                    }}
                  >
                    Criar Pasta com Selecionados
                  </button>
                </form>

                {/* Grid de Pastas Blur */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
                  {pastas.map((pasta) => (
                    <div
                      key={pasta.id}
                      onClick={() => abrirDetalhesPasta(pasta)}
                      style={{
                        backgroundColor: 'rgba(15, 15, 22, 0.75)',
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)',
                        border: `1px solid ${pasta.cor || '#ff1e4d'}44`,
                        boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.37), 0 0 15px ${pasta.cor || '#ff1e4d'}33`,
                        borderRadius: '20px',
                        padding: '24px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                        cursor: 'pointer',
                        transition: 'transform 0.2s ease'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ width: '14px', height: '14px', backgroundColor: pasta.cor || '#ff1e4d', borderRadius: '50%', boxShadow: `0 0 10px ${pasta.cor || '#ff1e4d'}` }}></div>
                        <button
                          onClick={(e) => { e.stopPropagation(); deletarPasta(pasta.id); }}
                          style={{ background: 'transparent', color: '#ff4d4d', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                        >
                          Excluir
                        </button>
                      </div>
                      <div>
                        <h3 style={{ margin: '0 0 6px 0', fontSize: '1.3rem', color: '#fff' }}>{pasta.nome}</h3>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#aaa' }}>Pasta personalizada</p>
                      </div>
                      <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#888' }}>
                        <span>Clique para gerenciar</span>
                        <span style={{ color: pasta.cor || '#ff1e4d', fontWeight: 'bold' }}>Abrir →</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Gerenciamento interno da pasta (Adicionar / Remover itens) */}
            {pastaAtivaDetalhe && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                {/* Adicionar filme existente na pasta */}
                <form onSubmit={adicionarFilmeExistenteNaPasta} style={{
                  display: 'flex',
                  gap: '15px',
                  backgroundColor: 'rgba(12, 12, 18, 0.85)',
                  backdropFilter: 'blur(15px)',
                  padding: '20px',
                  borderRadius: '16px',
                  border: `1px solid ${pastaAtivaDetalhe.cor || '#ff1e4d'}`
                }}>
                  <select
                    value={filmeParaAdicionarNaPasta}
                    onChange={(e) => setFilmeParaAdicionarNaPasta(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '14px 18px',
                      backgroundColor: 'rgba(20, 20, 28, 0.9)',
                      border: '1px solid rgba(255, 30, 77, 0.35)',
                      borderRadius: '10px',
                      color: '#fff',
                      outline: 'none',
                      fontSize: '15px',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">Selecione um filme/série da sua lista para adicionar nesta pasta...</option>
                    {itens.map(item => (
                      <option key={item.id} value={item.id}>{item.titulo}</option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    style={{
                      padding: '14px 28px',
                      backgroundColor: pastaAtivaDetalhe.cor || '#ff1e4d',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '10px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      boxShadow: `0 0 15px ${pastaAtivaDetalhe.cor || '#ff1e4d'}88`
                    }}
                  >
                    + Adicionar na Pasta
                  </button>
                </form>

                {/* Lista de filmes dentro da pasta */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {itensDaPastaAtiva.length === 0 ? (
                    <div style={{ padding: '40px', textAlign: 'center', backgroundColor: 'rgba(12, 12, 18, 0.85)', borderRadius: '16px', border: '1px solid rgba(255,30,77,0.2)', color: '#888' }}>
                      Esta pasta está vazia. Selecione um item acima para incluir aqui!
                    </div>
                  ) : (
                    itensDaPastaAtiva.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          backgroundColor: 'rgba(12, 12, 18, 0.85)',
                          backdropFilter: 'blur(15px)',
                          border: `1px solid ${pastaAtivaDetalhe.cor || '#ff1e4d'}55`,
                          borderRadius: '16px',
                          padding: '24px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '12px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h3 style={{ margin: 0, color: '#ff6b8b', fontSize: '20px' }}>{item.titulo}</h3>
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <button
                              onClick={() => alternarStatus(item.id, item.status)}
                              style={{ background: item.status === 'Assistido' ? '#2ecc71' : '#f39c12', color: '#000', border: 'none', padding: '8px 16px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
                            >
                              {item.status}
                            </button>
                            <button
                              onClick={() => removerFilmeDaPasta(item.id)}
                              style={{ background: 'transparent', color: '#ff4d4d', border: '1px solid #ff4d4d', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}
                            >
                              Remover da Pasta
                            </button>
                          </div>
                        </div>
                        <p style={{ margin: 0, color: '#ccc', lineHeight: '1.6', fontSize: '15px' }}>{item.sinopse}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ABA ESTATÍSTICAS */}
        {abaAtiva === 'estatisticas' && (
          <div>
            <header style={{ marginBottom: '40px', borderBottom: '1px solid rgba(255, 30, 77, 0.2)', paddingBottom: '20px' }}>
              <h1 style={{ color: '#ff1e4d', textShadow: '0 0 20px rgba(255, 30, 77, 0.7)', letterSpacing: '2px', margin: 0, fontWeight: '800', fontSize: '2rem' }}>
                ESTATÍSTICAS DA WATCHLIST
              </h1>
            </header>
            <div style={{ backgroundColor: 'rgba(12, 12, 18, 0.85)', backdropFilter: 'blur(15px)', border: '1px solid rgba(255, 30, 77, 0.35)', borderRadius: '16px', padding: '30px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <h3 style={{ color: '#ff6b8b', margin: 0 }}>Resumo de Atividade de {perfil.nome}</h3>
              <p style={{ color: '#ccc', margin: 0 }}>Total de itens cadastrados: <strong>{itens.length}</strong></p>
              <p style={{ color: '#ccc', margin: 0 }}>Pastas criadas: <strong>{pastas.length}</strong></p>
              <p style={{ color: '#2ecc71', margin: 0 }}>Assistidos: <strong>{totalAssistidos}</strong></p>
              <p style={{ color: '#f39c12', margin: 0 }}>Pendentes: <strong>{itens.filter(i => i.status === 'Pendente').length}</strong></p>
              <p style={{ color: '#ff1e4d', margin: 0 }}>Nível Atual: <strong>{nivelCinefilo}</strong></p>
            </div>
          </div>
        )}

        {/* ABA PERFIL */}
        {abaAtiva === 'perfil' && (
          <div style={{ maxWidth: '800px' }}>
            <header style={{ marginBottom: '35px', borderBottom: '1px solid rgba(255, 30, 77, 0.2)', paddingBottom: '20px' }}>
              <h1 style={{ color: '#ff1e4d', textShadow: '0 0 20px rgba(255, 30, 77, 0.7)', letterSpacing: '2px', margin: 0, fontWeight: '800', fontSize: '2rem' }}>
                MEU PERFIL
              </h1>
              <p style={{ color: '#888', margin: '8px 0 0 0', fontSize: '0.95rem' }}>
                Personalize sua foto, nome de usuário, biografia e preferências no Pontinho.
              </p>
            </header>

            <form onSubmit={salvarPerfil} style={{ backgroundColor: 'rgba(12, 12, 18, 0.85)', backdropFilter: 'blur(15px)', border: '1px solid rgba(255, 30, 77, 0.35)', boxShadow: '0 0 25px rgba(255, 30, 77, 0.15)', borderRadius: '16px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
                <img
                  src={perfil.avatar}
                  alt="Foto de Perfil"
                  style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #ff1e4d', boxShadow: '0 0 20px rgba(255, 30, 77, 0.6)' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ backgroundColor: 'rgba(255, 30, 77, 0.2)', border: '1px solid #ff1e4d', color: '#fff', padding: '10px 18px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', display: 'inline-block', width: 'fit-content' }}>
                    📸 Escolher Foto do Computador
                    <input type="file" accept="image/*" onChange={handleUploadFoto} style={{ display: 'none' }} />
                  </label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {AVATARES_PREDEFINIDOS.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt={`Avatar ${idx}`}
                        onClick={() => setPerfil({ ...perfil, avatar: url })}
                        style={{ width: '38px', height: '38px', borderRadius: '50%', cursor: 'pointer', border: perfil.avatar === url ? '2px solid #ff1e4d' : '2px solid transparent' }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ color: '#ff6b8b', fontSize: '14px', fontWeight: 'bold' }}>Nome de Exibição</label>
                  <input
                    type="text"
                    value={perfil.nome}
                    onChange={(e) => setPerfil({ ...perfil, nome: e.target.value })}
                    required
                    style={{ padding: '12px 16px', backgroundColor: 'rgba(20, 20, 28, 0.9)', border: '1px solid rgba(255, 30, 77, 0.35)', borderRadius: '10px', color: '#fff', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ color: '#ff6b8b', fontSize: '14px', fontWeight: 'bold' }}>Nome de Usuário (@username)</label>
                  <input
                    type="text"
                    value={perfil.username}
                    onChange={(e) => setPerfil({ ...perfil, username: e.target.value })}
                    required
                    style={{ padding: '12px 16px', backgroundColor: 'rgba(20, 20, 28, 0.9)', border: '1px solid rgba(255, 30, 77, 0.35)', borderRadius: '10px', color: '#fff', outline: 'none' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ color: '#ff6b8b', fontSize: '14px', fontWeight: 'bold' }}>Biografia</label>
                <textarea
                  rows="3"
                  value={perfil.bio}
                  onChange={(e) => setPerfil({ ...perfil, bio: e.target.value })}
                  style={{ padding: '12px 16px', backgroundColor: 'rgba(20, 20, 28, 0.9)', border: '1px solid rgba(255, 30, 77, 0.35)', borderRadius: '10px', color: '#fff', outline: 'none', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <button
                  type="submit"
                  disabled={salvandoPerfil}
                  style={{ padding: '14px 30px', fontWeight: 'bold', cursor: 'pointer', backgroundColor: '#ff1e4d', color: '#fff', border: 'none', borderRadius: '10px', boxShadow: '0 0 20px rgba(255, 30, 77, 0.5)' }}
                >
                  {salvandoPerfil ? 'Salvando...' : 'Salvar Alterações'}
                </button>
                {mensagemPerfil && <span style={{ color: '#2ecc71', fontWeight: 'bold' }}>✅ {mensagemPerfil}</span>}
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;