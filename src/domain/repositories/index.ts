
import type {
    Book,
    CreateBookInput,
    CreateLoanInput,
    DashboardSummary,
    Loan,
    UpdateBookInput,
  } from "@/domain/types";
  
  export interface BooksRepository {
    list(): Promise<Book[]>;
  
    create(input: CreateBookInput): Promise<Book>;
  
    update(
      bookId: number,
      exemplarId: string,
      input: UpdateBookInput
    ): Promise<void>;
  
    delete(bookId: number): Promise<void>;
  }
  
  export interface LoansRepository {
    list(): Promise<Loan[]>;
  
    create(input: CreateLoanInput): Promise<Loan>;
  
    returnBook(id: string): Promise<void>;
  }
  
  export interface DashboardRepository {
    getSummary(): Promise<DashboardSummary>;
  }
  