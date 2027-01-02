"use server";

import { eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { getDb } from "@/db";
import { categories, expenses } from "@/db/schema";
import { isDay } from "@/lib/dates";
import { parseAmount } from "@/lib/money";

// Server actions can be called directly with any payload, so each one checks its own input.

export type ExpenseInput = { amount: string; description: string; categoryId: number; spentOn: string };

const isId = (id: unknown): id is number =>
  typeof id === "number" && Number.isInteger(id) && Math.abs(id) < 2 ** 31;

/** Turns what was typed into a row to store, or says what is wrong with it. */
async function readExpense(input: ExpenseInput) {
  const amountCents = parseAmount(String(input?.amount ?? ""));
  if (!amountCents) return { error: "Enter an amount, such as 12.50." };

  const spentOn = String(input.spentOn ?? "");
  if (!isDay(spentOn)) return { error: "Pick a date." };

  const categoryId = input.categoryId;
  const [category] = isId(categoryId)
    ? await getDb().select({ id: categories.id }).from(categories).where(eq(categories.id, categoryId))
    : [];
  if (!category) return { error: "Pick a category." };

  const description = String(input.description ?? "").trim().slice(0, 200);
  return { values: { amountCents, description, categoryId, spentOn } };
}

export async function addExpense(input: ExpenseInput): Promise<{ error?: string }> {
  const { values, error } = await readExpense(input);
  if (!values) return { error };

  await getDb().insert(expenses).values(values);
  refresh();
  return {};
}

export async function updateExpense(id: number, input: ExpenseInput): Promise<{ error?: string }> {
  const { values, error } = await readExpense(input);
  if (!values) return { error };

  const updated = isId(id)
    ? await getDb().update(expenses).set(values).where(eq(expenses.id, id)).returning({ id: expenses.id })
    : [];
  if (updated.length === 0) return { error: "This expense no longer exists." };
  refresh();
  return {};
}

/** Deleting an expense that is already gone counts as done. */
export async function deleteExpense(id: number): Promise<void> {
  if (isId(id)) await getDb().delete(expenses).where(eq(expenses.id, id));
  refresh();
}

/** Adds a category, or finds the one that already has this name in any letter case. */
export async function addCategory(rawName: string): Promise<{ id: number } | { error: string }> {
  const name = String(rawName ?? "").trim().replace(/\s+/g, " ");
  if (!name) return { error: "Enter a category name." };
  if (name.length > 30) return { error: "Keep the category name to 30 characters." };

  const db = getDb();
  await db.insert(categories).values({ name }).onConflictDoNothing();
  const [category] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(sql`lower(${categories.name}) = lower(${name})`);
  refresh();
  return category;
}
