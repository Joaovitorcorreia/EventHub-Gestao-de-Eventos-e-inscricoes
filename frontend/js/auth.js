
import { api } from './api.js';

export const auth = {
  // 1. Fazer login e salvar o token
  login: async (email, senha) => {
    try {
      const data = await api.fazerLoginBackend(email, senha); // Chamaremos a API

      if (!data || !data.access_token) {
        throw new Error('A API não retornou um token de acesso.');
      }

      // Salva o token no localStorage
      localStorage.setItem('token', data.access_token);
      
      
      return data;
    } catch (error) {
      throw new Error(error.message || 'Erro ao fazer login');
    }
  },

  // 2. Fazer logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario'); // se estiver usando
    window.location.hash = 'login';
  },

  // 3. Verificar se está logado
  estaLogado: () => {
    const token = localStorage.getItem('token');
    return !!token; // Retorna true se o token existir, false se for null
  },

  // 4. Proteger rotas (Ex: chamar no topo de uma página restrita)
  protegerRota: () => {
    if (!auth.estaLogado()) {
      alert("Você precisa estar logado para acessar esta página.");
      window.location.hash = 'login';
    }
  },

  // 5. Pegar o token para usar em outras partes do sistema
  getToken: () => {
    return localStorage.getItem('token');
  }
};