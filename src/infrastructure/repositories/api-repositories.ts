
import type {
  BooksRepository,
  LoansRepository,
  DashboardRepository,
} from "@/domain/repositories";

import type {
  Book,
  CreateBookInput,
  CreateLoanInput,
  DashboardSummary,
  ExternalBook,
  Loan,
  Category,
  Student,
  UpdateBookInput,
} from "@/domain/types";

const baseUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333/api";

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });

  const raw = await response.text();
  const payload = raw ? JSON.parse(raw) : undefined;

  if (!response.ok) {
    throw new Error(
      payload?.erro ??
        payload?.mensagem ??
        `Erro na API (${response.status}).`
    );
  }

  return payload as T;
}

type ApiBook = {
  id: number;
  isbn?: string | null;
  titulo: string;
  autor: string;
  editora?: string | null;
  ano?: number | null;
  descricao?: string | null;
  capaUrl?: string | null;
  categoriaId?: number;
  categoria?: {
    nome: string;
  };
};

type ApiAvailableItem = {
  id: number;
  codigo: string;
  status: string;
  livro: ApiBook;
};

type ApiLoan = {
  id: number;
  alunoId: number | null;
  nomeAluno?: string | null;
  turmaSnapshot?: string | null;
  exemplarId: number;
  dataRetirada: string;
  dataPrevista: string;
  dataDevolucao?: string | null;
  status: string;
  exemplar: {
    id: number;
    codigo: string;
    livro: {
      titulo: string;
      autor: string;
      isbn?: string | null;
    };
  };
};

function mapBooks(rows: ApiAvailableItem[]): Book[] {
  return rows.map((item) => {
    const book = item.livro;

    return {
      id: String(item.id),
      bookId: book.id,
      tag: item.codigo,
      title: book.titulo,
      author: book.autor,
      isbn: book.isbn ?? undefined,
      publisher: book.editora ?? undefined,
      year: book.ano ?? undefined,
      status: item.status,
      coverUrl: book.capaUrl ?? undefined,
      synopsis: book.descricao ?? undefined,
      categoryId: book.categoriaId ?? 0,
      categoryName: book.categoria?.nome,
    };
  });
}

function mapLoan(row: ApiLoan): Loan {
  return {
    id: String(row.id),
    studentId: row.alunoId ?? null,
    studentName:
      row.nomeAluno?.trim() ||
      (row.alunoId ? `Aluno #${row.alunoId}` : "Nome não informado"),
    className: row.turmaSnapshot ?? "Turma não informada",
    exemplarId: String(row.exemplarId),
    bookTag: row.exemplar.codigo,
    bookTitle: row.exemplar.livro.titulo,
    checkoutDate: String(row.dataRetirada).slice(0, 10),
    dueDate: String(row.dataPrevista).slice(0, 10),
    returnedAt: row.dataDevolucao
      ? String(row.dataDevolucao).slice(0, 10)
      : undefined,
    status: row.status,
  };
}

export class ApiBooksRepository implements BooksRepository {
  async list(): Promise<Book[]> {
    const response = await request<{
      livros: ApiAvailableItem[];
      totalDisponiveis: number;
    }>("/acervo/disponiveis");

    return mapBooks(response.livros);
  }

  async create(input: CreateBookInput): Promise<Book> {
    const result = await request<{
      livro: ApiBook;
      exemplar: {
        id: number;
        codigo: string;
        status: string;
      };
    }>("/livros", {
      method: "POST",
      body: JSON.stringify({
        isbn: input.isbn || undefined,
        titulo: input.title,
        autor: input.author,
        editora: input.publisher || undefined,
        ano: input.year || undefined,
        descricao: input.synopsis || undefined,
        capaUrl: input.coverUrl || undefined,
        categoria_id: input.categoryId,
        estante: input.shelf,
        prateleira: input.shelfPosition,
      }),
    });

    const [created] = mapBooks([
      {
        id: result.exemplar.id,
        codigo: result.exemplar.codigo,
        status: result.exemplar.status,
        livro: result.livro,
      },
    ]);

    return created;
  }

  async update(
    bookId: number,
    exemplarId: string,
    input: UpdateBookInput
  ): Promise<void> {
    await request(`/livros/${bookId}`, {
      method: "PUT",
      body: JSON.stringify({
        titulo: input.title,
        autor: input.author,
        isbn: input.isbn || undefined,
        editora: input.publisher || undefined,
        ano: input.year || undefined,
        descricao: input.synopsis || undefined,
        capaUrl: input.coverUrl || undefined,
        categoriaId: input.categoryId,
      }),
    });

    await request(`/acervo/exemplares/${exemplarId}`, {
      method: "PUT",
      body: JSON.stringify({
        codigoBarras: input.barcode || undefined,
        status: input.status,
        observacao: input.observation || undefined,
        etiquetaDados: {
          estante: input.shelf,
          prateleira: input.shelfPosition,
          formato: input.labelFormat || "PDF_A6",
        },
      }),
    });
  }

  async delete(bookId: number): Promise<void> {
    await request(`/livros/${bookId}`, {
      method: "DELETE",
    });
  }
}

export class ApiLoansRepository implements LoansRepository {
  async list(): Promise<Loan[]> {
    const rows = await request<ApiLoan[]>(
      "/relatorios/emprestimos"
    );

    return rows.map(mapLoan);
  }

  async create(input: CreateLoanInput): Promise<Loan> {
    const created = await request<{ emprestimo: ApiLoan }>(
      "/emprestimos",
      {
        method: "POST",
        body: JSON.stringify({
          alunoId: input.studentId,
          nomeAluno: input.studentName,
          turmaSnapshot: input.className,
          exemplarId: Number(input.exemplarId),
          dataPrevista: input.dueDate,
        }),
      }
    );

    return mapLoan(created.emprestimo);
  }

  async returnBook(id: string): Promise<void> {
    await request(
      `/emprestimos/${encodeURIComponent(id)}/devolver`,
      {
        method: "PATCH",
      }
    );
  }
}

export class ApiDashboardRepository
  implements DashboardRepository {
  getSummary() {
    return request<DashboardSummary>("/dashboard/resumo");
  }
}

export const bibliotecaApi = {
  listCategories: () => request<Category[]>("/categorias"),

  listStudents: () => request<Student[]>("/alunos"),

  searchExternalBook: (query: string) =>
    request<ExternalBook[]>(
      `/livros/buscar-externo?${new URLSearchParams({
        busca: query,
      })}`
    ),
};
