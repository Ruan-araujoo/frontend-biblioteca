
'use client';

import { useState } from "react";
import { CheckCircle2, Plus, RotateCcw, AlertTriangle } from "lucide-react";
import {
  useBooks,
  useLoans,
  useStudents,
} from "@/presentation/hooks/use-library";
import { PageHeader, StatusPill, PrimaryButton } from "./ui";

export function LoansPage() {
  const {
    data: loans = [],
    create,
    returnBook,
    isLoading,
    error,
  } = useLoans();

  const { data: books = [] } = useBooks();

  const {
    data: students = [],
    isLoading: studentsLoading,
    error: studentsError,
  } = useStudents();

  const available = books.filter(
    book => book.status === "DISPONIVEL"
  );

  const [form, setForm] = useState({
    studentId: "",
    exemplarId: "",
    dueDate: "",
  });

  const [returnId, setReturnId] = useState("");
  const [message, setMessage] = useState("");

  const selectedStudent = students.find(
    student => student.id === Number(form.studentId)
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    if (!selectedStudent) {
      setMessage("Selecione um aluno cadastrado.");
      return;
    }

    try {
      await create({
        studentId: selectedStudent.id,
        studentName: selectedStudent.nome,
        className: selectedStudent.turma,
        exemplarId: Number(form.exemplarId),
        dueDate: form.dueDate,
      });

      setMessage("Empréstimo registrado com sucesso!");

      setForm({
        studentId: "",
        exemplarId: "",
        dueDate: "",
      });
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Não foi possível registrar."
      );
    }
  };

  const doReturn = async () => {
    if (!returnId) {
      setMessage("Selecione um empréstimo ativo.");
      return;
    }

    try {
      await returnBook(returnId);
      setMessage("Devolução registrada com sucesso!");
      setReturnId("");
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Erro ao registrar devolução."
      );
    }
  };

  const activeLoans = loans.filter(
    loan => loan.status !== "DEVOLVIDO"
  );

  return (
    <section>
      <PageHeader
        title="Empréstimos e Devoluções"
        subtitle="Selecione o aluno cadastrado e registre o empréstimo."
      />

      <div className="loans-grid">
        <div className="stack">
          <form className="panel loan-form" onSubmit={submit}>
            <div className="panel-heading">
              <div>
                <h2><Plus size={17} /> Novo empréstimo</h2>
                <p>
                  Os dados da turma e do turno serão preenchidos automaticamente.
                </p>
              </div>
            </div>

            <div className="form-grid">
              <label className="full">
                Nome do aluno
                <select
                  required
                  value={form.studentId}
                  onChange={e =>
                    setForm({
                      ...form,
                      studentId: e.target.value,
                    })
                  }
                  disabled={studentsLoading || !!studentsError}
                >
                  <option value="">
                    {studentsLoading
                      ? "Carregando alunos..."
                      : "Selecione o aluno"}
                  </option>

                  {students.map(student => (
                    <option
                      key={student.id}
                      value={student.id}
                    >
                      {student.nome}
                    </option>
                  ))}
                </select>

                {studentsError && (
                  <small className="error-text">
                    Não foi possível carregar os alunos. Verifique a API.
                  </small>
                )}

                {!studentsLoading &&
                  !studentsError &&
                  students.length === 0 && (
                    <small className="error-text">
                      Nenhum aluno cadastrado.
                    </small>
                  )}
              </label>

              <label>
                Turma
                <input
                  value={selectedStudent?.turma ?? ""}
                  readOnly
                  placeholder="Preenchida automaticamente"
                />
              </label>

              <label>
                Turno
                <input
                  value={selectedStudent?.turno ?? ""}
                  readOnly
                  placeholder="Preenchido automaticamente"
                />
              </label>

              <label className="full">
                Exemplar disponível
                <select
                  required
                  value={form.exemplarId}
                  onChange={e =>
                    setForm({
                      ...form,
                      exemplarId: e.target.value,
                    })
                  }
                >
                  <option value="">Selecione o exemplar</option>

                  {available.map(book => (
                    <option key={book.id} value={book.id}>
                      {book.tag} — {book.title}
                    </option>
                  ))}
                </select>

                {available.length === 0 && (
                  <small className="error-text">
                    Nenhum exemplar disponível ou acervo ainda não carregado.
                  </small>
                )}
              </label>

              <label className="full">
                Data prevista para devolução
                <input
                  type="date"
                  required
                  value={form.dueDate}
                  onChange={e =>
                    setForm({
                      ...form,
                      dueDate: e.target.value,
                    })
                  }
                />
              </label>
            </div>

            <div className="notice-inline">
              <CheckCircle2 size={16} />
              A data de retirada é preenchida automaticamente pelo backend.
            </div>

            <PrimaryButton type="submit">
              <CheckCircle2 size={16} /> Confirmar empréstimo
            </PrimaryButton>
          </form>

          <div className="panel return-panel">
            <div className="panel-heading">
              <div>
                <h2><RotateCcw size={17} /> Registrar devolução</h2>
                <p>Escolha um empréstimo que ainda esteja emprestado.</p>
              </div>
            </div>

            <div className="isbn-search">
              <select
                value={returnId}
                onChange={e => setReturnId(e.target.value)}
              >
                <option value="">Selecione empréstimo</option>

                {activeLoans.map(loan => (
                  <option key={loan.id} value={loan.id}>
                    #{loan.id} · {loan.bookTitle} · {loan.studentName}
                  </option>
                ))}
              </select>

              <PrimaryButton onClick={doReturn}>
                Confirmar devolução
              </PrimaryButton>
            </div>
          </div>
        </div>

        <aside className="panel notifications">
          <div className="panel-heading">
            <div>
              <h2>
                <AlertTriangle size={17} /> Empréstimos em acompanhamento
              </h2>
              <p>Dados carregados pela API.</p>
            </div>
          </div>

          {activeLoans.map(loan => (
            <div className="notification-card" key={loan.id}>
              <div className="notification-mark"></div>

              <div>
                <strong>
                  {loan.studentName} · {loan.className}
                </strong>

                <p>
                  {loan.bookTitle} ({loan.bookTag})
                </p>

                <small>
                  Devolução prevista:{" "}
                  {new Date(
                    loan.dueDate + "T12:00:00"
                  ).toLocaleDateString("pt-BR")}
                </small>

                <StatusPill status={loan.status} />
              </div>
            </div>
          ))}

          {activeLoans.length === 0 && !isLoading && (
            <p className="empty">Nenhum empréstimo emprestado.</p>
          )}

          {error && (
            <p className="error-text">
              Não foi possível carregar os empréstimos.
            </p>
          )}
        </aside>
      </div>

      {message && (
        <div className="toast-message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <div className="panel loans-list">
        <div className="panel-heading">
          <div>
            <h2>Histórico de empréstimos</h2>
            <p>Relatório retornado pelo backend.</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>ALUNO</th>
                <th>EXEMPLAR</th>
                <th>RETIRADA</th>
                <th>DEVOLUÇÃO PREVISTA</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6}>Carregando...</td>
                </tr>
              ) : (
                loans.map(loan => (
                  <tr key={loan.id}>
                    <td>#{loan.id}</td>

                    <td>
                      <strong>{loan.studentName}</strong>
                      <small className="sub-cell">
                        {loan.className}
                      </small>
                    </td>

                    <td>
                      {loan.bookTag}
                      <small className="sub-cell">
                        {loan.bookTitle}
                      </small>
                    </td>

                    <td>
                      {new Date(
                        loan.checkoutDate + "T12:00:00"
                      ).toLocaleDateString("pt-BR")}
                    </td>

                    <td>
                      {new Date(
                        loan.dueDate + "T12:00:00"
                      ).toLocaleDateString("pt-BR")}
                    </td>

                    <td>
                      <StatusPill status={loan.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
