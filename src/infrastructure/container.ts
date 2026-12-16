import type { BooksRepository, LoansRepository, DashboardRepository } from "@/domain/repositories";
import { ApiBooksRepository, ApiLoansRepository, ApiDashboardRepository } from "./repositories/api-repositories";
import { MockBooksRepository, MockLoansRepository, MockDashboardRepository } from "./repositories/mock-repositories";

const useMock = process.env.NEXT_PUBLIC_DATA_SOURCE === "mock";
export const booksRepository: BooksRepository = useMock ? new MockBooksRepository() : new ApiBooksRepository();
export const loansRepository: LoansRepository = useMock ? new MockLoansRepository() : new ApiLoansRepository();
export const dashboardRepository: DashboardRepository = useMock ? new MockDashboardRepository() : new ApiDashboardRepository();
