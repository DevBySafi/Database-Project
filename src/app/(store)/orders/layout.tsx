import { requireCustomerSession } from '@/lib/auth';

export const instant = false;

export default async function OrdersLayout({ children }: { children: React.ReactNode }) {
  await requireCustomerSession('/orders');
  return children;
}