'use client';
import { useState } from "react";
import { CheckCircle2, Plus, RotateCcw, AlertTriangle } from "lucide-react";
import { useBooks, useLoans } from "@/presentation/hooks/use-library";
import { PageHeader, StatusPill, PrimaryButton } from "./ui";

export function LoansPage() {
 const {data:loans=[],create,returnBook,isLoading,error}=useLoans();
 const {data:books=[]}=useBooks();
 const available=books.filter(book=>book.status==="DISPONIVEL");
 const [form,setForm]=useState({studentId:"",className:"",exemplarId:"",dueDate:""});
 const [returnId,setReturnId]=useState(""); const [message,setMessage]=useState("");
 const submit=async(e:React.FormEvent)=>{e.preventDefault();setMessage("");try{await create({studentId:Number(form.studentId),className:form.className,exemplarId:Number(form.exemplarId),dueDate:form.dueDate});setMessage("Empréstimo registrado com sucesso.");setForm({...form,studentId:"",exemplarId:""});}catch(err){setMessage(err instanceof Error?err.message:"Não foi possível registrar.");}};
 const doReturn=async()=>{if(!returnId){setMessage("Selecione um empréstimo ativo.");return;}try{await returnBook(returnId);setMessage("Devolução registrada com sucesso.");setReturnId("");}catch(err){setMessage(err instanceof Error?err.message:"Erro ao registrar devolução.");}};
 const activeLoans=loans.filter(l=>l.status!=="DEVOLVIDO");
 return <section>
  <PageHeader title="Empréstimos e Devoluções" subtitle="Registre empréstimos e devoluções usando os identificadores do banco de dados."/>
  <div className="loans-grid">
   <div className="stack">
    <form className="panel loan-form" onSubmit={submit}><div className="panel-heading"><div><h2><Plus size={17}/> Novo empréstimo</h2><p>O backend exige o ID numérico do aluno e do exemplar.</p></div></div>
     <div className="form-grid">
      <label>ID do aluno<input required type="number" min="1" value={form.studentId} onChange={e=>setForm({...form,studentId:e.target.value})} placeholder="Ex.: 10"/></label>
      <label>Turma<input required value={form.className} onChange={e=>setForm({...form,className:e.target.value})} placeholder="Ex.: 9º Ano A"/></label>
      <label className="full">Exemplar disponível<select required value={form.exemplarId} onChange={e=>setForm({...form,exemplarId:e.target.value})}><option value="">Selecione o exemplar</option>{available.map(book=><option key={book.id} value={book.id}>{book.tag} — {book.title}</option>)}</select>{available.length===0&&<small className="error-text">Nenhum exemplar disponível ou acervo ainda não carregado.</small>}</label>
      <label className="full">Data prevista para devolução<input type="date" required value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></label>
     </div>
     <div className="notice-inline"><CheckCircle2 size={16}/> A data de retirada é preenchida automaticamente pelo backend. O empréstimo é salvo com transação no banco.</div>
     <PrimaryButton type="submit">
  <CheckCircle2 size={16}/> Confirmar empréstimo
</PrimaryButton>    </form>
    <div className="panel return-panel"><div className="panel-heading"><div><h2><RotateCcw size={17}/> Registrar devolução</h2><p>Escolha um empréstimo que ainda esteja ativo.</p></div></div><div className="isbn-search"><select value={returnId} onChange={e=>setReturnId(e.target.value)}><option value="">Selecione empréstimo</option>{activeLoans.map(l=><option key={l.id} value={l.id}>#{l.id} · {l.bookTitle} · {l.studentName}</option>)}</select><PrimaryButton onClick={doReturn}>Confirmar devolução</PrimaryButton></div></div>
   </div>
   <aside className="panel notifications"><div className="panel-heading"><div><h2><AlertTriangle size={17}/> Empréstimos em acompanhamento</h2><p>Os dados vêm de GET /api/relatorios/emprestimos.</p></div></div>
    {activeLoans.map(loan=><div className="notification-card" key={loan.id}><div className="notification-mark"></div><div><strong>{loan.studentName} · {loan.className}</strong><p>{loan.bookTitle} ({loan.bookTag})</p><small>Devolução prevista: {new Date(loan.dueDate+"T12:00:00").toLocaleDateString("pt-BR")}</small><StatusPill status={loan.status}/></div></div>)}
    {activeLoans.length===0&&!isLoading&&<p className="empty">Nenhum empréstimo ativo.</p>}
    {error&&<p className="error-text">Não foi possível carregar os empréstimos.</p>}
    <div className="notice-inline">O backend enviado não possui endpoints de envio manual de e-mail ou WhatsApp. Esses botões foram removidos para evitar chamadas inexistentes.</div>
   </aside>
  </div>
  {message&&<div className="toast-message">{message}<button onClick={()=>setMessage("")}>×</button></div>}
  <div className="panel loans-list"><div className="panel-heading"><div><h2>Histórico de empréstimos</h2><p>Relatório retornado pelo backend.</p></div></div><div className="table-wrap"><table><thead><tr><th>ID</th><th>ALUNO</th><th>EXEMPLAR</th><th>RETIRADA</th><th>DEVOLUÇÃO PREVISTA</th><th>STATUS</th></tr></thead><tbody>{isLoading?<tr><td colSpan={6}>Carregando...</td></tr>:loans.map(l=><tr key={l.id}><td>#{l.id}</td><td><strong>{l.studentName}</strong><small className="sub-cell">{l.className}</small></td><td>{l.bookTag}<small className="sub-cell">{l.bookTitle}</small></td><td>{new Date(l.checkoutDate+"T12:00:00").toLocaleDateString("pt-BR")}</td><td>{new Date(l.dueDate+"T12:00:00").toLocaleDateString("pt-BR")}</td><td><StatusPill status={l.status}/></td></tr>)}</tbody></table></div></div>
 </section>;
}
