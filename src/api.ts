import axios, { AxiosError } from "axios";
export const TOKEN_KEY = "nasms_token";
export const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080" });
const PUBLIC = ["/api/auth/login", "/api/auth/register", "/api/agrovets/apply"];
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem(TOKEN_KEY);
  if (t && !PUBLIC.some((p) => cfg.url?.startsWith(p))) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
api.interceptors.response.use((r) => r, (err: AxiosError) => {
  const isLogin = err.config?.url?.startsWith("/api/auth/login");
  if (err.response?.status === 401 && !isLogin) {
    localStorage.removeItem(TOKEN_KEY);
    window.location.assign("/login");
  }
  return Promise.reject(err);
});
// Backend error envelope: { success, message, data: { field: msg } | null, timeStamp }
export type ApiError = { message: string; fields: Record<string, string> };
export function parseError(e: unknown): ApiError {
  const d = (e as AxiosError<{ message?: string; data?: Record<string, string> | null }>).response?.data;
  return { message: d?.message ?? "Something went wrong. Please try again.", fields: d?.data && typeof d.data === "object" ? d.data : {} };
}
export type Role = "ADMIN" | "FARMER" | "AGROVET";
export type User = { id: number; nationalId?: number; userName: string; emailAddress: string; role: Role };
export type LoanStatus = "APPROVED" | "COMPLETED" | "OVERDUE" | "ACTIVE" | "CANCELED";
export type Loan = { remainingBalance?: number; loanId: number; farmerName: string; nationalId: number; seasonName: string; amount: number; interestRate: number; totalPayment: number; status: LoanStatus; dueDate: string };
export type AgrovetStatus = "PENDING_APPROVAL" | "APPROVED" | "REJECTED";
export type Agrovet = { id: number; userName: string; emailAddress: string; businessName: string; location: string; accountNumber: string; productsOffered: string[]; status: AgrovetStatus; operationalStatus?: string; createdAt: string };
export const HOME: Record<Role, string> = { ADMIN: "/admin/approvals", FARMER: "/farmer/dashboard", AGROVET: "/agrovet/dashboard" };
export type Product = { id: number; agrovetId: number; agrovetName: string; productName: string; category: string; brand: string; price: number; unit: string; quantityAvailable: number; stockStatus: string };
export type RequestItem = { productId: number; productName: string; category: string; quantity: number; unit: string; agrovetName: string };
export type InputRequest = { requestId: number; farmerName: string; farmerEmail: string; status: string; createdAt: string; items: RequestItem[] };
// NOTE: no `budget` on purpose. Season budgets are admin-only (see Season below).
export type LoanPackage = { id: number; amount: number; interestRate: number; durationMonths: number; monthlyPenalty: number; minimumFarmSize: number; maximumFarmSize: number; description: string; farmingSeason?: { id: number; seasonName: string } };
export type Season = { id: number; seasonName: string; budget: number; startDate: string; endDate: string; closed: boolean; active: boolean };
export type MarketProduct = { id: number; productName: string; description: string; price: number; quantityAvailable: number; status: string; createdAt: string };
export type MpesaStk = { checkoutRequestId: string; responseCode: string; responseDescription: string; customerMessage: string };
export type ProduceOrder = { id: number; orderCode: string; productName: string; quantityKg: number; orderDate: string; scheduledDate?: string; status: string };
export type AgrovetProduct = { id: number; productName: string; category: string; brand?: string; description?: string; quantityAvailable: number; price: number; unit: string; stockStatus: string; active: boolean };
export type AgrovetOrderItem = { id: number; productName: string; quantity: number; unit: string; unitPrice: number; subtotal: number };
export type AgrovetOrder = { id: number; farmerInputRequestId: number; status: string; totalAmount: number; forwardedAt: string; items: AgrovetOrderItem[] };
export type SeasonStats = { seasonName: string; totalFarmers: number; totalLoans: number; approvedLoans: number; rejectedLoans: number; totalSupportFunds: number; totalSales: number; totalLoanAmount: number; remainingBudget: number; loanUtilizationRate: number };
export type SeasonCompare = { season1: string; season2: string; season1Sales: number; season2Sales: number; season1Farmers: number; season2Farmers: number; season1Loans: number; season2Loans: number; salesGrowthPercentage: number; farmersGrowthPercentage: number; loansGrowthPercentage: number };
export type GraphPoint = { seasonName: string; metricType: string; value: number };
export type Farmer = { id: number; name: string; nationalId: number; phoneNumber: string; email: string; county: string; farmSize: number; titleNumber?: string; userName: string };
