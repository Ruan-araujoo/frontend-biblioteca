
'use client';

import { useState } from "react";
import { Sidebar } from "@/presentation/components/sidebar";
import { Dashboard } from "@/presentation/components/dashboard";
import { BooksPage } from "@/presentation/components/books";
import { LoansPage } from "@/presentation/components/loans";
import { BookOpen, Bell, ChevronDown } from "lucide-react";
import { AcervoPage } from "@/presentation/components/acervo";
import { RelatoriosPage } from "@/presentation/components/relatorios";
import { AlertasPage } from "@/presentation/components/alertas";

export default function HomePage() {
  const [active, setActive] = useState("dashboard");
  const [section, setSection] = useState("dashboard");

  const navigate = (id: string) => {
    setActive(id);
    setSection(id);
  };

  return (
    <div className="app-shell">
      <Sidebar active={active} onNavigate={navigate} />

      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand">
            <BookOpen size={18} /> Biblioteca CSDS
          </div>

          <div className="topbar-right">
            <span className="admin-label">Administrador</span>
            <button className="avatar">A</button>
            <ChevronDown size={14} />
          </div>
        </header>

        <div className="content-area">
          {section === "dashboard" && (
            <Dashboard
              onNewBook={() => navigate("cadastro")}
              onNewLoan={() => navigate("emprestimos")}
            />
          )}

{section === "acervo" && (
  <AcervoPage onBack={() => navigate("dashboard")} />
)}

          {section === "cadastro" && (
            <BooksPage onBack={() => navigate("acervo")} />
          )}

          {section === "emprestimos" && <LoansPage />}
          {section === "relatorios" && <RelatoriosPage />}
          {section === "alertas" && <AlertasPage />}

          {["alunos", "configuracoes"].includes(section) && (          <div className="panel placeholder">
              <Bell size={24} />
              <h2>Área em preparação</h2>
              <p>Esta seção poderá ser conectada aos módulos correspondentes do backend.</p>
              <button
                className="btn btn-primary"
                onClick={() => navigate("dashboard")}
              >
                Voltar ao painel
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
