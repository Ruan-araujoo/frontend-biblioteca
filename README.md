# Frontend — Biblioteca Casa São Domingos Sávio

Interface web da Biblioteca Casa São Domingos Sávio, desenvolvida com Next.js, React e TypeScript. A aplicação consome a API REST do backend para gerenciar o acervo, os alunos e os empréstimos.

## Tecnologias

- Next.js 15
- React 19
- TypeScript
- SWR
- Lucide React
- CSS

## Requisitos

- Node.js
- npm
- Backend da biblioteca em execução
- Banco de dados configurado no backend

## Configuração

Entre na pasta do frontend:

```bash
cd frontend-biblioteca
```

Instale as dependências:

```bash
npm install
```

Crie o arquivo `.env.local` na raiz do frontend e configure:

```env
NEXT_PUBLIC_DATA_SOURCE=api
NEXT_PUBLIC_API_URL=http://localhost:3333/api
```

A variável `NEXT_PUBLIC_API_URL` define o endereço da API utilizada pela aplicação.

## Executar a aplicação

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse:

`http://localhost:3000`

## Comandos disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção |
| `npm start` | Executa a versão de produção |
| `npm run lint` | Executa o comando de lint configurado no projeto |

## Funcionalidades

### Dashboard

Visualização de informações resumidas sobre o acervo e os empréstimos.

### Gestão de livros e acervo

- Cadastro e consulta de livros.
- Pesquisa de informações externas por meio da Open Library.
- Preenchimento de informações como título, autor, ISBN e editora, quando disponíveis.
- Pré-visualização da capa do livro antes do cadastro.
- Edição dos dados dos livros.
- Visualização da capa cadastrada.
- Exclusão com confirmação personalizada, exibindo informações do livro.

### Categorias

Consulta das categorias utilizadas para organizar os livros.

### Alunos

Consulta dos alunos cadastrados, incluindo nome, turma, turno e situação.

### Empréstimos

- Seleção do aluno cadastrado.
- Seleção de exemplar disponível.
- Registro de empréstimos.
- Controle de datas previstas para devolução.
- Registro de devoluções.

### Relatórios

Consulta das informações dos empréstimos disponibilizadas pelo backend.

### Alertas

Exibição de alertas relacionados a empréstimos atrasados e próximos do vencimento. A interface atualiza os dados periodicamente.

## Arquitetura

O frontend utiliza uma arquitetura organizada em camadas:

- `domain`: tipos, entidades e contratos dos repositórios.
- `application`: casos de uso da aplicação.
- `infrastructure`: integração com a API e implementações dos repositórios.
- `presentation`: páginas, componentes, hooks e interface do usuário.

Os componentes utilizam hooks e repositórios para acessar os dados, mantendo a comunicação HTTP separada da apresentação.

## Integração com o backend

A aplicação utiliza a API REST do backend para consultar e cadastrar informações.

A URL-base é definida pela variável `NEXT_PUBLIC_API_URL`.

O frontend depende do backend em execução para acessar os dados reais da biblioteca.

## Observações

- A consulta de livros externos utiliza a Open Library.
- A exibição da capa depende da disponibilidade de uma imagem fornecida pela consulta externa ou cadastrada no livro.
- Os alertas são exibidos na interface conforme as informações dos empréstimos.
- O projeto não realiza envio efetivo de e-mails ou mensagens pelo WhatsApp.

## Equipe de desenvolvimento

- Ruan
- Guilherme
- Wendel

Projeto desenvolvido para a Biblioteca Casa São Domingos Sávio — TecInfo.