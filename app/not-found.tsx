import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <div className="relative z-[1] flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <Logo size={26} />
      <h1 className="mt-8 text-[28px] font-semibold tracking-[-0.025em]">
        Bu sahifa topilmadi
      </h1>
      <p className="mt-2 max-w-sm text-[13.5px] text-muted-foreground">
        Manzil noto'g'ri bo'lishi yoki dars hali qo'shilmagan bo'lishi mumkin.
      </p>
      <Button variant="primary" className="mt-6" asChild>
        <Link href="/overview">Bosh sahifaga qaytish</Link>
      </Button>
    </div>
  );
}
