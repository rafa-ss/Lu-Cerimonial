# Sistema de Gerenciamento de Cerimonial e Eventos

Uma solução web moderna, responsiva, profissional e robusta projetada especificamente para empresas de cerimonial gerenciarem seus eventos, convidados, fornecedores e equipes de maneira centralizada e intuitiva. 

O conceito principal desta aplicação é **o Evento como o centro de tudo**. Após a criação de um evento, todas as suas informações — informações gerais, lista de convidados (com importação via Excel), vinculação de fornecedores parceiros e escalação da equipe de assessoria — são gerenciadas dentro do painel exclusivo daquele evento.

---

## 🛠️ Tecnologias Utilizadas

### Frontend
* **React.js & Vite**: Ambiente ultrarrápido para desenvolvimento e build.
* **Tailwind CSS**: Estilização moderna com tema claro, minimalista e detalhes elegantes em azul-marinho e dourado.
* **React Router DOM (v6)**: Gerenciamento de rotas com proteção contra acessos não autenticados.
* **Axios**: Cliente HTTP para comunicação integrada com o backend, configurado com interceptador automático de tokens de autorização.
* **React Hook Form**: Validação robusta de formulários e excelente desempenho de inputs.
* **TanStack Query (React Query v5)**: Cache inteligente, sincronização de dados em tempo real e revalidações automáticas em segundo plano.
* **Lucide React**: Biblioteca de ícones moderna e minimalista.
* **SheetJS (XLSX)**: Leitura e conversão client-side de arquivos Excel para importação em lote de convidados.

### Backend
* **Node.js & Express.js**: API REST escalável organizada sob o padrão de arquitetura **MVC (Model, View, Controller)**.
* **Mongoose (MongoDB)**: Modelagem e persistência de dados utilizando relacionamentos por `ObjectId` e coleções estruturadas.
* **Supabase Auth**: Autenticação profissional e segura. O banco de dados do MongoDB **não armazena senhas**, mantendo estrita integridade.
* **jsonwebtoken & Supabase SDK**: Verificação híbrida e segura do token JWT do Supabase tanto offline quanto online.

---

## 📂 Arquitetura e Organização de Pastas

```
/
├── backend/                  # Estrutura do Servidor REST (Padrão MVC)
│   ├── src/
│   │   ├── config/           # Conexões com Banco de Dados e Supabase
│   │   │   ├── db.js
│   │   │   └── supabase.js
│   │   ├── controllers/      # Controladores que contêm a lógica de negócios
│   │   │   ├── eventController.js
│   │   │   ├── guestController.js
│   │   │   ├── staffController.js
│   │   │   ├── supplierController.js
│   │   │   └── userController.js
│   │   ├── middlewares/      # Filtros de requisição e tratamento de erros
│   │   │   ├── authMiddleware.js
│   │   │   └── errorMiddleware.js
│   │   ├── models/           # Esquemas Mongoose (Coleções MongoDB)
│   │   │   ├── User.js
│   │   │   ├── Event.js
│   │   │   ├── Guest.js
│   │   │   ├── Supplier.js
│   │   │   ├── Staff.js
│   │   │   ├── EventSupplier.js
│   │   │   └── EventStaff.js
│   │   ├── routes/           # Rotas da API REST protegidas
│   │   │   ├── eventRoutes.js
│   │   │   ├── guestRoutes.js
│   │   │   ├── staffRoutes.js
│   │   │   ├── supplierRoutes.js
│   │   │   └── userRoutes.js
│   │   ├── app.js            # Configuração e middleware Express
│   │   └── index.js          # Ponto de entrada do servidor backend
│   └── package.json
│
├── frontend/                 # Aplicação Cliente (React + Vite)
│   ├── src/
│   │   ├── components/       # Componentes globais reutilizáveis
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Sidebar.jsx   # Barra lateral moderna e recolhível
│   │   │   ├── Header.jsx    # Cabeçalho adaptável com data por extenso
│   │   │   └── Layout.jsx    # Estrutura global e rotas protegidas
│   │   ├── context/          # Provedor de contexto global de autenticação
│   │   │   └── AuthContext.jsx
│   │   ├── config/           # Configuração cliente do Supabase
│   │   │   └── supabase.js
│   │   ├── services/         # Configuração do Axios e interceptador de JWT
│   │   │   └── api.js
│   │   ├── pages/            # Telas da Aplicação
│   │   │   ├── Login.jsx     # Login, cadastro e recuperação de senha
│   │   │   ├── Dashboard.jsx # Estatísticas e próximos eventos
│   │   │   ├── Events.jsx    # Visualização de cards e criação de eventos
│   │   │   ├── EventDetails.jsx # Página Central (Abas: Informações, Convidados, Fornecedores, Equipe)
│   │   │   ├── Suppliers.jsx # Cadastro e gestão geral de fornecedores
│   │   │   ├── Staff.jsx     # Cadastro e gestão geral de equipe
│   │   │   └── Profile.jsx   # Edição de perfil do cerimonialista
│   │   ├── App.jsx           # Provedores e definição de rotas
│   │   ├── index.css         # Configurações do Tailwind CSS e scrollbars
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
│
├── .env                      # Arquivo de configuração de ambiente ativo
├── .env.example              # Exemplo estruturado das variáveis de ambiente
└── package.json              # Configuração Workspace (Execução Concorrente)
```

---

## 🚀 Como Executar o Projeto

Para rodar o projeto de forma rápida e integrada com apenas um comando no terminal:

### 1. Requisitos Prévios
Certifique-se de possuir o **Node.js** instalado em seu computador (v16 ou superior).

### 2. Instalação das Dependências
Instale todas as dependências do ecossistema de uma única vez rodando o comando a seguir na pasta raiz do projeto:
```bash
npm run install:all
```

### 3. Executando em Modo de Desenvolvimento
Para iniciar de forma concorrente o servidor Node.js backend (porta 5000) e a aplicação React frontend (porta 3000):
```bash
npm run dev
```

Abra o navegador em `http://localhost:3000` para começar a utilizar!

---

## ⚡ Recursos e Facilidades Especiais do Ambiente de Testes

Para garantir que o avaliador ou desenvolvedor consiga rodar e testar **toda a aplicação instantaneamente** sem necessidade de configurações burocráticas locais, desenvolvemos dois recursos incríveis:

### 🌟 1. Banco de Dados MongoDB Local Inteligente
Se a variável `MONGODB_URI` no arquivo `.env` for deixada em branco, o backend iniciará automaticamente um **MongoDB em Memória** (`mongodb-memory-server`). 
* O banco de dados funcionará de forma transparente em segundo plano, criando coleções e relacionando dados.
* Nenhuma instalação prévia de MongoDB no seu sistema operacional é exigida para fins de teste!

### 🔒 2. Modo de Autenticação Demonstrativo (Mock Auth)
Se você não configurar ou deixar as chaves do Supabase como `"mock"` no arquivo `.env`, o sistema ativará o **Modo de Autenticação Demo**.
* Permite logar, registrar contas, recuperar senhas e simular a sessão de forma 100% funcional diretamente na tela.
* Para logar rapidamente, utilize qualquer e-mail (Ex: `demo@example.com`) e qualquer senha (Ex: `123456`).
* O backend receberá as sessões e sincronizará perfeitamente o perfil do usuário na coleção `users` do MongoDB.
* **Pronto para produção:** Ao inserir as chaves reais do Supabase, o sistema desativa o modo de simulação e passa a usar 100% o Supabase Auth com toda a segurança.

---

## 🎯 Principais Funcionalidades Implementadas

### 📅 Eventos (O Coração do Sistema)
* Criação, edição e exclusão de eventos cerimonias completos.
* Cada evento possui sua página de gestão integrada baseada em abas:
  1. **Informações**: Edite qualquer dado específico do evento (local, data, telefone, observações, etc.).
  2. **Convidados**:
     * Cadastro manual com acompanhantes.
     * **Importação via planilha Excel (.xlsx)**: Lê a planilha no navegador usando SheetJS, valida linhas vazias, previne automaticamente a inclusão de convidados duplicados no evento, registra o número exato de importações bem-sucedidas e cria um relatório detalhado de erros/linhas ignoradas para o operador.
  3. **Fornecedores**: Vincula fornecedores pré-cadastrados ao evento. Permite adicionar ou remover vínculos com apenas um clique.
  4. **Equipe**: Escala profissionais e assessores cadastrados e ativos para trabalhar no dia do evento.

### 🤝 Cadastro de Fornecedores Gerais
* Módulo unificado para cadastrar, editar e excluir parceiros (Buffet, Fotografia, Decoração, DJ). Uma vez cadastrado, o fornecedor está disponível para ser vinculado em múltiplos eventos.

### 👥 Cadastro de Equipe unificado
* Cadastro de assessores com funções padrão (Cerimonialista, Recepcionista, Mestre de Cerimônia, Portaria, Dama de Companhia, Apoio). Controle de status (Ativo/Inativo) para escala opcional em eventos.

### 📊 Dashboard
* Painel estético e minimalista exibindo os totais gerais da empresa de cerimonial e o cronograma dos 5 próximos eventos marcados para o futuro.
