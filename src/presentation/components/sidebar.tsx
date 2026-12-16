'use client';
import { BookOpen, LayoutDashboard, Library, ArrowLeftRight, Settings, BarChart3, Users, HeartHandshake } from "lucide-react";

const items = [
  {label:"Visão Geral",icon:LayoutDashboard,id:"dashboard"},
  {label:"Acervo",icon:Library,id:"acervo"},
  {label:"Alunos",icon:Users,id:"alunos"},
  {label:"Empréstimos",icon:ArrowLeftRight,id:"emprestimos"},
  {label:"Chamados / alertas",icon:HeartHandshake,id:"alertas"},
  {label:"Relatórios",icon:BarChart3,id:"relatorios"},
  {label:"Configurações",icon:Settings,id:"configuracoes"},
];
export function Sidebar({active,onNavigate}:{active:string;onNavigate:(id:string)=>void}) {
  return <aside className="sidebar">
    <div className="brand"><span className="brand-mark"><BookOpen size={18}/></span><div><strong>Casa São Domingos</strong><small>Biblioteca Digital</small></div></div>
    <nav>{items.map(item=><button key={item.id} onClick={()=>onNavigate(item.id)} className={active===item.id?"nav-item active":"nav-item"}><item.icon size={16}/><span>{item.label}</span></button>)}</nav>
    <div className="sidebar-foot">SISTEMA DE GESTÃO<br/>BIBLIOTECA ESCOLAR</div>
  </aside>;
}
