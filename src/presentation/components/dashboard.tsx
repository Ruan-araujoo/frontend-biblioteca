
'use client';

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  BookOpen,
  BookCheck,
  Clock3,
  AlertCircle,
  Filter
} from "lucide-react";

import { useBooks, useDashboard } from "@/presentation/hooks/use-library";
import {
  PageHeader,
  StatCard,
  StatusPill,
  PrimaryButton
} from "./ui";

export function Dashboard({
  onNewBook,
  onNewLoan
}: {
  onNewBook: () => void;
  onNewLoan: () => void;
}) {
  const { data: summary, error: summaryError } = useDashboard();
  const { data: books = [], isLoading, error } = useBooks();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todos");

  const filtered = useMemo(
    () =>
      books.filter(
        (b) =>
          (`${b.title} ${b.author} ${b.tag} ${b.isbn ?? ""}`)
            .toLowerCase()
            .includes(query.toLowerCase()) &&
          (filter === "Todos" || b.status === filter)
      ),
    [books, query, filter]
  );

  return (
    <section>
      <PageHeader
        title="Biblioteca e Acervo Digital"
        subtitle="Gerencie as obras, exemplares e empréstimos da biblioteca."
        action={
          <>
            <button className="btn btn-outline" onClick={onNewLoan}>
              Registrar empréstimo
            </button>

            <PrimaryButton onClick={onNewBook}>
              <Plus size={16} /> Cadastrar obra
            </PrimaryButton>
          </>
        }
      />

      <div className="stats-grid">
        <StatCard
          label="Total de Exemplares"
          value={summary?.totalExemplares ?? "—"}
          detail="Exemplares cadastrados"
          color="green"
          icon={<BookOpen size={18} />}
        />

        <StatCard
          label="Livros Emprestados"
          value={summary?.livrosEmprestados ?? "—"}
          detail="Em posse dos alunos"
          color="blue"
          icon={<BookCheck size={18} />}
        />

        <StatCard
          label="Próximo do prazo"
          value={summary?.prazoExpirando ?? "—"}
          detail="Vencem nos próximos 3 dias"
          color="orange"
          icon={<Clock3 size={18} />}
        />

        <StatCard
          label="Em atraso"
          value={summary?.emAtraso ?? "—"}
          detail="Empréstimos ativos vencidos"
          color="red"
          icon={<AlertCircle size={18} />}
        />
      </div>

      {(error || summaryError) && (
        <p className="error-text">
          Não foi possível consultar a API. Confirme se o backend está ativo e se o endereço está correto.
        </p>
      )}

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>Acervo da biblioteca</h2>
            <p>Lista de exemplares retornados pelo banco de dados.</p>
          </div>

          <span className="result-count">
            {filtered.length} exemplares
          </span>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <Search size={17} />

            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por título, autor, ISBN ou etiqueta..."
            />
          </div>

          <div className="filter-wrap">
            <Filter size={15} />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>Todos</option>
              <option value="DISPONIVEL">Disponível</option>
              <option value="EMPRESTADO">Emprestado</option>
              <option value="ATRASADO">Atrasado</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ETIQUETA</th>
                <th>OBRA</th>
                <th>ISBN</th>
                <th>ANO</th>
                <th>STATUS</th>
                <th>CATEGORIA</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6}>Carregando acervo...</td>
                </tr>
              ) : (
                filtered.map((book) => (
                  <tr key={book.id}>
                    <td>
                      <span className="tag">{book.tag}</span>
                    </td>

                    <td>
                      <strong>{book.title}</strong>
                      <small className="sub-cell">{book.author}</small>
                    </td>

                    <td>{book.isbn || "—"}</td>
                    <td>{book.year || "—"}</td>

                    <td>
                      <StatusPill status={book.status} />
                    </td>

                    <td>{book.categoryName || "—"}</td>
                  </tr>
                ))
              )}

              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty">
                    Nenhum exemplar encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
