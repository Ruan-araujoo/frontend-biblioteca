
'use client';

import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  RefreshCw,
  Pencil,
  X,
  Save,
  BookOpen,
  Trash2,
} from "lucide-react";

import {
  useBooks,
  useCategories,
} from "@/presentation/hooks/use-library";

import type {
  Book,
  UpdateBookInput,
} from "@/domain/types";

interface AcervoPageProps {
  onBack: () => void;
}

const emptyForm: UpdateBookInput = {
  title: "",
  author: "",
  isbn: "",
  publisher: "",
  year: undefined,
  synopsis: "",
  coverUrl: "",
  categoryId: undefined,
  tag: "",
  barcode: "",
  status: "DISPONIVEL",
  observation: "",
  shelf: "",
  shelfPosition: undefined,
  labelFormat: "PDF_A6",
};

export function AcervoPage({ onBack }: AcervoPageProps) {
  const {
    data: books = [],
    isLoading,
    error,
    mutate,
    update,
    remove,
  } = useBooks();

  const { data: categories = [] } = useCategories();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("TODOS");

  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [form, setForm] = useState<UpdateBookInput>(emptyForm);

  const [saving, setSaving] = useState(false);
  const [deletingBookId, setDeletingBookId] = useState<number | null>(null);

  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  // Filtrar livros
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

  // Atualizar um campo do formulário
  const handleChange = (
    field: keyof UpdateBookInput,
    value: string | number | undefined
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  // Abrir formulário de edição
  const handleEdit = (book: Book) => {
    setEditingBook(book);

    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn ?? "",
      publisher: book.publisher ?? "",
      year: book.year ?? undefined,
      synopsis: book.synopsis ?? "",
      coverUrl: book.coverUrl ?? "",
      categoryId: book.categoryId || undefined,

      tag: book.tag,
      barcode: "",
      status: book.status,
      observation: "",

      shelf: "",
      shelfPosition: undefined,
      labelFormat: "PDF_A6",
    });

    setMessage("");
    setFormError("");
  };

  // Fechar formulário
  const handleClose = () => {
    setEditingBook(null);
    setForm(emptyForm);
    setFormError("");
  };

  // Salvar alterações
  const handleSave = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!editingBook) return;

    if (!form.title.trim() || !form.author.trim()) {
      setFormError("Preencha o título e o autor da obra.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");
      setMessage("");

      await update(
        editingBook.bookId,
        editingBook.id,
        form
      );

      await mutate();

      setMessage("Obra e exemplar atualizados com sucesso!");

      setEditingBook(null);
      setForm(emptyForm);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Não foi possível atualizar o registro."
      );
    } finally {
      setSaving(false);
    }
  };

  // Excluir obra
  const handleDelete = async (book: Book) => {
    const confirmed = window.confirm(
      `Tem certeza que deseja excluir a obra "${book.title}"?\n\nEssa operação será realizada no banco de dados.`
    );

    if (!confirmed) return;

    try {
      setDeletingBookId(book.bookId);
      setMessage("");
      setFormError("");

      await remove(book.bookId);

      // Fechar edição se a obra excluída estiver aberta
      if (editingBook?.bookId === book.bookId) {
        handleClose();
      }

      await mutate();

      setMessage(
        `A obra "${book.title}" foi excluída com sucesso!`
      );
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Não foi possível excluir a obra."
      );
    } finally {
      setDeletingBookId(null);
    }
  };

  return (
    <section className="dashboard">

      {/* Cabeçalho */}
      <div className="page-header">
        <div>
          <h1>Acervo</h1>
          <p>
            Consulte e gerencie os exemplares cadastrados na biblioteca.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={onBack}
          type="button"
        >
          <Plus size={16} />
          Cadastrar obra
        </button>
      </div>

      {/* Estatísticas */}
      <div className="stats-grid">
        <div className="stat-card">
          <span>Total de exemplares carregados</span>
          <strong>{books.length}</strong>
        </div>

        <div className="stat-card">
          <span>Disponíveis</span>
          <strong>
            {
              books.filter(
                (book) => book.status === "DISPONIVEL"
              ).length
            }
          </strong>
        </div>
      </div>

      {/* Mensagens */}
      {message && (
        <div className="stat-card">
          <p>{message}</p>
        </div>
      )}

      {formError && !editingBook && (
        <div className="stat-card">
          <p style={{ color: "#dc2626" }}>{formError}</p>
        </div>
      )}

      {/* Formulário de edição */}
      {editingBook && (
        <div className="panel">

          <div className="page-header">
            <div>
              <h2>
                <BookOpen size={20} />
                {" "}Editar obra e exemplar
              </h2>

              <p>
                Altere os dados do registro selecionado.
              </p>
            </div>

            <button
              type="button"
              className="btn"
              onClick={handleClose}
            >
              <X size={16} />
              Fechar
            </button>
          </div>

          <form onSubmit={handleSave}>

            <h3>Dados da obra</h3>

            <div className="form-grid">

              <label>
                Título *
                <input
                  value={form.title}
                  onChange={(e) =>
                    handleChange("title", e.target.value)
                  }
                  required
                />
              </label>

              <label>
                Autor *
                <input
                  value={form.author}
                  onChange={(e) =>
                    handleChange("author", e.target.value)
                  }
                  required
                />
              </label>

              <label>
                ISBN
                <input
                  value={form.isbn ?? ""}
                  onChange={(e) =>
                    handleChange("isbn", e.target.value)
                  }
                />
              </label>

              <label>
                Editora
                <input
                  value={form.publisher ?? ""}
                  onChange={(e) =>
                    handleChange("publisher", e.target.value)
                  }
                />
              </label>

              <label>
                Ano de publicação
                <input
                  type="number"
                  value={form.year ?? ""}
                  onChange={(e) =>
                    handleChange(
                      "year",
                      e.target.value
                        ? Number(e.target.value)
                        : undefined
                    )
                  }
                />
              </label>

              <label>
                Categoria
                <select
                  value={form.categoryId ?? ""}
                  onChange={(e) =>
                    handleChange(
                      "categoryId",
                      e.target.value
                        ? Number(e.target.value)
                        : undefined
                    )
                  }
                >
                  <option value="">
                    Selecione uma categoria
                  </option>

                  {categories.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.nome}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-full">
                URL da capa
                <input
                  value={form.coverUrl ?? ""}
                  onChange={(e) =>
                    handleChange("coverUrl", e.target.value)
                  }
                  placeholder="https://..."
                />
              </label>

              <label className="form-full">
                Descrição
                <textarea
                  value={form.synopsis ?? ""}
                  onChange={(e) =>
                    handleChange("synopsis", e.target.value)
                  }
                  rows={4}
                />
              </label>

            </div>

            <h3>Dados do exemplar</h3>

            <div className="form-grid">

              <label>
                Código da etiqueta
                <input
                  value={form.tag}
                  disabled
                  title="O backend atual não permite editar este código."
                />
              </label>

              <label>
                Código de barras
                <input
                  value={form.barcode ?? ""}
                  onChange={(e) =>
                    handleChange("barcode", e.target.value)
                  }
                />
              </label>

              <label>
                Status
                <select
                  value={form.status}
                  onChange={(e) =>
                    handleChange("status", e.target.value)
                  }
                >
                  <option value="DISPONIVEL">Disponível</option>
                  <option value="EMPRESTADO">Emprestado</option>
                  <option value="ATRASADO">Atrasado</option>
                  <option value="MANUTENCAO">Em manutenção</option>
                </select>
              </label>

              <label>
                Estante
                <input
                  value={form.shelf ?? ""}
                  onChange={(e) =>
                    handleChange("shelf", e.target.value)
                  }
                />
              </label>

              <label>
                Prateleira
                <input
                  type="number"
                  value={form.shelfPosition ?? ""}
                  onChange={(e) =>
                    handleChange(
                      "shelfPosition",
                      e.target.value
                        ? Number(e.target.value)
                        : undefined
                    )
                  }
                />
              </label>

              <label>
                Formato da etiqueta
                <select
                  value={form.labelFormat ?? "PDF_A6"}
                  onChange={(e) =>
                    handleChange("labelFormat", e.target.value)
                  }
                >
                  <option value="PDF_A6">PDF A6</option>
                  <option value="PDF_A4">PDF A4</option>
                </select>
              </label>

              <label className="form-full">
                Observação
                <textarea
                  value={form.observation ?? ""}
                  onChange={(e) =>
                    handleChange("observation", e.target.value)
                  }
                  rows={3}
                />
              </label>

            </div>

            {formError && (
              <p style={{ color: "#dc2626" }}>
                {formError}
              </p>
            )}

            <div className="page-header">

              <button
                type="button"
                className="btn"
                onClick={handleClose}
                disabled={saving}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                <Save size={16} />
                {saving
                  ? "Salvando..."
                  : "Salvar alterações"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* Listagem do acervo */}
      <div className="panel">

        <div className="page-header">
          <div>
            <h2>Livros disponíveis</h2>
            <p>
              Pesquise por título, autor, ISBN ou etiqueta.
            </p>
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

        {/* Pesquisa */}
        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Buscar por título, autor, ISBN ou etiqueta..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        {/* Filtros */}
        <div className="filter-tabs">
          {["TODOS", "DISPONIVEL"].map((status) => (
            <button
              key={status}
              className={
                filter === status
                  ? "filter-tab active"
                  : "filter-tab"
              }
              onClick={() => setFilter(status)}
              type="button"
            >
              {status === "TODOS"
                ? "Todos"
                : "Disponíveis"}
            </button>
          ))}
        </div>

        {isLoading && <p>Carregando acervo...</p>}

        {error && (
          <p>
            Não foi possível carregar os livros.
            Verifique se o backend está ativo.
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
                  <th>Ação</th>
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

                    <td>
                      {book.isbn || "Não informado"}
                    </td>

                    <td>{book.year || "—"}</td>

                    <td>
                      <span className="status-badge">
                        {book.status === "DISPONIVEL"
                          ? "Disponível"
                          : book.status}
                      </span>
                    </td>

                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          alignItems: "center",
                          flexWrap: "wrap",
                        }}
                      >

                        {/* Botão editar */}
                        <button
                          type="button"
                          className="btn"
                          onClick={() => handleEdit(book)}
                          disabled={deletingBookId !== null}
                        >
                          <Pencil size={15} />
                          Editar
                        </button>

                        {/* Botão excluir */}
                        <button
                          type="button"
                          className="btn"
                          onClick={() => handleDelete(book)}
                          disabled={deletingBookId !== null}
                          title="Excluir obra"
                          style={{
                            color: "#dc2626",
                            borderColor: "#dc2626",
                          }}
                        >
                          <Trash2 size={15} />

                          {deletingBookId === book.bookId
                            ? "Excluindo..."
                            : "Excluir"}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {filteredBooks.length === 0 && (
                  <tr>
                    <td colSpan={6}>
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
