"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { addCategory, addExpense } from "@/app/actions";
import { Button } from "@/components/ui/button";
import type { Category, Expense } from "@/db/queries";
import { formatDay, toDay } from "@/lib/dates";
import { formatCents, parseAmount } from "@/lib/money";

const SAVE_FAILED = "That didn't save. Check your connection and try again.";

/** Today in the browser's time zone. Empty while rendering on the server, which can't know it. */
function useToday() {
  return useSyncExternalStore(
    () => () => {},
    () => toDay(new Date()),
    () => "",
  );
}

export function Tracker({ categories, expenses }: { categories: Category[]; expenses: Expense[] }) {
  const today = useToday();
  const total = expenses.reduce((sum, expense) => sum + expense.amountCents, 0);

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-[17px] font-medium text-muted-foreground">Spent so far</h1>
        <div
          aria-live="polite"
          className="text-[clamp(44px,13vw,104px)] leading-none font-semibold tracking-[-0.02em] wrap-anywhere tabular-nums"
        >
          {formatCents(total)}
        </div>
      </div>

      <ExpenseForm categories={categories} today={today} />

      <section aria-labelledby="expenses-heading">
        <h2 id="expenses-heading" className="mb-2 text-[17px] font-semibold">
          Expenses
        </h2>
        {expenses.length === 0 && (
          <p className="border-t border-border py-3 text-muted-foreground">No expenses yet.</p>
        )}
        <ul>
          {expenses.map((expense) => (
            <li
              key={expense.id}
              className="flex items-baseline justify-between gap-5 border-t border-border py-[13px]"
            >
              <div className="min-w-0 wrap-anywhere">
                <div className="font-medium">{expense.description || expense.category}</div>
                <div className="text-sm text-muted-foreground">
                  {expense.category}, {formatDay(expense.spentOn, today)}
                </div>
              </div>
              <div className="font-semibold whitespace-nowrap tabular-nums">
                {formatCents(expense.amountCents)}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ExpenseForm({ categories, today }: { categories: Category[]; today: string }) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const [pickedCategory, setPickedCategory] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();

  const spentOn = pickedDay ?? today;
  const categoryId = pickedCategory ?? categories[0]?.id;

  function save() {
    if (saving) return;
    if (!parseAmount(amount)) return setError("Enter an amount, such as 12.50.");
    if (!spentOn) return setError("Pick a date.");
    if (!categoryId) return setError("Add a category first.");
    setError("");

    startSaving(async () => {
      try {
        const result = await addExpense({ amount, description, categoryId, spentOn });
        if (result.error) return setError(result.error);
        setAmount("");
        setDescription("");
        setPickedDay(null);
      } catch {
        setError(SAVE_FAILED);
      }
    });
  }

  return (
    <form
      noValidate
      aria-label="Add an expense"
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <div className="flex flex-wrap gap-x-6 gap-y-5">
        <div className="flex min-w-0 flex-[1_1_130px] flex-col gap-1">
          <label htmlFor="amount" className="text-sm font-medium text-muted-foreground">
            Amount
          </label>
          <div className="flex items-center gap-1.5 border-b-2 border-foreground text-[22px] font-semibold">
            <span aria-hidden="true">$</span>
            <input
              id="amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              readOnly={saving}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="h-12 w-full min-w-0 placeholder:text-muted-foreground"
            />
          </div>
        </div>
        <div className="flex min-w-0 flex-[3_1_240px] flex-col gap-1">
          <label htmlFor="description" className="text-sm font-medium text-muted-foreground">
            What was it for?
          </label>
          <input
            id="description"
            autoComplete="off"
            maxLength={200}
            placeholder="Coffee with Sam"
            readOnly={saving}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="h-[50px] w-full border-b-2 border-foreground text-lg placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <CategoryPicker
        categories={categories}
        selected={categoryId}
        onSelect={(id) => {
          setPickedCategory(id);
          setError("");
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <input
          type="date"
          aria-label="Date"
          readOnly={saving}
          value={spentOn}
          onChange={(event) => setPickedDay(event.target.value)}
          className="h-12"
        />
        <Button type="submit" disabled={saving}>
          Add expense
        </Button>
      </div>

      {error && (
        <p role="alert" className="font-medium text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}

function CategoryPicker({
  categories,
  selected,
  onSelect,
}: {
  categories: Category[];
  selected: number | undefined;
  onSelect: (id: number) => void;
}) {
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();

  function close() {
    setNaming(false);
    setName("");
    setError("");
  }

  function save() {
    if (saving) return;
    startSaving(async () => {
      try {
        const result = await addCategory(name);
        if ("error" in result) return setError(result.error);
        onSelect(result.id);
        close();
      } catch {
        setError(SAVE_FAILED);
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant="outline"
            aria-pressed={category.id === selected}
            onClick={() => onSelect(category.id)}
          >
            {category.name}
          </Button>
        ))}
        {naming ? (
          <div className="flex max-w-full gap-2">
            <input
              autoFocus
              aria-label="New category name"
              autoComplete="off"
              maxLength={30}
              placeholder="Category name"
              readOnly={saving}
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  // Enter saves the category, not the expense form around it.
                  event.preventDefault();
                  save();
                }
                if (event.key === "Escape") close();
              }}
              className="h-11 w-40 min-w-0 rounded-full border border-primary px-4 placeholder:text-muted-foreground"
            />
            <Button variant="link" disabled={saving} onClick={save}>
              Save
            </Button>
            <Button variant="ghost" disabled={saving} onClick={close}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="dashed" onClick={() => setNaming(true)}>
            + New category
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
