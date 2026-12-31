// Request parameters for the Reports APIs. Dates are in YYYY-MM-DD format.

export type ReportCallback = (
  error: Error | string | null,
  result: any | null,
) => void;

export interface ReportUserParams {
  userId: string;
}

export interface ReportDateParams extends ReportUserParams {
  date: string;
}

export interface ReportPeriodParams extends ReportUserParams {
  fromDate: string;
  toDate: string;
}

export interface ReportFinYearParams extends ReportUserParams {
  finYearStart: string;
  finYearEnd: string;
}

export interface LedgerParams extends ReportPeriodParams {
  dateType?: "effective" | "voucher";
  includeMargin?: boolean;
  segment?: "ALL" | "CM" | "FO";
}

export interface ReportTradeBookParams extends ReportPeriodParams {
  segment?: "All" | "CM" | "FO";
}

export interface ProfitLossParams extends ReportPeriodParams {
  segment?: "CM" | "FO";
  type?: "absolute" | "indicative";
}

export interface TaxProfitLossParams extends ReportPeriodParams {
  segment?: "CM" | "FO";
}

export interface ContractNotesParams extends ReportPeriodParams {
  page?: number;
  limit?: number;
  sortBy?: "tradingDate";
  sortOrder?: "asc" | "desc";
}

export interface ContractNoteDownloadParams extends ReportUserParams {
  documentName: string;
}

export interface ExternalTradeParams extends ReportUserParams {
  isin: string;
  date: string;
  quantity: number | string;
  rate: number | string;
  tradeType: string;
  buySell: "B" | "S";
}
