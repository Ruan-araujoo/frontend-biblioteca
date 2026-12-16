import type { BooksRepository, LoansRepository, DashboardRepository } from "@/domain/repositories";
import type { Book, CreateBookInput, CreateLoanInput, DashboardSummary, ExternalBook, Loan, Category } from "@/domain/types";

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const raw = await response.text();
  const payload = raw ? JSON.parse(raw) : undefined;
  if (!response.ok) {
    throw new Error(payload?.erro ?? payload?.mensagem ?? `Erro na API (${response.status}).`);
  }
  return payload as T;
}

type ApiBook = {
  id: number; isbn?: string | null; titulo: string; autor: string; editora?: string | null;
  ano?: number | null; descricao?: string | null; capa_url?: string | null; categoria_id: number;
  categorias?: { nome: string };
  exemplares: Array<{ id: number; codigo: string; status: string }>;
};
type ApiLoan = {
  id: number; aluno_id: number; turma_snapshot?: string | null; exemplar_id: number;
  data_retirada: string; data_prevista: string; data_devolucao?: string | null; status: string;
  exemplares: { id: number; codigo: string; livros: { titulo: string; autor: string; isbn?: string | null } };
};

function mapBooks(rows: ApiBook[]): Book[] {
  return rows.flatMap(book => book.exemplares.map(copy => ({
    id: String(copy.id), bookId: book.id, tag: copy.codigo, title: book.titulo, author: book.autor,
    isbn: book.isbn, publisher: book.editora, year: book.ano, status: copy.status,
    coverUrl: book.capa_url, synopsis: book.descricao, categoryId: book.categoria_id,
    categoryName: book.categorias?.nome,
  })));
}
function mapLoan(row: ApiLoan): Loan {
  return {
    id: String(row.id), studentId: row.aluno_id, studentName: `Aluno #${row.aluno_id}`,
    className: row.turma_snapshot ?? "Turma não informada", exemplarId: String(row.exemplar_id),
    bookTag: row.exemplares.codigo, bookTitle: row.exemplares.livros.titulo,
    checkoutDate: String(row.data_retirada).slice(0,10), dueDate: String(row.data_prevista).slice(0,10),
    returnedAt: row.data_devolucao ? String(row.data_devolucao).slice(0,10) : undefined,
    status: row.status,
  };
}

export class ApiBooksRepository implements BooksRepository {
  async list(): Promise<Book[]> { return mapBooks(await request<ApiBook[]>("/livros")); }
  async create(input: CreateBookInput): Promise<Book> {
    const result = await request<{ livro: ApiBook; exemplar: { id: number; codigo: string; status: string } }>("/livros", {
      method: "POST",
      body: JSON.stringify({
        isbn: input.isbn || undefined, titulo: input.title, autor: input.author,
        editora: input.publisher || undefined, ano: input.year || undefined,
        descricao: input.synopsis || undefined, categoria_id: input.categoryId,
        estante: input.shelf, prateleira: input.shelfPosition,
      }),
    });
    const [created] = mapBooks([{...result.livro, exemplares:[result.exemplar]}]);
    return created;
  }
}
export class ApiLoansRepository implements LoansRepository {
  async list(): Promise<Loan[]> {
    const rows = await request<ApiLoan[]>("/relatorios/emprestimos");
    return rows.map(mapLoan);
  }
  async create(input: CreateLoanInput): Promise<Loan> {
    const created = await request<ApiLoan>("/emprestimos", {
      method: "POST",
      body: JSON.stringify({
        aluno_id: input.studentId, turma_snapshot: input.className,
        exemplar_id: input.exemplarId, data_prevista: input.dueDate,
      }),
    });
    return mapLoan(created);
  }
  async returnBook(id: string): Promise<void> {
    await request<{ mensagem: string }>(`/emprestimos/${encodeURIComponent(id)}/devolver`, { method: "PATCH" });
  }
}
export class ApiDashboardRepository implements DashboardRepository {
  getSummary() { return request<DashboardSummary>("/dashboard/resumo"); }
}

export const bibliotecaApi = {
  listCategories: () => request<Category[]>("/categorias"),
  searchExternalBook: (query: string) =>
    request<ExternalBook[]>(`/livros/buscar-externo?${new URLSearchParams({ busca: query })}`),
};
