import type { Book, CreateBookInput, CreateLoanInput, DashboardSummary, Loan } from "@/domain/types";
export interface BooksRepository { list(): Promise<Book[]>; create(input: CreateBookInput): Promise<Book>; }
export interface LoansRepository { list(): Promise<Loan[]>; create(input: CreateLoanInput): Promise<Loan>; returnBook(id: string): Promise<void>; }
export interface DashboardRepository { getSummary(): Promise<DashboardSummary>; }
