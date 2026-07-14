export interface Denominations {
  [denomination: string]: number;
}

export interface OpenSessionDto {
  terminalId: string;
  openingAmount: number;
  denominations: Denominations;
}

export interface CloseSessionDto {
  denominations: Denominations;
  notes?: string;
}

export interface CashSession {
  sessionId: string;
  terminalId: string;
  openedBy: string;
  openedAt: string;
  openingAmount: number;
  status: 'open' | 'closed';
}
