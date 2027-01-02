"use server";

import { eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { getDb } from "@/db";
import { categories, expenses } from "@/db/schema";
import { isDay } from "@/lib/dates";
import { parseAmount } from "@/lib/money";

// Server actions can be called directly with any payload, so each one checks its own input.

export type NewExpense = { amount: string; description: string; categoryId: number; spentOn: string };

export async function addExpense(input: NewExpense): Promise<{ error?: string }> {
  const amountCents = parseAmount(String(input?.amount ?? ""));
  if (!amountCents) return { error: "Enter an amount, such as 12.50." };

  const spentOn = String(input.spentOn ?? "");
  if (!isDay(spentOn)) return { error: "Pick a date." };

  const db = getDb();
  const categoryId = Number(input.categoryId);
  const [category] = Number.isInteger(categoryId) && Math.abs(categoryId) < 2 ** 31
    ? await db.select({ id: categories.id }).from(categories).where(eq(categories.id, categoryId))
    : [];
  if (!category) return { error: "Pick a category." };

  const description = String(input.description ?? "").trim().slice(0, 200);
  await db.insert(expenses).values({ amountCents, description, categoryId, spentOn });
  refresh();
  return {};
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
