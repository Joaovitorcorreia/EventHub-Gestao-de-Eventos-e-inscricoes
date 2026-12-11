<div align="center">
  <img src="./assets/EventHub.png" alt="logo do EventHub" width="300">
  <h1>🚀 EventHub</h1>
  <h2>Gestão de Eventos e Inscrições de forma simples e segura</h2>

  <h4>Linguagens e ferramentas utilizadas:</h4>
  <img src="https://img.shields.io/badge/Python-3.14-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python"> <img src="https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI"> <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"> <img src="https://img.shields.io/badge/Redis-FF4438?style=for-the-badge&logo=redis&logoColor=white" alt="Redis"> <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"> <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5"> <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3"> <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"> <img src="https://img.shields.io/badge/Alembic-Migrations-4B8BBE?style=for-the-badge&logo=alembic&logoColor=white" alt="Alembic">

  <h2>📖 Descrição:</h2>
  <h3>O EventHub é uma plataforma completa para criação e gestão de eventos, ele prioriza principalmente a segurança com os dados dos usuários participantes e organizadores de eventos.</h3>
  <br></br>

  <h2>🎯 Principais problemas que ele resolve:</h2>
  <ul align="left" style="font-size: 18px">
    <li>Fila de espera desorganizada;</li>
    <li>Falta de controle de status do participante para o organizador;</li>
    <li>Excesso de eventos expirados no SQL;</li>
    <li>insegurança na autenticação quanto de participantes quanto organizadores e entre outras coisas.</li>
  </ul>
  <br></br>

  <h2>✨ Funcionalidades Principais:</h2>
  <ul align="left" style="font-size: 18px">
    <li>🔐Autenticação Segura: Login com JWT, Refresh Token, recuperação de senha via e-mail e rate-limit em todas as rotas;</li>
    <li>👥Gestão de Usuários: Criação, leitura, atualização e exclusão (CRUD);</li>
    <li>📅Gestão de Eventos: Organizadores podem criar eventos com controle de vagas;</li>
    <li>🎟️Inscrições: Participantes podem se inscrever, com fila de espera automática;</li>
    <li>⚡ Cache e Performance: Uso de Redis para otimizar consultas frequentes;</li>
  </ul>
  <br></br>
  
  <h2>🛠️ Tecnologias Utilizadas</h2>
  <ul align="left" style="font-size: 18px">
    <li><strong>Backend:</strong> Python 3.14, FastAPI, SQLAlchemy, Alembic, JWT.</li>
    <li><strong>Banco de Dados:</strong> PostgreSQL e Redis.</li>
    <li><strong>Frontend:</strong> HTML5, CSS3, JavaScript.</li>
    <li><strong>Infraestrutura:</strong> Docker, Docker Compose, Nginx.</li>
    <li><strong>Controle de Versão:</strong> Git.</li>
    <li><strong>Testes Unitários:</strong> Pytest.</li>
  </ul>
  <br></br>

  <h2>🚀 Como Rodar o Projeto</h2>
  <h3 align="left">
    <strong style="font-size: 20px">Pré-requisitos:</strong>
  </h3>
    <p align="left" style="font-size: 18px">Você precisará ter instalado em sua máquina:</p>

  <ul align="left">
    <li style="font-size: 18px"><img src="https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white" alt="git"> <a href="https://git-scm.com">Instalar Git</a></li>
    <li style="font-size: 18px"><img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="docker"> <a href="https://www.docker.com">Instalar Docker</a></li>
  </ul>
</div>
<div align="left">
  <h2>Passo a passo:</h2>
    <h3>1- Clone o Repositório:</h3>
    
    git clone https:githubcomJoaovitorcorreiaEventHub-Gestao-de-Eventos-e-inscricoes.git

  <h3>2- Configure as Variáveis de Ambiente:</h3>
    <p style="font-size: 16px">Crie um arquivo <strong>.env</strong> na raiz do projeto copiando o arquivo <strong>.env.example</strong>:</p>

    cp .env.example .env

  <p style="font-size: 16px">Abra o arquivo <strong>.env</strong> e preencha as variáveis com os <strong>seus dados</strong> (banco de dados, senha do e-mail, etc).

  <h3>3- Suba os Containers com o Docker:</h3>

    docker compose up --build

  <h3>4- Acesse a aplicação:</h3>
  <ul >
    <li style="font-size: 18px"><strong>Frontend: </strong></li>

      http://127.0.0.1:5500

  <li style="font-size: 18px"><strong>Backend: </strong></li>

      http://127.0.0.1:8000/docs

  <br></br>
  <h2 align="center">📚 Documentação da API (Swagger)</h2>

  <p style="font-size: 15px">O projeto conta com documentação interativa gerada automaticamente pelo FastAPI. 
  Através do Swagger, é possível testar todas as rotas (Endpoints) em tempo real, incluindo a autenticação via Token JWT.</p>

  <img src=".\assets\swagger inicial.png" alt="swagger parte inicial">
  <img src=".\assets\swagger.png" alt="swagger parte do meio">

  <h3>Tabela de Endpoints da API:</h3>


| Categoria | Método | Rota | Descrição / Ação |
| :--- | :--- | :--- | :--- |
| *Cadastro de Usuários* | ![POST][post] | /api/cadastro-de-usuarios | Criar Usuário |
| | ![GET][get] | /api/verificar-usuario | Verificar Usuário |
| | ![PUT][put] | /api/atualizar-usuario | Atualizar Usuário |
| | ![DELETE][del] | /api/deletar-usuario | Deletar Usuário |
| *Autenticação de Usuários* | ![POST][post] | /api/criar-token-de-acesso | Criar Tokens |
| | ![POST][post] | /api/refresh_token | Renovar Token |
| | ![GET][get] | /api/verificar_tokens | Verificar Tokens |
| *Criação e Gerenciamento de Eventos* | ![POST][post] | /api/cadastro-de-eventos | Criar Evento |
| | ![GET][get] | /api/verificar-evento | Verificar Evento |
| | ![PUT][put] | /api/atualizar-evento | Atualizar Evento |
| | ![DELETE][del] | /api/deletar-evento | Deletar Evento |
| *Inscrição em Eventos* | ![POST][post] | /api/inscrever-evento | Inscrever Evento |
| | ![GET][get] | /api/verificar-inscricao | Verificar Inscrição |
| | ![DELETE][del] | /api/cancelar-inscricao | Cancelar Inscrição |
| *Todos os Eventos Disponíveis* | ![GET][get] | /api/todos-eventos | Listar Todos Eventos |
| | ![GET][get] | /api/filtrar-eventos | Filtrar Eventos |
| *Administração de Inscrições* | ![PUT][put] | /api/alterar-status-inscricao | Alterar Status Inscrição |
| *Recuperação de Senha* | ![POST][post] | /api/esqueci-senha | Esqueci Senha |
| | ![POST][post] | /api/resetar-senha | Resetar Senha |

<!-- Definição dos Badges (Fica invisível no Preview, mas o Markdown usa para montar a tabela) -->
[post]: https://img.shields.io/badge/-POST-green
[get]: https://img.shields.io/badge/-GET-blue
[put]: https://img.shields.io/badge/-PUT-orange
[del]: https://img.shields.io/badge/-DELETE-red

</div>

<div align="center">
<br></br>
  <h3 align="center">💡Dica para testar a API:</h3>

  <p style="font-size: 18px" >Para se autenticar, primeiramente crie um usuário em <strong>/api/cadastro-de-usuarios</strong>, após isso clique no cadeado com <strong>Authorize</strong> escrito, preenchendo <strong>somente</strong> o <strong>username</strong> com seu <strong>E-mail</strong> e sua <strong>senha</strong> cadastrada.

  <br></br>

  <h2>Recursos Avançados Utilizados:</h2>
  <ul align="left" style="font-size: 18px">
    <li><strong>Rate Limiting:</strong> As rotas possuem limite de requisições (SlowAPI) para evitar ataques de força bruta;</li>
    <li><strong>Cache:</strong> A rota de verificação utiliza Redis para cache, melhorando a performance;</li>
    <li><strong>Filas de Espera:</strong> A rota <strong>/inscrever-evento</strong> gerencia automaticamente a fila de espera (status: Confirmada, Cancelada ou Pendente) caso o evento esteja lotado;</li>
    <li><strong>Agendador de Limpeza:</strong> Após a data do evento passar, automaticamente o registro será removido do sistema após der 00:00 AM;
    <li><strong>Senhas Criptografadas:</strong> As senhas cadastradas no banco ficam salvas com criptografia;</li>
    <li><strong>Autenticação JWT:</strong> Usado para garantir a segurança e a diferença de cada usuário;</li>
    <li><strong>Token de acesso e Refresh token:</strong> Garante que os dados dos usuários estejam seguros e não ficar se autenticando toda vez que entra no app.</li>
  </ul>

  <br></br>

  <h2>Página do Frontend:</h2>
  <img src=".\assets\pag1 frontend.png" alt="página 1 frontend">
  <img src=".\assets\pag2 frontend.png" alt="página 2 frontend">
  <img src=".\assets\pag3 frontend.png" alt="página 3 frontend">
  <img src=".\assets\pag4 frontend.png" alt="página 4 frontend">
  <img src=".\assets\pag5 frontend.png" alt="página 5 frontend">
  <img src=".\assets\pag6 frontend.png" alt="página 6 frontend">

  <h3>Descrição:</h3>
  <p style="font-size: 18px">Essa é a parte visual do projeto, ele possui teclas de atalho para melhor experiência do usuário, cores pouco chamativas a fim de preservar a saúde oculare entre outras ferramentas.</p>

  <br></br>

  <h2>Estrutura do Projeto:</h2>

  </div>

<pre style="background-color: #1e1e1e; color: #d4d4d4; padding: 15px; border-radius: 5px; owerflow-x: auto;">
<code>
├── alembic/                  # Migrações do banco de dados
├── app/                      # Código principal do Backend
│   ├── api/                  # Rotas da API (Endpoints)
│   │   ├── adm_inscricoes.py
│   │   ├── eventos_all.py
│   │   ├── eventos.py
│   │   ├── inscricoes.py
│   │   ├── mudar_senha.py
│   │   └── usuarios.py
│   ├── core/                 # Configurações centrais e segurança
│   │   ├── auth_token.py
│   │   ├── cache.py
│   │   └── security.py
│   ├── database/             # Configuração e sessão do banco
│   │   └── session.py
│   ├── models/               # Modelos do banco de dados (SQLAlchemy)
│   │   ├── models_eventos.py
│   │   ├── models_inscricao.py
│   │   └── models_usuarios.py
│   ├── schemas/              # Schemas de validação (Pydantic)
│   │   ├── schemas_eventos_all.py
│   │   ├── schemas_eventos.py
│   │   ├── schemas_inscricoes.py
│   │   ├── schemas_mudar_senha.py
│   │   ├── schemas_token_refresh.py
│   │   └── schemas_usuarios.py
│   └── services/             # Serviços externos e regras de negócio
│       └── email_service.py
├── assets/                   # Imagens e arquivos estáticos do README
├── frontend/                 # Código do Frontend
│   ├── css/                  # Estilos
│   │   ├── style_senha.css
│   │   └── style.css
│   ├── js/                   # Scripts JavaScript
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── eventos.js
│   │   ├── feedback.js
│   │   ├── formulario_redefinir_senha.js
│   │   ├── inscricoes.js
│   │   ├── recuperar_senha.js
│   │   └── usuario_e_acesso.js
│   ├── dockerfile.frontend   # Dockerfile específico do front
│   ├── index.html
│   └── redefinir_senha.html
├── tests/                    # Testes automatizados de algumas rotas
│   ├── _init_.py
│   ├── conftest.py
│   └── test_routers.py
├── .env                      # Variáveis de ambiente 
├── .env.example              # Exemplo de variáveis de ambiente
├── .gitignore                # Arquivos ignorados pelo Git
├── alembic.ini               # Configuração do Alembic
├── docker-compose.yaml       # Orquestração de containers
├── dockerfile                # Dockerfile do Backend
├── main.py                   # Ponto de entrada da aplicação FastAPI
├── README.md                 # Documentação do projeto
└── requirements.txt          # Dependências do Python
</code>
</pre>

<br></br>

<div align="left">
<h2>Autor: João Vitor de Jesus Correia</h2>

<h2>Meu Linkedln:</h2> 
<a href="https://www.linkedin.com/public-profile/settings/?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_self_edit_contact_info%3Bnyp64sk5Q5COGOwaEfV1HQ%3D%3D">Clique aqui</a>