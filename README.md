# Biblioteca CSDS — Frontend integrado ao backend real

## Requisitos
- Node.js 18+
- Backend Express/Prisma rodando em `http://localhost:3333`
- PostgreSQL configurado no backend
- Categorias existentes na tabela `categorias`

## Executar
```bash
npm install
cp .env.example .env.local
npm run dev
```
Acesse http://localhost:3000.

## Integração real
O frontend usa `NEXT_PUBLIC_DATA_SOURCE=api` por padrão e consome:
- `GET /api/livros` (rota de consulta adicionada ao backend)
- `GET /api/categorias` (rota de consulta adicionada ao backend)
- `GET /api/dashboard/resumo` (rota de consulta adicionada ao backend)
- `GET /api/livros/buscar-externo?busca=...` (Open Library)
- `POST /api/livros`
- `POST /api/emprestimos`
- `PATCH /api/emprestimos/:id/devolver`
- `GET /api/relatorios/emprestimos`

## Dados importantes
O backend não tem tabela/modelo de alunos. Por isso, o formulário solicita `aluno_id` numérico e turma. O empréstimo usa `exemplar_id` numérico, selecionado a partir dos exemplares disponíveis.
O endpoint de relatório não retorna nome do aluno; a interface identifica como `Aluno #<id>`.
O backend não oferece envio manual de e-mail/WhatsApp nem geração de PDF de etiqueta. A interface não chama esses endpoints inexistentes; a etiqueta pode ser impressa pelo navegador após o cadastro.

## Arquitetura
- `domain`: contratos de entidades e repositórios.
- `application`: casos de uso.
- `infrastructure`: implementações REST/Mock e composição.
- `presentation`: telas, hooks SWR e componentes.
Os componentes não fazem chamadas HTTP diretamente. A comunicação é feita por repositórios e hooks.
