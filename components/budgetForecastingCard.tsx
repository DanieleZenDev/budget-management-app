import { BudgetForecastingCardProps } from "@/types";
import {
	deleteForecastedExpenseById,
	deleteForecastedIncomeById,
	updateForecastedExpenseById,
	updateForecastedIncomeById,
} from "@/helpers/auth";
import { useSession } from "next-auth/react";
import { useState } from "react";

// Renders and manages one forecasted expense or income record.
export default function BudgetForecastingCard({
	id,
	forecastType,
	forecastYear,
	forecastMonth,
	budgetCategory,
	user,
	budgetImport,
	budgetOperation,
	onForecastChanged,
}: BudgetForecastingCardProps) {
	const { data: session } = useSession();
	const accessToken = session?.accessToken;
	const [isEditing, setIsEditing] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [actionError, setActionError] = useState("");
	const isExpense = forecastType === "expense";
	const forecastLabel = isExpense ? "Forecasted expense" : "Forecasted income";
	const labelStyle = isExpense
		? "bg-cyan-100 text-cyan-800"
		: "bg-blue-100 text-blue-800";
	const amount =
		typeof budgetImport === "number" ? budgetImport : budgetImport.toNumber();

	// Update the selected forecast through its matching authenticated API.
	const submitForecastUpdate = async (
		event: React.FormEvent<HTMLFormElement>,
	) => {
		event.preventDefault();
		setActionError("");
		setIsSaving(true);

		const formData = new FormData(event.currentTarget);
		const commonFields = {
			for_category: String(formData.get("for_category") ?? "").trim(),
			for_import: Number(formData.get("for_import")),
			for_user: String(formData.get("for_user") ?? "").trim(),
			for_year: Number(formData.get("for_year")),
			for_month: String(formData.get("for_month") ?? "").trim(),
		};

		try {
			if (isExpense) {
				const updateResult = await updateForecastedExpenseById(
					{
						...commonFields,
						for_expense: String(formData.get("for_expense") ?? "").trim(),
					},
					id,
					accessToken,
				);
				if (!updateResult?.forecastedExpenseData) {
					setActionError("Unable to update this forecast. Please try again.");
					return;
				}
			} else {
				const updateResult = await updateForecastedIncomeById(
					{
						...commonFields,
						for_income: String(formData.get("for_income") ?? "").trim(),
					},
					id,
					accessToken,
				);
				if (!updateResult?.forecastedIncomeData) {
					setActionError("Unable to update this forecast. Please try again.");
					return;
				}
			}

			setIsEditing(false);
			onForecastChanged();
		} catch (error) {
			setActionError(
				error instanceof Error
					? error.message
					: "Unable to update this forecast.",
			);
		} finally {
			setIsSaving(false);
		}
	};

	// Delete the selected forecast after confirmation, then refresh its list and total.
	const deleteForecast = async () => {
		if (!window.confirm("Delete this " + forecastLabel.toLowerCase() + "?")) {
			return;
		}

		setActionError("");
		setIsDeleting(true);
		try {
			const deleteResult = isExpense
				? await deleteForecastedExpenseById(id, accessToken)
				: await deleteForecastedIncomeById(id, accessToken);
			if (!deleteResult) {
				setActionError("Unable to delete this forecast. Please try again.");
				return;
			}
			onForecastChanged();
		} catch (error) {
			setActionError(
				error instanceof Error
					? error.message
					: "Unable to delete this forecast.",
			);
		} finally {
			setIsDeleting(false);
		}
	};

	return (
		<article className="rounded-md border border-gray-200 bg-gray-50 p-4 shadow-sm">
			<div className="flex items-start justify-between gap-3">
				<span
					className={"inline-flex rounded-full px-2.5 py-1 text-xs font-semibold " + labelStyle}
				>
					{forecastLabel}
				</span>
				{!isEditing && (
					<div className="flex shrink-0 items-center gap-1">
						<button
							type="button"
							onClick={() => {
								setActionError("");
								setIsEditing(true);
							}}
							aria-label={"Edit " + forecastLabel.toLowerCase()}
							title="Edit forecast"
							className="rounded-md p-2 text-cyan-700 transition hover:bg-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
						>
							<svg
								aria-hidden="true"
								viewBox="0 0 20 20"
								className="h-5 w-5"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.7"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									d="m13.5 3.5 3 3M4 16l3.6-.7L16 6.9a2.1 2.1 0 0 0-3-3l-8.4 8.4L4 16Z"
								/>
							</svg>
						</button>
						<button
							type="button"
							onClick={deleteForecast}
							disabled={isDeleting}
							aria-label={"Delete " + forecastLabel.toLowerCase()}
							title="Delete forecast"
							className="rounded-md p-2 text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
						>
							<svg
								aria-hidden="true"
								viewBox="0 0 20 20"
								className="h-5 w-5"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.7"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									d="M4 6h12M8 6V4h4v2m2 0-.6 10H6.6L6 6m2.5 3v4m3-4v4"
								/>
							</svg>
						</button>
					</div>
				)}
			</div>

			{isEditing ? (
				<form
					className="mt-4 grid gap-3 sm:grid-cols-2"
					onSubmit={submitForecastUpdate}
				>
					<label className="text-sm font-semibold text-gray-700">
						{isExpense ? "Expense description" : "Income description"}
						<input
							name={isExpense ? "for_expense" : "for_income"}
							defaultValue={budgetOperation}
							required
							className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 font-normal text-gray-800 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-100"
						/>
					</label>
					<label className="text-sm font-semibold text-gray-700">
						Category
						<input
							name="for_category"
							defaultValue={budgetCategory}
							required
							className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 font-normal text-gray-800 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-100"
						/>
					</label>
					<label className="text-sm font-semibold text-gray-700">
						Import (€)
						<input
							name="for_import"
							type="number"
							min="0"
							step="0.01"
							defaultValue={amount}
							required
							className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 font-normal text-gray-800 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-100"
						/>
					</label>
					<label className="text-sm font-semibold text-gray-700">
						User
						<input
							name="for_user"
							defaultValue={user}
							required
							className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 font-normal text-gray-800 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-100"
						/>
					</label>
					<label className="text-sm font-semibold text-gray-700">
						Year
						<input
							name="for_year"
							type="number"
							defaultValue={forecastYear}
							required
							className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 font-normal text-gray-800 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-100"
						/>
					</label>
					<label className="text-sm font-semibold text-gray-700">
						Month
						<input
							name="for_month"
							defaultValue={forecastMonth}
							required
							className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 font-normal text-gray-800 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-100"
						/>
					</label>
					{actionError && (
						<p role="alert" className="text-sm text-red-600 sm:col-span-2">
							{actionError}
						</p>
					)}
					<div className="flex gap-2 sm:col-span-2">
						<button
							type="submit"
							disabled={isSaving}
							className="rounded-md bg-cyan-700 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-800 disabled:opacity-50"
						>
							{isSaving ? "Saving..." : "Save changes"}
						</button>
						<button
							type="button"
							onClick={() => setIsEditing(false)}
							className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
						>
							Cancel
						</button>
					</div>
				</form>
			) : (
				<div className="mt-2 flex flex-wrap items-start justify-between gap-3">
					<div className="min-w-0">
						<p className="break-words font-semibold text-gray-800">
							{budgetOperation?.trim() || "Description unavailable"}
						</p>
						<p className="mt-1 text-sm text-gray-600">
							Category: {budgetCategory?.trim() || "Uncategorized"}
						</p>
						<p className="text-sm text-gray-600">
							User: {user?.trim() || "User unavailable"}
						</p>
					</div>
					<p className="shrink-0 font-bold text-gray-800">
						{Number.isFinite(amount) ? amount.toFixed(2) + "€" : "—"}
					</p>
				</div>
			)}
			{actionError && !isEditing && (
				<p role="alert" className="mt-3 text-sm text-red-600">
					{actionError}
				</p>
			)}
		</article>
	);
}
