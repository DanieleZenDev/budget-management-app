import {
	BudgetForecastingFormProps,
	BudgetForecastingFormType,
	CreateForecastedExpenseInput,
	CreateForecastedIncomeInput,
} from "@/types";
import {
	postForecastedExpenseData,
	postForecastedIncomeData,
} from "@/helpers/auth";
import { useSession } from "next-auth/react";
import { useState } from "react";

// Renders the fields shared by both forecast types with type-specific labels.
export default function BudgetForecastingForm({
	formType,
	selectedUsers,
	selectedYear,
	selectedMonth,
	onClose,
}: BudgetForecastingFormProps) {
	const { data: session } = useSession();
	const accessToken = session?.accessToken;
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState("");
	const [submitSuccess, setSubmitSuccess] = useState("");

	// Select the matching description label and database field for each forecast type.
	const isExpenseForm = formType === "expense";
	const forecastTypeLabel = isExpenseForm ? "Expense" : "Income";
	const descriptionFieldName: Record<BudgetForecastingFormType, string> = {
		expense: "for_expense",
		income: "for_income",
	};
	const selectedUserNames = Array.isArray(selectedUsers)
		? selectedUsers
		: [selectedUsers];
	const primaryUser = selectedUserNames[0] ?? "";

	// Submit the form to the endpoint that matches the selected forecast type.
	const submitForecast = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const submittedForm = event.currentTarget;
		setIsSubmitting(true);
		setSubmitError("");
		setSubmitSuccess("");

		const formData = new FormData(submittedForm);
		const commonForecastFields = {
			for_category: String(formData.get("for_category") ?? "").trim(),
			for_import: Number(formData.get("for_import")),
			for_user: String(formData.get("for_user") ?? "").trim(),
			for_year: Number(formData.get("for_year")),
			for_month: String(formData.get("for_month") ?? "").trim(),
		};

		try {
			const createdForecast = isExpenseForm
				? await postForecastedExpenseData(accessToken, {
						...commonForecastFields,
						for_expense: String(
							formData.get("for_expense") ?? "",
						).trim(),
				  } satisfies CreateForecastedExpenseInput)
				: await postForecastedIncomeData(accessToken, {
						...commonForecastFields,
						for_income: String(formData.get("for_income") ?? "").trim(),
				  } satisfies CreateForecastedIncomeInput);

			if (!createdForecast) {
				setSubmitError("Unable to save this forecast. Please try again.");
				return;
			}

			setSubmitSuccess(createdForecast.message);
			submittedForm.reset();
		} catch (error) {
			setSubmitError(
				error instanceof Error ? error.message : "Unable to save this forecast.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<section className="rounded-lg border border-cyan-100 bg-white p-6 shadow-md">
			<div className="mb-5 flex items-start justify-between gap-4">
				<div>
					<h2 className="text-xl font-bold text-gray-800">
						Forecasted {forecastTypeLabel}
					</h2>
					<p className="mt-1 text-sm text-gray-600">
						Enter the details for this forecast and period.
					</p>
				</div>
				<button
					type="button"
					onClick={onClose}
					className="rounded-md px-3 py-1 text-sm font-semibold text-gray-600 hover:bg-gray-100"
				>
					Close
				</button>
			</div>

			<form
				className="grid gap-4 md:grid-cols-2"
				onSubmit={submitForecast}
			>
				<div>
					<label
						htmlFor="forecast-description"
						className="mb-1 block text-sm font-semibold text-gray-700"
					>
						{forecastTypeLabel} description
					</label>
					<input
						id="forecast-description"
						name={descriptionFieldName[formType]}
						type="text"
						required
						className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-gray-800 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-100"
					/>
				</div>

				<div>
					<label
						htmlFor="forecast-category"
						className="mb-1 block text-sm font-semibold text-gray-700"
					>
						Category
					</label>
					<input
						id="forecast-category"
						name="for_category"
						type="text"
						required
						className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-gray-800 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-100"
					/>
				</div>

				<div>
					<label
						htmlFor="forecast-import"
						className="mb-1 block text-sm font-semibold text-gray-700"
					>
						Import (€)
					</label>
					<input
						id="forecast-import"
						name="for_import"
						type="number"
						min="0"
						step="0.01"
						required
						className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-gray-800 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-100"
					/>
				</div>

				<div>
					<label
						htmlFor="forecast-user"
						className="mb-1 block text-sm font-semibold text-gray-700"
					>
						User
					</label>
					<select
						id="forecast-user"
						name="for_user"
						defaultValue={primaryUser}
						required
						className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-gray-800 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-100"
					>
						{selectedUserNames.map((userName) => (
							<option key={userName} value={userName}>
								{userName}
							</option>
						))}
					</select>
				</div>

				<div>
					<label
						htmlFor="forecast-year"
						className="mb-1 block text-sm font-semibold text-gray-700"
					>
						Year
					</label>
					<input
						id="forecast-year"
						name="for_year"
						type="number"
						value={selectedYear}
						readOnly
						className="w-full rounded-md border border-gray-200 bg-gray-100 px-3 py-2 text-gray-600"
					/>
				</div>

				<div>
					<label
						htmlFor="forecast-month"
						className="mb-1 block text-sm font-semibold text-gray-700"
					>
						Month
					</label>
					<input
						id="forecast-month"
						name="for_month"
						type="text"
						value={selectedMonth}
						readOnly
						className="w-full rounded-md border border-gray-200 bg-gray-100 px-3 py-2 text-gray-600"
					/>
				</div>

				<div className="flex items-end">
					<button
						type="submit"
						disabled={isSubmitting}
						className="rounded-md bg-cyan-700 px-5 py-2 font-semibold text-white shadow-sm transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-60"
					>
						{isSubmitting ? "Saving..." : `Save forecasted ${forecastTypeLabel.toLowerCase()}`}
					</button>
				</div>
				{submitError && (
					<p role="alert" className="md:col-span-2 text-sm text-red-600">
						{submitError}
					</p>
				)}
				{submitSuccess && (
					<p role="status" className="md:col-span-2 text-sm text-green-700">
						{submitSuccess}
					</p>
				)}
			</form>
		</section>
	);
}
