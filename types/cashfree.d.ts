declare module '@cashfreepayments/cashfree-js' {
  interface CashfreeInstance {
    checkout(options: {
      paymentSessionId: string;
      redirectTarget?: '_self' | '_blank' | '_top' | '_parent';
    }): Promise<void>;
  }

  export function load(options: { mode: 'sandbox' | 'production' }): Promise<CashfreeInstance>;
}
