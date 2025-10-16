import { Button } from '@/components/ui/Button';

export function Header() {
  return (
    <header className="bg-gray-800 text-white p-4 flex justify-between items-center shadow-md">
      <h1 className="text-2xl font-bold">DocuGenius</h1>
      <Button variant="secondary">Đăng nhập</Button>
    </header>
  );
}