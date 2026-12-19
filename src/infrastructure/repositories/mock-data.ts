import type { Book, DashboardSummary, Loan } from "@/domain/types";
export const initialBooks: Book[] = [
 {id:"1",bookId:1,tag:"EX-0001",title:"O Pequeno Príncipe",author:"Antoine de Saint-Exupéry",isbn:"9788522031438",year:2018,status:"DISPONIVEL",categoryId:1,categoryName:"Literatura"},
 {id:"2",bookId:2,tag:"EX-0002",title:"O Menino Maluquinho",author:"Ziraldo",isbn:"9788506055106",year:2012,status:"EMPRESTADO",categoryId:1,categoryName:"Literatura"},
];
export const initialLoans: Loan[] = [
 {id:"1",studentId:10,studentName:"Aluno #10",className:"9º Ano A",exemplarId:"2",bookTag:"EX-0002",bookTitle:"O Menino Maluquinho",checkoutDate:"2026-12-05",dueDate:"2026-12-20",status:"ATIVO"},
];
export const initialSummary: DashboardSummary = {totalExemplares:2,livrosEmprestados:1,prazoExpirando:0,emAtraso:0};
