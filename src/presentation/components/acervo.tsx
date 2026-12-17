
'use client';

import { useMemo, useState } from "react";
import { Search, BookOpen, Plus, RefreshCw } from "lucide-react";
import { useBooks } from "@/presentation/hooks/use-library";

interface AcervoPageProps {
  onBack: () => void;
}

export function AcervoPage({ onBack }: AcervoPageProps) {
  const { data: books = [], isLoading, error, mutate } = useBooks();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("TODOS");

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesSearch = [
        book.title,
        book.author,
        book.tag,
        book.isbn ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        filter === "TODOS" || book.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [books, search, filter]);

  return (
    <section className="dashboard">
      <div className="page-header">
        <div>
          <h1>Acervo</h1>
          <p>Consulte os exemplares cadastrados na biblioteca.</p>
        </div>

        <button className="btn btn-primary" onClick={onBack}>
          <Plus size={16} />
          Cadastrar obra
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total de exemplares carregados</span>
          <strong>{books.length}</strong>
        </div>

        <div className="stat-card">
          <span>Disponíveis</span>
          <strong>
            {books.filter((book) => book.status === "DISPONIVEL").length}
          </strong>
        </div>
      </div>

      <div className="panel">
        <div className="page-header">
          <div>
            <h2>Livros disponíveis</h2>
            <p>Pesquise por título, autor, ISBN ou etiqueta.</p>
          </div>

          <button
            className="btn"
            onClick={() => mutate()}
            type="button"
          >
            <RefreshCw size={16} />
            Atualizar
          </button>
        </div>

        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por título, autor, ISBN ou etiqueta..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="filter-tabs">
          {["TODOS", "DISPONIVEL"].map((status) => (
            <button
              key={status}
              className={filter === status ? "filter-tab active" : "filter-tab"}
              onClick={() => setFilter(status)}
            >
              {status === "TODOS" ? "Todos" : "Disponíveis"}
            </button>
          ))}
        </div>

        {isLoading && <p>Carregando acervo...</p>}

        {error && (
          <p>
            Não foi possível carregar os livros. Verifique se o backend está ativo.
          </p>
        )}

        {!isLoading && !error && (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Etiqueta</th>
                  <th>Obra e autor</th>
                  <th>ISBN</th>
                  <th>Ano</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredBooks.map((book) => (
                  <tr key={book.id}>
                    <td>{book.tag}</td>
                    <td>
                      <strong>{book.title}</strong>
                      <br />
                      <small>{book.author}</small>
                    </td>
                    <td>{book.isbn || "Não informado"}</td>
                    <td>{book.year || "—"}</td>
                    <td>
                      <span className="status-badge">
                        {book.status === "DISPONIVEL"
                          ? "Disponível"
                          : book.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredBooks.length === 0 && (
                  <tr>
                    <td colSpan={5}>
                      Nenhum exemplar encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
