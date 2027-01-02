import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from ".";
import { categories, expenses } from "./schema";

export function listCategories() {
  return getDb()
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.id));
}

export function listExpenses() {
  return getDb()
    .select({
      id: expenses.id,
      amountCents: expenses.amountCents,
      description: expenses.description,
      categoryId: expenses.categoryId,
      category: categories.name,
      spentOn: expenses.spentOn,
    })
    .from(expenses)
    .innerJoin(categories, eq(expenses.categoryId, categories.id))
    .orderBy(desc(expenses.spentOn), desc(expenses.id));
}

export type Category = Awaited<ReturnType<typeof listCategories>>[number];
export type Expense = Awaited<ReturnType<typeof listExpenses>>[number];
