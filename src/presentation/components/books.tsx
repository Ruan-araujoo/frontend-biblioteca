'use client';
import { useState } from "react";
import { ArrowLeft, Barcode, Search, Save, BookOpen } from "lucide-react";
import { useBooks, useCategories } from "@/presentation/hooks/use-library";
import { bibliotecaApi } from "@/infrastructure/repositories/api-repositories";
import { PageHeader, PrimaryButton } from "./ui";

export function BooksPage({onBack}:{onBack:()=>void}) {
 const {create}=useBooks(); const {data:categories=[],error:categoryError}=useCategories();
 const [query,setQuery]=useState(""); const [form,setForm]=useState({title:"",author:"",isbn:"",publisher:"",year:new Date().getFullYear(),synopsis:"",categoryId:"",shelf:"A1",shelfPosition:"1",coverUrl:""});
 const [message,setMessage]=useState(""); const [searching,setSearching]=useState(false); const [created,setCreated]=useState<{tag:string;title:string}|null>(null);
 const update=(key:keyof typeof form,value:string|number)=>setForm(old=>({...old,[key]:String(value)}));
 const search=async()=>{if(!query.trim())return;setSearching(true);setMessage("");try{const items=await bibliotecaApi.searchExternalBook(query.trim());if(!items.length){setMessage("Nenhuma obra encontrada. Você pode preencher os dados manualmente.");return;}const termo=query.trim();const normalizado=termo.replace(/[\s-]/g,"");const ehIsbn=/^\d{10}(\d{3})?$/.test(normalizado);const item=[...items].sort((a,b)=>{const pontos=(livro:typeof items[number])=>{let total=0;if(ehIsbn&&livro.isbn?.replace(/[\s-]/g,"")===normalizado)total+=100;if(!ehIsbn&&livro.titulo.trim().toLowerCase()===termo.toLowerCase())total+=100;if(livro.editora)total+=10;if(livro.isbn)total+=8;if(livro.capaUrl||livro.capa_url)total+=6;if(livro.ano)total+=2;return total;};return pontos(b)-pontos(a);})[0];setForm(old=>({...old,title:item.titulo||old.title,author:item.autor&&item.autor!=="Desconhecido"?item.autor:old.author,isbn:item.isbn||old.isbn,publisher:item.editora||old.publisher,year:item.ano||old.year,synopsis:item.descricao||old.synopsis,coverUrl:item.capaUrl||item.capa_url||old.coverUrl}));setMessage("Dados bibliográficos encontrados. Confira as informações antes de cadastrar.");}catch(err){setMessage(err instanceof Error?err.message:"Falha ao consultar Open Library.");}finally{setSearching(false);}};
 const submit=async(e:React.FormEvent)=>{e.preventDefault();setMessage("");try{const book=await create({title:form.title,author:form.author,isbn:form.isbn||undefined,publisher:form.publisher||undefined,year:Number(form.year)||undefined,synopsis:form.synopsis||undefined,coverUrl:form.coverUrl||undefined,categoryId:Number(form.categoryId),shelf:form.shelf,shelfPosition:Number(form.shelfPosition)});setCreated({tag:book.tag,title:book.title});setMessage(`Obra cadastrada. Exemplar gerado: ${book.tag}`);}catch(err){setMessage(err instanceof Error?err.message:"Erro ao cadastrar obra.");}};
 return <section>
  <PageHeader title="Cadastrar Nova Obra no Acervo" subtitle="Pesquise na Open Library e cadastre a obra com seu primeiro exemplar." action={<button className="btn btn-outline" onClick={onBack}><ArrowLeft size={15}/> Voltar ao acervo</button>}/>
  <div className="panel isbn-panel"><div className="panel-heading"><div><h2>Busca automática por ISBN ou título</h2><p>O backend consulta a Open Library para preencher os dados bibliográficos.</p></div></div><div className="isbn-search"><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();void search();}}} placeholder="Digite ISBN ou título da obra"/><button type="button" className="btn btn-primary" onClick={search} disabled={searching}><Search size={16}/> {searching?"Buscando...":"Buscar obra"}</button></div></div>
  <form className="book-layout" onSubmit={submit}>
   <div className="panel form-panel"><div className="panel-heading"><div><h2><BookOpen size={17}/> Dados bibliográficos</h2><p>Campos compatíveis com o schema Prisma do backend.</p></div></div>
    <div className="form-grid">
     <label className="full">Título<input required value={form.title} onChange={e=>update("title",e.target.value)} placeholder="Título da obra"/></label>
     <label>Autor<input required value={form.author} onChange={e=>update("author",e.target.value)} placeholder="Nome do autor"/></label>
     <label>ISBN<input value={form.isbn} onChange={e=>update("isbn",e.target.value)} placeholder="ISBN"/></label>
     <label>Editora<input value={form.publisher} onChange={e=>update("publisher",e.target.value)} placeholder="Editora"/></label>
     <label>Ano de publicação<input type="number" value={form.year} onChange={e=>update("year",e.target.value)}/></label>
     <label>Categoria<select required value={form.categoryId} onChange={e=>update("categoryId",e.target.value)}><option value="">Selecione uma categoria</option>{categories.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select>{categoryError&&<small className="error-text">Não foi possível carregar categorias. Verifique a API.</small>}</label>
     <label>Estante<input required value={form.shelf} onChange={e=>update("shelf",e.target.value)} placeholder="Ex.: A1"/></label>
     <label>Prateleira<input required type="number" min="1" value={form.shelfPosition} onChange={e=>update("shelfPosition",e.target.value)}/></label>
     <label className="full">Descrição<textarea rows={4} value={form.synopsis} onChange={e=>update("synopsis",e.target.value)} placeholder="Descrição da obra..."/></label>
    </div>
    {form.coverUrl&&<div className="full cover-preview"><p>Prévia da capa</p><img src={form.coverUrl} alt="Capa do livro" style={{maxWidth:"180px",maxHeight:"240px",objectFit:"contain"}}/></div>}
    {message&&<p className="success-message">{message}</p>}
    <div className="form-footer">
  <span>O backend gera automaticamente o código do exemplar.</span>
  <PrimaryButton type="submit">
    <Save size={16}/> Cadastrar obra e exemplar
  </PrimaryButton>
</div>
   </div>
   <aside className="panel label-panel"><h2>Etiqueta do exemplar</h2><p>Prévia para impressão após o cadastro.</p><div className="barcode-card"><small>CASA SÃO DOMINGOS SÁVIO</small><strong>{created?.tag??"EX-0000"}</strong><div className="barcode"></div><span>{created?.title ?? (form.title || "Título da obra")}</span></div><button type="button" className="btn btn-outline full-btn" onClick={()=>window.print()} disabled={!created}><Barcode size={16}/> Imprimir etiqueta</button></aside>
  </form>
 </section>;
}
