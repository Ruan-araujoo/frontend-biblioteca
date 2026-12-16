import type { BooksRepository, LoansRepository } from "@/domain/repositories";
import type { CreateBookInput, CreateLoanInput } from "@/domain/types";
export class CreateBook { constructor(private readonly repository: BooksRepository) {} execute(input: CreateBookInput) { return this.repository.create(input); } }
export class CreateLoan { constructor(private readonly repository: LoansRepository) {} execute(input: CreateLoanInput) { return this.repository.create(input); } }
export class ReturnLoan { constructor(private readonly repository: LoansRepository) {} execute(id: string) { return this.repository.returnBook(id); } }
