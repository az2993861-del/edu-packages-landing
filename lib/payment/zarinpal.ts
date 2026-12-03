export interface PaymentInitiateInput {
  orderId: string;
  orderNumber: string;
  amountToman: number;
  description: string;
  callbackUrl: string;
  email?: string;
  mobile?: string;
}

export interface PaymentInitiateResult {
  configured: boolean;
  mode: 'production' | 'sandbox' | 'unconfigured';
  authority?: string;
  redirectUrl?: string;
  gatewayCode?: number;
  message: string;
}

export interface PaymentVerifyInput {
  authority: string;
  expectedAmountToman: number;
}

export interface PaymentVerifyResult {
  verified: boolean;
  alreadyVerified?: boolean;
  mode: 'production' | 'sandbox' | 'unconfigured';
  refId?: string;
  cardPan?: string;
  gatewayCode?: number;
  message: string;
}

export interface PaymentGatewayAdapter {
  readonly providerName: string;
  getStatus(): {
    provider: string;
    configured: boolean;
    mode: 'production' | 'sandbox' | 'unconfigured';
  };
  initiate(input: PaymentInitiateInput): Promise<PaymentInitiateResult>;
  verify(input: PaymentVerifyInput): Promise<PaymentVerifyResult>;
}

export class ZarinpalAdapter implements PaymentGatewayAdapter {
  readonly providerName = 'zarinpal';

  private getConfig(): {
    merchantId: string;
    sandbox: boolean;
    configured: boolean;
    mode: 'production' | 'sandbox' | 'unconfigured';
  } {
    const merchantId = process.env.ZARINPAL_MERCHANT_ID?.trim() || '';
    const sandbox = process.env.ZARINPAL_SANDBOX?.toLowerCase() !== 'false';
    const isUuidFormat = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      merchantId
    );
    if (!merchantId || !isUuidFormat) {
      return {
        merchantId: '',
        sandbox,
        configured: false,
        mode: 'unconfigured',
      };
    }
    return {
      merchantId,
      sandbox,
      configured: true,
      mode: sandbox ? 'sandbox' : 'production',
    };
  }

  getStatus() {
    const cfg = this.getConfig();
    return {
      provider: this.providerName,
      configured: cfg.configured,
      mode: cfg.mode,
    };
  }

  async initiate(input: PaymentInitiateInput): Promise<PaymentInitiateResult> {
    const cfg = this.getConfig();
    if (!cfg.configured) {
      return {
        configured: false,
        mode: 'unconfigured',
        message: 'ZARINPAL_MERCHANT_ID_NOT_CONFIGURED',
      };
    }

    const host = cfg.sandbox ? 'https://sandbox.zarinpal.com' : 'https://payment.zarinpal.com';
    const endpoint = `${host}/pg/v4/payment/request.json`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        merchant_id: cfg.merchantId,
        amount: input.amountToman,
        currency: 'IRT',
        callback_url: input.callbackUrl,
        description: input.description,
        metadata: {
          order_id: input.orderNumber,
          email: input.email || undefined,
          mobile: input.mobile || undefined,
        },
      }),
    });

    const json = (await res.json().catch(() => null)) as {
      data?: { code?: number; authority?: string; message?: string };
      errors?: { code?: number; message?: string } | unknown[];
    } | null;

    if (!res.ok || !json?.data || json.data.code !== 100 || !json.data.authority) {
      const errCode =
        json?.data?.code ??
        (!Array.isArray(json?.errors) ? json?.errors?.code : undefined) ??
        res.status;
      return {
        configured: true,
        mode: cfg.mode,
        gatewayCode: typeof errCode === 'number' ? errCode : -1,
        message: json?.data?.message || 'ZARINPAL_INITIATE_FAILED',
      };
    }

    const authority = json.data.authority;
    return {
      configured: true,
      mode: cfg.mode,
      authority,
      redirectUrl: `${host}/pg/StartPay/${encodeURIComponent(authority)}`,
      gatewayCode: 100,
      message: 'OK',
    };
  }

  async verify(input: PaymentVerifyInput): Promise<PaymentVerifyResult> {
    const cfg = this.getConfig();
    if (!cfg.configured) {
      return {
        verified: false,
        mode: 'unconfigured',
        message: 'ZARINPAL_MERCHANT_ID_NOT_CONFIGURED',
      };
    }

    const host = cfg.sandbox ? 'https://sandbox.zarinpal.com' : 'https://payment.zarinpal.com';
    const endpoint = `${host}/pg/v4/payment/verify.json`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        merchant_id: cfg.merchantId,
        amount: input.expectedAmountToman,
        authority: input.authority,
      }),
    });

    const json = (await res.json().catch(() => null)) as {
      data?: {
        code?: number;
        ref_id?: number | string;
        card_pan?: string;
        message?: string;
      };
      errors?: { code?: number; message?: string } | unknown[];
    } | null;

    const code = json?.data?.code;
    if (res.ok && (code === 100 || code === 101)) {
      return {
        verified: true,
        alreadyVerified: code === 101,
        mode: cfg.mode,
        refId: json?.data?.ref_id ? String(json.data.ref_id) : undefined,
        cardPan: json?.data?.card_pan || undefined,
        gatewayCode: code,
        message: code === 101 ? 'ALREADY_VERIFIED' : 'VERIFIED',
      };
    }

    return {
      verified: false,
      mode: cfg.mode,
      gatewayCode: typeof code === 'number' ? code : -1,
      message: json?.data?.message || 'ZARINPAL_VERIFY_FAILED',
    };
  }
}

export function getPaymentGateway(provider = 'zarinpal'): PaymentGatewayAdapter {
  switch (provider) {
    case 'zarinpal':
    default:
      return new ZarinpalAdapter();
  }
}
