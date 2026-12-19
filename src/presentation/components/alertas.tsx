'use client';

import { useMemo } from "react";
import {
  Bell,
  AlertTriangle,
  Clock,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { useLoans } from "@/presentation/hooks/use-library";

export function AlertasPage() {
  const {
    data: loans = [],
    isLoading,
    error,
    mutate,
  } = useLoans();

  const alertas = useMemo(() => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    return loans
      .filter(
        (loan) =>
          loan.status === "ATIVO" ||
          loan.status === "ATRASADO"
      )
      .map((loan) => {
        const vencimento = new Date(`${loan.dueDate}T00:00:00`);

        const diasRestantes = Math.ceil(
          (vencimento.getTime() - hoje.getTime()) / 86400000
        );

        const atrasado =
          loan.status === "ATRASADO" || diasRestantes < 0;

        const proximo =
          !atrasado && diasRestantes >= 0 && diasRestantes <= 2;

        return {
          ...loan,
          diasRestantes,
          atrasado,
          proximo,
        };
      })
      .filter((loan) => loan.atrasado || loan.proximo)
      .sort((a, b) => a.diasRestantes - b.diasRestantes);
  }, [loans]);

  const atrasados = alertas.filter((item) => item.atrasado).length;
  const proximos = alertas.filter((item) => item.proximo).length;

  return (
    <section className="dashboard">
      <div className="page-header">
        <div>
          <h1>Chamados e alertas</h1>
          <p>
            Acompanhe empréstimos atrasados e devoluções próximas.
          </p>
          <small>Atualização automática a cada 30 segundos.</small>
        </div>

        <button className="btn" onClick={() => mutate()}>
          <RefreshCw size={16} />
          Atualizar
        </button>
      </div>

      {isLoading && <p>Carregando alertas...</p>}

      {error && (
        <div className="panel">
          Não foi possível consultar os empréstimos.
        </div>
      )}

      {!isLoading && !error && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <AlertTriangle size={20} />
              <span>Empréstimos atrasados</span>
              <strong>{atrasados}</strong>
            </div>

            <div className="stat-card">
              <Clock size={20} />
              <span>Próximos do vencimento</span>
              <strong>{proximos}</strong>
            </div>

            <div className="stat-card">
              <Bell size={20} />
              <span>Total de alertas</span>
              <strong>{alertas.length}</strong>
            </div>
          </div>

          <div className="panel">
            <div className="page-header">
              <div>
                <h2>Alertas de empréstimos</h2>
                <p>Empréstimos que precisam de atenção.</p>
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Aluno</th>
                    <th>Turma</th>
                    <th>Livro</th>
                    <th>Etiqueta</th>
                    <th>Devolução prevista</th>
                    <th>Situação</th>
                  </tr>
                </thead>

                <tbody>
                  {alertas.map((item) => (
                    <tr key={item.id}>
                      <td>{item.studentName}</td>
                      <td>{item.className}</td>
                      <td>{item.bookTitle}</td>
                      <td>{item.bookTag}</td>
                      <td>
                        {new Date(
                          `${item.dueDate}T00:00:00`
                        ).toLocaleDateString("pt-BR")}
                      </td>
                      <td>
                        <span className="status-badge">
                          {item.atrasado
                            ? `Atrasado há ${Math.max(
                                1,
                                Math.abs(item.diasRestantes)
                              )} dia(s)`
                            : `Vence em ${item.diasRestantes} dia(s)`}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {alertas.length === 0 && (
                    <tr>
                      <td colSpan={6}>
                        <CheckCircle size={18} />
                        Nenhum alerta no momento.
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
