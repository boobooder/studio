import { Wallet } from 'lucide-react';


export default function BudgetHeader() {

  return (
    <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6 z-50">
      <nav className="flex-1 flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
        <a
          href="/"
          className="flex items-center gap-2 text-lg font-semibold md:text-base text-primary"
        >
          <Wallet className="h-6 w-6" />
          <span className="font-headline">BudgetWise</span>
        </a>
      </nav>
    </header>
  );
}
