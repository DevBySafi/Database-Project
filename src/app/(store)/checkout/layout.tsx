import { requireCustomerSession } from '@/lib/auth';

export const instant = false;

export default async function CheckoutLayout({ children }: { children: React.ReactNode }) {
  await requireCustomerSession('/checkout');
  return children;
}