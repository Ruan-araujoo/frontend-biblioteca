import type { BooksRepository, LoansRepository, DashboardRepository } from "@/domain/repositories";
import type { Book, CreateBookInput, CreateLoanInput, Loan } from "@/domain/types";
import { initialBooks, initialLoans, initialSummary } from "./mock-data";
let books=[...initialBooks]; let loans=[...initialLoans];
export class MockBooksRepository implements BooksRepository {
 async list(){return books;}
 async create(input:CreateBookInput):Promise<Book>{const item:Book={id:String(books.length+1),bookId:books.length+1,tag:`EX-${String(books.length+1).padStart(4,"0")}`,title:input.title,author:input.author,isbn:input.isbn,year:input.year,status:"DISPONIVEL",categoryId:input.categoryId};books=[item,...books];return item;}
}
export class MockLoansRepository implements LoansRepository {
 async list(){return loans;}
 async create(input:CreateLoanInput):Promise<Loan>{const book=books.find(b=>b.id===String(input.exemplarId));if(!book||book.status!=="DISPONIVEL")throw new Error("Exemplar indisponível.");const item:Loan={id:String(loans.length+1),studentId:input.studentId,studentName:`Aluno #${input.studentId}`,className:input.className,exemplarId:String(input.exemplarId),bookTag:book.tag,bookTitle:book.title,checkoutDate:new Date().toISOString().slice(0,10),dueDate:input.dueDate,status:"ATIVO"};loans=[item,...loans];books=books.map(b=>b.id===book.id?{...b,status:"EMPRESTADO"}:b);return item;}
 async returnBook(id:string){loans=loans.map(l=>l.id===id?{...l,status:"DEVOLVIDO"}:l);}
}
export class MockDashboardRepository implements DashboardRepository { async getSummary(){return initialSummary;} }
