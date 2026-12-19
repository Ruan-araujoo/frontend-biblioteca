import type { ReactNode } from "react";
export function PageHeader({title,subtitle,action}:{title:string;subtitle:string;action?:ReactNode}) {
 return <div className="page-header"><div><div className="breadcrumb">Casa São Domingos Sávio</div><h1>{title}</h1><p>{subtitle}</p></div>{action && <div className="header-actions">{action}</div>}</div>;
}
export function StatCard({label,value,detail,color,icon}:{label:string;value:string|number;detail:string;color:string;icon:ReactNode}) {
 return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${color}`}>{icon}</span></div><strong>{value}</strong><small>{detail}</small></div>;
}
export function StatusPill({status}:{status:string}) {
 const key=status === "ATIVO" ? "emprestado" : status.toLowerCase().replaceAll(" ","-");
 return <span className={`status-pill ${key}`}>{status === "ATIVO" ? "Emprestado" : status}</span>;
}
export function PrimaryButton({
    children,
    onClick,
    type = "button"
  }: {
    children: ReactNode;
    onClick?: () => void;
    type?: "button" | "submit";
  }) {
    return (
      <button
        className="btn btn-primary"
        type={type}
        onClick={onClick}
      >
        {children}
      </button>
    );
  }

