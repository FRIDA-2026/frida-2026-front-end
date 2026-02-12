import axios from 'axios';

/**
 * Singleton da API: Centraliza todas as chamadas HTTP do projeto.
 * A baseURL é alimentada por variáveis de ambiente para facilitar o deploy.
 */
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL, 
  headers: {
    'Content-Type': 'application/json',
  },
});

// 1. INTERCEPTOR DE SAÍDA
// O 'async' permite que futuras integrações (como refresh tokens) funcionem sem quebrar o código.
api.interceptors.request.use(async (config) => {
  // Verificação de segurança vital para Next.js: impede erros de "window is not defined" no servidor.
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token'); 
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// 2. INTERCEPTOR DE ENTRADA
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Erro 401: Ocorre quando o token é inválido, expirou ou o usuário não está logado.
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        // Limpeza de estado: evita que um token "morto" cause loops de erro no frontend.
        localStorage.removeItem('token'); 
        
        // Redirecionamento limpo: força o recarregamento da aplicação na tela de login.
        window.location.href = '/login';  
      }
    }
    
    // Debug
    if (!error.response) {
      console.error(
        '❌ Erro de Conexão: Não foi possível alcançar o servidor. ' +
        'Verifique se o Backend está rodando e se a URL no .env está correta.'
      );
    }

    return Promise.reject(error);
  }
);