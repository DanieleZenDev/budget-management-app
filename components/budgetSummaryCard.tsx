import { BudgetSummaryCardProps, BudgetSummaryRecordProps } from "@/types";

// Renders one budget record consistently and safely handles optional values.
function SummaryRecord({ record }: BudgetSummaryRecordProps) {
	const formattedImport =
		typeof record.importAmount === "number" &&
		Number.isFinite(record.importAmount)
			? `${record.importAmount.toFixed(2)}€`
			: "—";

	return (
		<li className="rounded-md border border-gray-200 bg-gray-50 p-4">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="min-w-0">
					<p className="break-words font-semibold text-gray-800">
						{record.description?.trim() || "Description unavailable"}
					</p>
					<p className="mt-1 text-sm text-gray-600">
						Category: {record.category?.trim() || "Uncategorized"}
					</p>
					<p className="text-sm text-gray-600">
						User: {record.user?.trim() || "User unavailable"}
					</p>
				</div>
				<p className="shrink-0 font-bold text-gray-800">{formattedImport}</p>
			</div>
		</li>
	);
}

// Renders expense and income records passed in by the forecast component.
export default function BudgetSummaryCard({
	expenseRecords,
	incomeRecords,
}: BudgetSummaryCardProps) {
	// Calculate the net budget from the currently displayed income and expense records.
	const totalIncome = incomeRecords.reduce(
		(total, record) => total + (record.importAmount ?? 0),
		0,
	);
	const totalExpenses = expenseRecords.reduce(
		(total, record) => total + (record.importAmount ?? 0),
		0,
	);

	const totalBudget = totalIncome - totalExpenses;

	return (
		<div className="space-y-6">
			<div className="grid gap-6 md:grid-cols-2">
				<section className="rounded-lg bg-white p-6 shadow-md">
					<h2 className="text-lg font-bold text-gray-800">Expenses</h2>
					{expenseRecords.length > 0 ? (
						<ul
							aria-label="Expenses and savings records"
							tabIndex={0}
							className="budget-summary-scrollbar mt-4 max-h-80 space-y-3 overflow-y-auto overscroll-contain pr-2 focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
						>
							{expenseRecords.map((record, index) => (
								<SummaryRecord key={`expense-${index}`} record={record} />
							))}
						</ul>
					) : (
						<p className="mt-4 text-sm text-gray-500">
							No expenses or savings found for this period.
						</p>
					)}
				</section>

				<section className="rounded-lg bg-white p-6 shadow-md">
					<h2 className="text-lg font-bold text-gray-800">Incomes</h2>
					{incomeRecords.length > 0 ? (
						<ul
							aria-label="Income records"
							tabIndex={0}
							className="budget-summary-scrollbar mt-4 max-h-80 space-y-3 overflow-y-auto overscroll-contain pr-2 focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
						>
							{incomeRecords.map((record, index) => (
								<SummaryRecord key={`income-${index}`} record={record} />
							))}
						</ul>
					) : (
						<p className="mt-4 text-sm text-gray-500">
							No incomes found for this period.
						</p>
					)}
				</section>
			</div>

			<section className="rounded-lg border border-cyan-100 bg-cyan-50 p-5 text-right shadow-sm">
				<p className="text-sm font-semibold uppercase tracking-wide text-gray-600">
					Total budget
				</p>
				<p className="mt-1 text-2xl font-bold text-cyan-800">
					{totalBudget.toFixed(2)}€
				</p>
			</section>
		</div>
	);
}
