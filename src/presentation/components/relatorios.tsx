
'use client';

import { useMemo } from "react";
import { FileText, RefreshCw, TrendingUp, BookOpen, Clock, CheckCircle } from "lucide-react";
import { useLoans } from "@/presentation/hooks/use-library";

export function RelatoriosPage() {
  const { data: loans = [], isLoading, error, mutate } = useLoans();

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const relatorio = useMemo(() => {
    const ativos = loans.filter(
      (loan) => loan.status === "ATIVO"
    );

    const devolvidos = loans.filter(
      (loan) => loan.status === "DEVOLVIDO"
    );

    const atrasados = loans.filter((loan) => {
      if (loan.status !== "ATIVO") return false;

      const vencimento = new Date(`${loan.dueDate}T00:00:00`);
      return vencimento < hoje;
    });

    return {
      total: loans.length,
      ativos: ativos.length,
      devolvidos: devolvidos.length,
      atrasados: atrasados.length,
    };
  }, [loans]);

  return (
    <section className="dashboard">
      <div className="page-header">
        <div>
          <h1>Relatórios</h1>
          <p>Acompanhe os empréstimos e a movimentação da biblioteca.</p>
        </div>

        <button className="btn" onClick={() => mutate()}>
          <RefreshCw size={16} />
          Atualizar
        </button>
      </div>

      {isLoading && <p>Carregando relatórios...</p>}

      {error && (
        <div className="panel">
          <p>Não foi possível carregar os relatórios. Verifique o backend.</p>
        </div>
      )}

      {!isLoading && !error && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <FileText size={20} />
              <span>Total de empréstimos</span>
              <strong>{relatorio.total}</strong>
            </div>

            <div className="stat-card">
              <BookOpen size={20} />
              <span>Empréstimos emprestados</span>
              <strong>{relatorio.ativos}</strong>
            </div>

            <div className="stat-card">
              <CheckCircle size={20} />
              <span>Devolvidos</span>
              <strong>{relatorio.devolvidos}</strong>
            </div>

            <div className="stat-card">
              <Clock size={20} />
              <span>Em atraso</span>
              <strong>{relatorio.atrasados}</strong>
            </div>
          </div>

          <div className="panel">
            <div className="page-header">
              <div>
                <h2>Histórico de empréstimos</h2>
                <p>Registros de empréstimos e devoluções.</p>
              </div>
              <TrendingUp size={22} />
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Aluno</th>
                    <th>Turma</th>
                    <th>Livro</th>
                    <th>Retirada</th>
                    <th>Devolução prevista</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loans.map((loan) => {
                    const vencimento = new Date(`${loan.dueDate}T00:00:00`);
                    const atrasado =
                      loan.status === "ATIVO" && vencimento < hoje;

                    return (
                      <tr key={loan.id}>
                        <td>#{loan.id}</td>
                        <td>{loan.studentName}</td>
                        <td>{loan.className}</td>
                        <td>
                          <strong>{loan.bookTitle}</strong>
                          <br />
                          <small>{loan.bookTag}</small>
                        </td>
                        <td>
                          {new Date(`${loan.checkoutDate}T00:00:00`).toLocaleDateString("pt-BR")}
                        </td>
                        <td>
                          {new Date(`${loan.dueDate}T00:00:00`).toLocaleDateString("pt-BR")}
                        </td>
                        <td>
                          <span className="status-badge">
                            {atrasado
                              ? "Em atraso"
                              : loan.status === "ATIVO"
                                ? "Emprestado"
                                : loan.status === "DEVOLVIDO"
                                  ? "Devolvido"
                                  : loan.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}

                  {loans.length === 0 && (
                    <tr>
                      <td colSpan={7}>
                        Nenhum empréstimo registrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
