import {
	BudgetForecastingFormProps,
	BudgetForecastingFormType,
	BudgetPanelData,
	ForecastedBudgetPanelData,
	CreateForecastedExpenseInput,
	CreateForecastedIncomeInput,
} from "@/types";
import {
	getForecastedExpenses,
	getForecastedIncomes,
	postForecastedExpenseData,
	postForecastedIncomeData,
} from "@/helpers/auth";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import BudgetForecastingCard from "@/components/budgetForecastingCard";

// Renders the fields shared by both forecast types with type-specific labels.
export default function BudgetForecastingForm({
	formType,
	selectedUsers,
	selectedYear,
	selectedMonth,
	onClose,
	onForecastSaved,
}: BudgetForecastingFormProps) {
	const { data: session } = useSession();
	const accessToken = session?.accessToken;
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState("");
	const [submitSuccess, setSubmitSuccess] = useState("");
	const [forecastSummaries, setForecastSummaries] = useState<
		ForecastedBudgetPanelData[]
	>([]);
	const [isLoadingForecasts, setIsLoadingForecasts] = useState(true);
	const [forecastLoadError, setForecastLoadError] = useState("");
	const [isForecastSectionVisible, setIsForecastSectionVisible] = useState(true);
	const [forecastRefreshCount, setForecastRefreshCount] = useState(0);

	// Select the matching description label and database field for each forecast type.
	const isExpenseForm = formType === "expense";
	const forecastTypeLabel = isExpenseForm ? "Expense" : "Income";
	const descriptionFieldName: Record<BudgetForecastingFormType, string> = {
		expense: "for_expense",
		income: "for_income",
	};
	const selectedUserNames = useMemo(
		() => (Array.isArray(selectedUsers) ? selectedUsers : [selectedUsers]),
		[selectedUsers],
	);
	const primaryUser = selectedUserNames[0] ?? "";

	// Retrieve saved forecasts for the active type and selected user period.
	useEffect(() => {
		let isMounted = true;
		setForecastSummaries([]);
		setForecastLoadError("");
		setIsLoadingForecasts(true);
		setIsForecastSectionVisible(true);

		const loadForecastSummaries = async () => {
			if (!accessToken) {
				setForecastLoadError("Sign in to load forecast records.");
				setIsLoadingForecasts(false);
				return;
			}

			try {
				if (isExpenseForm) {
					const forecastedExpenses = await getForecastedExpenses(accessToken);
					if (!isMounted) return;
					if (!forecastedExpenses) {
						setForecastLoadError("Unable to load forecasted expenses.");
						return;
					}

					const matchingExpenses = forecastedExpenses.filter(
						(expense) =>
							selectedUserNames.includes(expense.for_user) &&
							expense.for_year === selectedYear &&
							expense.for_month === selectedMonth,
					);
					setForecastSummaries(
						matchingExpenses.map((expense) => ({
							id: expense.id,
							forecastYear: expense.for_year,
							forecastMonth: expense.for_month,
							budgetCategory: expense.for_category,
							user: expense.for_user,
							budgetImport: expense.for_import,
							budgetOperation: expense.for_expense,
						})),
					);
				} else {
					const forecastedIncomes = await getForecastedIncomes(accessToken);
					if (!isMounted) return;
					if (!forecastedIncomes) {
						setForecastLoadError("Unable to load forecasted incomes.");
						return;
					}

					const matchingIncomes = forecastedIncomes.filter(
						(income) =>
							selectedUserNames.includes(income.for_user) &&
							income.for_year === selectedYear &&
							income.for_month === selectedMonth,
					);
					setForecastSummaries(
						matchingIncomes.map((income) => ({
							id: income.id,
							forecastYear: income.for_year,
							forecastMonth: income.for_month,
							budgetCategory: income.for_category,
							user: income.for_user,
							budgetImport: income.for_import,
							budgetOperation: income.for_income,
						})),
					);
				}
			} catch (error) {
				if (isMounted) {
					console.error("Error loading forecast records:", error);
					setForecastLoadError("Unable to load forecast records.");
				}
			} finally {
				if (isMounted) setIsLoadingForecasts(false);
			}
		};

		loadForecastSummaries();
		return () => {
			isMounted = false;
		};
	}, [
		accessToken,
		forecastRefreshCount,
		isExpenseForm,
		selectedMonth,
		selectedUserNames,
		selectedYear,
	]);

	// Refresh forecast cards and the overall budget after a card update or deletion.
	const refreshForecastData = () => {
		setForecastRefreshCount((currentCount) => currentCount + 1);
		onForecastSaved();
	};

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
						for_expense: String(formData.get("for_expense") ?? "").trim(),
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
			setIsForecastSectionVisible(true);
			refreshForecastData();
			submittedForm.reset();
		} catch (error) {
			setSubmitError(
				error instanceof Error
					? error.message
					: "Unable to save this forecast.",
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

			<form className="grid gap-4 md:grid-cols-2" onSubmit={submitForecast}>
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
						{isSubmitting
							? "Saving..."
							: `Save forecasted ${forecastTypeLabel.toLowerCase()}`}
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

			{/* Keep a dedicated control below the form to open or hide forecast cards. */}
			<div className="mt-5">
				<button
					type="button"
					onClick={() =>
						setIsForecastSectionVisible((isVisible) => !isVisible)
					}
					aria-expanded={isForecastSectionVisible}
					aria-controls="forecast-records-section"
					className="rounded-md bg-cyan-700 px-5 py-2 font-semibold text-white shadow-sm transition hover:bg-cyan-800 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2"
				>
					{isForecastSectionVisible
						? `Hide forecasted ${forecastTypeLabel.toLowerCase()}`
						: `Show forecasted ${forecastTypeLabel.toLowerCase()}`}
				</button>
			</div>

			{/* Display saved forecasts for the active type in a dismissible section. */}
			{isForecastSectionVisible && (
				<section
					id="forecast-records-section"
					className="mt-6 rounded-xl border border-cyan-100 bg-gradient-to-br from-cyan-50 via-white to-blue-50 p-5 shadow-sm"
				>
					<div className="mb-4 flex items-center justify-between gap-4">
						<h3 className="font-bold text-gray-800">
							Forecasted {forecastTypeLabel}s
						</h3>
						<button
							type="button"
							onClick={() => setIsForecastSectionVisible(false)}
							aria-label={`Close forecasted ${forecastTypeLabel.toLowerCase()} section`}
							className="rounded-md px-3 py-1 text-sm font-semibold text-gray-600 transition hover:bg-white hover:text-gray-900"
						>
							Close
						</button>
					</div>
					{isLoadingForecasts ? (
						<p role="status" className="text-sm text-gray-500">
							Loading forecast records...
						</p>
					) : forecastLoadError ? (
						<p role="alert" className="text-sm text-red-600">
							{forecastLoadError}
						</p>
					) : forecastSummaries.length > 0 ? (
						<ul
							aria-label={`Forecasted ${forecastTypeLabel.toLowerCase()} records`}
							tabIndex={0}
							className="budget-summary-scrollbar mt-4 max-h-80 space-y-3 overflow-y-auto overscroll-contain pr-2 focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
						>
							{forecastSummaries.map((forecastSummary, index) => (
								<li
									key={`${formType}-${forecastSummary.id}`}
								>
									<BudgetForecastingCard
										forecastType={formType}
										onForecastChanged={refreshForecastData}
										{...forecastSummary}
									/>
								</li>
							))}
						</ul>
					) : (
						<p className="text-sm text-gray-500">
							No forecast records for this user and period.
						</p>
					)}
				</section>
			)}
		</section>
	);
}
