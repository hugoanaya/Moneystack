import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const categories = pgTable(
  "categories",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: text().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("categories_name_unique").on(sql`lower(${t.name})`)],
);

export const expenses = pgTable(
  "expenses",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    // Whole cents, so totals never pick up rounding errors.
    amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
    description: text().notNull().default(""),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id),
    spentOn: date("spent_on").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("expenses_amount_positive", sql`${t.amountCents} > 0`),
    index("expenses_spent_on_index").on(t.spentOn),
  ],
);
