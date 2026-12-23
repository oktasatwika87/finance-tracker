import { TransisiTab } from '@/components/layout/NavDirection';

export default function AnggaranTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TransisiTab>{children}</TransisiTab>;
}
