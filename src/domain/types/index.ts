
export type BookStatus = "DISPONIVEL" | "EMPRESTADO" | "ATRASADO" | string;
export type LoanStatus = "ATIVO" | "ATRASADO" | "DEVOLVIDO" | string;

export interface Category {
  id: number;
  nome: string;
}

export interface Student {
  id: number;
  nome: string;
  turma: string;
  turno: string;
  ativo: boolean;
  criadoEm: string;
}

export interface Book {
  id: string;
  bookId: number;
  tag: string;
  title: string;
  author: string;
  isbn?: string | null;
  publisher?: string | null;
  year?: number | null;
  status: BookStatus;
  coverUrl?: string | null;
  synopsis?: string | null;
  categoryId: number;
  categoryName?: string;
}

export interface Loan {
  id: string;
  studentId: number | null;
  studentName: string;
  className: string;
  exemplarId: string;
  bookTag: string;
  bookTitle: string;
  checkoutDate: string;
  dueDate: string;
  returnedAt?: string;
  status: LoanStatus;
}

export interface DashboardSummary {
  totalExemplares: number;
  livrosEmprestados: number;
  prazoExpirando: number;
  emAtraso: number;
}

export interface CreateBookInput {
  coverUrl?: string;
  isbn?: string;
  title: string;
  author: string;
  publisher?: string;
  year?: number;
  synopsis?: string;
  categoryId: number;
  shelf: string;
  shelfPosition: number;
}

export interface CreateLoanInput {
  studentId: number;
  studentName: string;
  className: string;
  exemplarId: number;
  dueDate: string;
}

export interface ExternalBook {
  isbn?: string | null;
  titulo: string;
  autor: string;
  editora?: string | null;
  ano?: number | null;
  descricao?: string | null;
  capa_url?: string | null;
  capaUrl?: string | null;
}

// Dados utilizados na edição da obra e do exemplar
export interface UpdateBookInput {
  title: string;
  author: string;
  isbn?: string;
  publisher?: string;
  year?: number;
  synopsis?: string;
  coverUrl?: string;
  categoryId?: number;

  tag: string;
  barcode?: string;
  status: string;
  observation?: string;

  shelf?: string;
  shelfPosition?: number;
  labelFormat?: string;
}
