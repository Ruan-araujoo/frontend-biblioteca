
'use client';

import useSWR, { useSWRConfig } from "swr";

import {
  booksRepository,
  loansRepository,
  dashboardRepository
} from "@/infrastructure/container";

import { bibliotecaApi } from "@/infrastructure/repositories/api-repositories";

import type {
  CreateBookInput,
  CreateLoanInput,
  UpdateBookInput
} from "@/domain/types";

import {
  CreateBook,
  CreateLoan,
  ReturnLoan
} from "@/application/use-cases";


export function useBooks() {
  const swr = useSWR("books", () => booksRepository.list());
  const { mutate } = useSWRConfig();

  // Cadastrar obra
  const create = async (input: CreateBookInput) => {
    const item = await new CreateBook(booksRepository).execute(input);

    await swr.mutate(
      current => current ? [item, ...current] : [item],
      { revalidate: true }
    );

    await mutate("dashboard");

    return item;
  };
  // Atualizar obra e exemplar
  const update = async (
    bookId: number,
    exemplarId: string,
    input: UpdateBookInput
  ) => {
    await booksRepository.update(bookId, exemplarId, input);

    await swr.mutate();
    await mutate("dashboard");
  };

  // Excluir obra
  const remove = async (bookId: number) => {
    await booksRepository.delete(bookId);

    await swr.mutate();
    await mutate("dashboard");
  };

  return {
    ...swr,
    create,
    update,
    remove
  };
}


export function useLoans() {
  const swr = useSWR("loans", () => loansRepository.list(), {
    refreshInterval: 30000,
    revalidateOnFocus: true,
  });
  const { mutate } = useSWRConfig();

  const create = async (input: CreateLoanInput) => {
    const item = await new CreateLoan(loansRepository).execute(input);

    await swr.mutate();
    await mutate("books");
    await mutate("dashboard");

    return item;
  };

  const returnBook = async (id: string) => {
    await new ReturnLoan(loansRepository).execute(id);

    await swr.mutate();
    await mutate("books");
    await mutate("dashboard");
  };

  return { ...swr, create, returnBook };
}


export function useDashboard() {
  return useSWR("dashboard", () => dashboardRepository.getSummary());
}


export function useCategories() {
  return useSWR("categories", () => bibliotecaApi.listCategories());
}

export function useStudents() {
  return useSWR("students", () => bibliotecaApi.listStudents());
}
