
const API_BASE_URL = 'http://127.0.0.1:8000';

export const api = {
  // --- ROTA DE LOGIN ---
  fazerAcessoBackend: async (email, senha) => {
    const formData = new URLSearchParams();
    formData.append('username', email); 
    formData.append('password', senha);

    // 2. Usamos a constante aqui dentro (e garantimos que ela exista)
    const response = await fetch(`${API_BASE_URL}/api/criar-token-de-acesso`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/x-www-form-urlencoded' 
      },
      body: formData
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.detail || 'Erro no acesso');
    }
    
    return data; 
  },

  // --- ROTAS DE CADASTRO ---
  cadastrarUsuario: async (dadosUsuario) => {
    const response = await fetch(`${API_BASE_URL}/api/cadastro-de-usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosUsuario)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao cadastrar');
    return data;
  },

  verificarUsuario: async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/verificar-usuario`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao verificar usuário');
    return data;
  },

  atualizarUsuario: async (email, dadosAtualizados) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/atualizar-usuario?email=${encodeURIComponent(email)}`, {
      method: 'PUT',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dadosAtualizados)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao atualizar usuário');
    return data;
  },

  deletarUsuario: async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/deletar-usuario`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao deletar usuário');
    return data;
  },

  
  // ---ROTAS DE EVENTOS---

  cadastrarEvento: async (dadosEvento) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/cadastro-de-eventos`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify(dadosEvento)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao criar evento');
    return data;
  },

  verificarEvento: async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/verificar-evento`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao verificar evento');
    return data;
  },

  atualizarEvento: async (titulo_antigo, dadosAtualizados) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/atualizar-evento?titulo_antigo=${encodeURIComponent(titulo_antigo)}`, {
      method: 'PUT',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dadosAtualizados)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao atualizar evento');
    return data;
  },

  deletarEvento: async (titulo) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/deletar-evento?evento_titulo=${encodeURIComponent(titulo)}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao deletar evento');
    return data;
  },

  // --- ROTAS DE INSCRIÇÃO ---

  inscreverEvento: async (titulo) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/inscrever-evento?evento_titulo=${encodeURIComponent(titulo)}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao inscrever no evento');
    return data;
  },

  verificarInscricao: async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/verificar-inscricao`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao verificar inscrição');
    return data;
  },

  cancelarInscricao: async (titulo) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/cancelar-inscricao?evento_titulo=${encodeURIComponent(titulo)}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao cancelar inscrição');
    return data;
  },

  // --- ROTAS DE EVENTOS DISPONÍVEIS PARA INSCRIÇÃO ---

  listarEventosDisponiveis: async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/todos-eventos`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao listar eventos disponíveis');
    return data;
  },

  filtrarEventosDisponiveis: async (filtro) => {
    const token = localStorage.getItem('token');

    const params = new URLSearchParams();
    if (filtro.titulo) params.append('titulo', filtro.titulo);
    if (filtro.descricao) params.append('descricao', filtro.descricao);
    if (filtro.organizador_email) params.append('organizador_email', filtro.organizador_email);
    if (filtro.dia) params.append('dia', filtro.dia);
    if (filtro.mes) params.append('mes', filtro.mes);
    if (filtro.ano) params.append('ano', filtro.ano);
    if (filtro.capacidade) params.append('capacidade', filtro.capacidade);

    const response = await fetch(`${API_BASE_URL}/api/filtrar-eventos?${params.toString()}`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao filtrar eventos disponíveis');
    return data;
  },

  // --- ROTA DE MUDANÇA DE STATUS DE INSCRIÇÃO ---

  mudarStatusInscricao: async (titulo, participante_email, novo_status) => {
    const token = localStorage.getItem('token');
    const params = new URLSearchParams({
      evento_titulo: titulo,
      participante_email,
      novo_status
    });
    const response = await fetch(`${API_BASE_URL}/api/alterar-status-inscricao?${params.toString()}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao mudar status da inscrição');
      return data;
  },

  // --- ROTA DE MUDAR SENHA --- 

  esqueciSenha: async (email) => {
    const response = await fetch(`${API_BASE_URL}/api/esqueci-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao solicitar recuperação');
    return data;
  },

  resetarSenha: async (email, token, novaSenha) => {
    const response = await fetch(`${API_BASE_URL}/api/resetar-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            email: email, 
            token: token, 
            nova_senha: novaSenha 
        })
    });
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro ao resetar senha');
    return data;
  },

  // --- ROTA DE REFRESH TOKEN ---

  // Função para renovar o token
  renovarToken: async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) return false;

    try {
        const response = await fetch(`${API_BASE_URL}/api/refresh_token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: refreshToken })
        });

        if (!response.ok) throw new Error("Refresh token inválido");

        const data = await response.json();
        
        // Salva os novos tokens gerados
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('refresh_token', data.refresh_token);
        
        return true;
    } catch (error) {
        // Se o refresh token também expirou, desloga o usuário
        localStorage.removeItem('token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/index.html#acesso';
        return false;
      }
    },
  

//  O "Interceptor" no request genérico
  request: async (endpoint, options = {}) => {
    let token = localStorage.getItem('token');
    
    // Configura a requisição normal
    let config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` }),
            ...options.headers
        }
    };

    let response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    // SE DER ERRO 401 (NÃO AUTORIZADO - Token Expirado)
    if (response.status === 401) {
        console.log("Token expirado. Tentando renovar...");
        
        // Tenta renovar o token
        const renovado = await renovarToken();
        
        if (renovado) {
            // Se renovou, pega o novo token e faz a requisição original de novo
            token = localStorage.getItem('token');
            config.headers['Authorization'] = `Bearer ${token}`;
            response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        }
    }

    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || 'Erro na requisição');
    return data;
  }
};