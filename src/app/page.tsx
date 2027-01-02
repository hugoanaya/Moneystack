import { connection } from "next/server";
import { Suspense } from "react";
import { Tracker } from "@/components/tracker";
import { listCategories, listExpenses } from "@/db/queries";

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-14 px-5 pt-7 pb-16">
      <div className="text-[17px] font-bold">Moneystack</div>
      <Suspense>
        <LoadedTracker />
      </Suspense>
    </main>
  );
}

async function LoadedTracker() {
  // Keeps the build from querying the database: expenses are always read fresh.
  await connection();
  const [categories, expenses] = await Promise.all([listCategories(), listExpenses()]);
  return <Tracker categories={categories} expenses={expenses} />;
}
