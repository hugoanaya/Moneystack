"use client";

import { useId, useState, useSyncExternalStore, useTransition } from "react";
import { addCategory, addExpense, deleteExpense, updateExpense } from "@/app/actions";
import { Button } from "@/components/ui/button";
import type { Category, Expense } from "@/db/queries";
import { formatDay, toDay } from "@/lib/dates";
import { formatCents, parseAmount, toAmount } from "@/lib/money";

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
        <h2 id="expenses-heading" tabIndex={-1} className="mb-2 text-[17px] font-semibold">
          Expenses
        </h2>
        {expenses.length === 0 && (
          <p className="border-t border-border py-3 text-muted-foreground">No expenses yet.</p>
        )}
        <ul>
          {expenses.map((expense) => (
            <ExpenseRow key={expense.id} expense={expense} categories={categories} today={today} />
          ))}
        </ul>
      </section>
    </div>
  );
}

function ExpenseRow({
  expense,
  categories,
  today,
}: {
  expense: Expense;
  categories: Category[];
  today: string;
}) {
  const [state, setState] = useState<"untouched" | "editing" | "closed">("untouched");
  const name = expense.description || expense.category;

  if (state === "editing") {
    return (
      <li className="border-t border-border py-6">
        <ExpenseForm
          expense={expense}
          categories={categories}
          today={today}
          onClose={() => setState("closed")}
        />
      </li>
    );
  }

  return (
    <li className="flex items-center justify-between gap-5 border-t border-border py-[13px]">
      <div className="min-w-0 wrap-anywhere">
        <div className="font-medium">{name}</div>
        <div className="text-sm text-muted-foreground">
          {expense.category}, {formatDay(expense.spentOn, today)}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="font-semibold whitespace-nowrap tabular-nums">
          {formatCents(expense.amountCents)}
        </div>
        <Button
          variant="ghost"
          className="-mr-1"
          // Keyboard focus comes back here once the form closes.
          autoFocus={state === "closed"}
          aria-label={`Edit ${name}, ${formatCents(expense.amountCents)}`}
          onClick={() => setState("editing")}
        >
          Edit
        </Button>
      </div>
    </li>
  );
}

/** Adds an expense or, when given one, edits or deletes it. */
function ExpenseForm({
  expense,
  categories,
  today,
  onClose,
}: {
  expense?: Expense;
  categories: Category[];
  today: string;
  onClose?: () => void;
}) {
  const id = useId();
  const [amount, setAmount] = useState(expense ? toAmount(expense.amountCents) : "");
  const [description, setDescription] = useState(expense?.description ?? "");
  const [pickedDay, setPickedDay] = useState<string | null>(expense?.spentOn ?? null);
  const [pickedCategory, setPickedCategory] = useState<number | null>(expense?.categoryId ?? null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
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
        const input = { amount, description, categoryId, spentOn };
        const result = expense ? await updateExpense(expense.id, input) : await addExpense(input);
        if (result.error) return setError(result.error);
        // In a transition, so the row comes back together with its new values.
        if (onClose) return startSaving(onClose);
        setAmount("");
        setDescription("");
        setPickedDay(null);
      } catch {
        setError(SAVE_FAILED);
      }
    });
  }

  function remove(expense: Expense) {
    if (saving) return;
    setError("");
    startSaving(async () => {
      try {
        await deleteExpense(expense.id);
        // This form is about to disappear, so move keyboard focus somewhere that stays.
        document.getElementById("expenses-heading")?.focus();
      } catch {
        setError(SAVE_FAILED);
      }
    });
  }

  return (
    <form
      noValidate
      aria-label={expense ? "Edit expense" : "Add an expense"}
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <div className="flex flex-wrap gap-x-6 gap-y-5">
        <div className="flex min-w-0 flex-[1_1_130px] flex-col gap-1">
          <label htmlFor={`${id}-amount`} className="text-sm font-medium text-muted-foreground">
            Amount
          </label>
          <div className="flex items-center gap-1.5 border-b-2 border-foreground text-[22px] font-semibold">
            <span aria-hidden="true">$</span>
            <input
              id={`${id}-amount`}
              autoFocus={Boolean(expense)}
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
          <label htmlFor={`${id}-description`} className="text-sm font-medium text-muted-foreground">
            What was it for?
          </label>
          <input
            id={`${id}-description`}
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
        {!expense && (
          <Button type="submit" disabled={saving}>
            Add expense
          </Button>
        )}
      </div>

      {expense && !confirmingDelete && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button
            variant="ghost"
            className="-ml-1 font-semibold text-destructive"
            disabled={saving}
            onClick={() => setConfirmingDelete(true)}
          >
            Delete
          </Button>
          <div className="ml-auto flex items-center gap-5">
            <Button variant="ghost" disabled={saving} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              Save
            </Button>
          </div>
        </div>
      )}

      {expense && confirmingDelete && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p id={`${id}-confirm`} className="font-medium">
            Delete this expense?
          </p>
          <div className="ml-auto flex items-center gap-5">
            <Button
              autoFocus
              variant="ghost"
              aria-describedby={`${id}-confirm`}
              disabled={saving}
              onClick={() => setConfirmingDelete(false)}
            >
              Keep
            </Button>
            <Button variant="destructive" disabled={saving} onClick={() => remove(expense)}>
              Delete
            </Button>
          </div>
        </div>
      )}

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
