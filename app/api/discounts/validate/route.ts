import { NextRequest, NextResponse } from 'next/server';
import { discountValidateSchema } from '@/lib/validation';
import { evaluateDiscountCode } from '@/lib/queries';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = discountValidateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ valid: false, reason: 'INVALID_INPUT' }, { status: 400 });
  }

  const result = evaluateDiscountCode(parsed.data.code, parsed.data.subtotalToman);
  if (!result.valid) {
    return NextResponse.json({ valid: false, reason: result.reason }, { status: 400 });
  }

  return NextResponse.json({
    valid: true,
    code: result.discount.code,
    type: result.discount.type,
    value: result.discount.value,
    discountAmountToman: result.discountAmountToman,
  });
}
