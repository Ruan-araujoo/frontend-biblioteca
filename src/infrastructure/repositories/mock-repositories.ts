import type {
  BooksRepository,
  LoansRepository,
  DashboardRepository,
} from "@/domain/repositories";

import type {
  Book,
  CreateBookInput,
  CreateLoanInput,
  Loan,
  UpdateBookInput,
} from "@/domain/types";

import {
  initialBooks,
  initialLoans,
  initialSummary,
} from "./mock-data";

let books = [...initialBooks];
let loans = [...initialLoans];

export class MockBooksRepository implements BooksRepository {
  async list(): Promise<Book[]> {
    return books;
  }

  async create(input: CreateBookInput): Promise<Book> {
    const item: Book = {
      id: String(books.length + 1),
      bookId: books.length + 1,
      tag: `EX-${String(books.length + 1).padStart(4, "0")}`,
      title: input.title,
      author: input.author,
      isbn: input.isbn,
      publisher: input.publisher,
      year: input.year,
      synopsis: input.synopsis,
      status: "DISPONIVEL",
      categoryId: input.categoryId,
    };

    books = [item, ...books];
    return item;
  }

  async update(
    bookId: number,
    exemplarId: string,
    input: UpdateBookInput
  ): Promise<void> {
    books = books.map((book) => {
      if (
        book.bookId !== bookId ||
        book.id !== exemplarId
      ) {
        return book;
      }

      return {
        ...book,
        title: input.title,
        author: input.author,
        isbn: input.isbn,
        publisher: input.publisher,
        year: input.year,
        synopsis: input.synopsis,
        coverUrl: input.coverUrl,
        categoryId: input.categoryId ?? book.categoryId,
        tag: input.tag,
        status: input.status,
      };
    });
  }

  async delete(bookId: number): Promise<void> {
    books = books.filter((book) => book.bookId !== bookId);
  }
}

export class MockLoansRepository implements LoansRepository {
  async list(): Promise<Loan[]> {
    return loans;
  }

  async create(input: CreateLoanInput): Promise<Loan> {
    const book = books.find(
      (book) => book.id === String(input.exemplarId)
    );

    if (!book || book.status !== "DISPONIVEL") {
      throw new Error("Exemplar indisponível.");
    }

    const item: Loan = {
      id: String(loans.length + 1),
      studentId: null,
      studentName: input.studentName,
      className: input.className,
      exemplarId: String(input.exemplarId),
      bookTag: book.tag,
      bookTitle: book.title,
      checkoutDate: new Date().toISOString().slice(0, 10),
      dueDate: input.dueDate,
      status: "ATIVO",
    };

    loans = [item, ...loans];

    books = books.map((book) =>
      book.id === String(input.exemplarId)
        ? { ...book, status: "EMPRESTADO" }
        : book
    );

    return item;
  }

  async returnBook(id: string): Promise<void> {
    loans = loans.map((loan) =>
      loan.id === id
        ? { ...loan, status: "DEVOLVIDO" }
        : loan
    );

    const loan = loans.find((item) => item.id === id);

    if (loan) {
      books = books.map((book) =>
        book.id === loan.exemplarId
          ? { ...book, status: "DISPONIVEL" }
          : book
      );
    }
  }
}

export class MockDashboardRepository
  implements DashboardRepository
{
  async getSummary() {
    return initialSummary;
  }
}
