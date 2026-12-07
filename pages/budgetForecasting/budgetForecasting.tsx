import {
	getBudgetForecastingData,
	getForecastedExpenses,
	getForecastedIncomes,
} from "@/helpers/auth";
import BudgetSummaryCard from "@/components/budgetSummaryCard";
import BudgetForecastingForm from "@/components/budgetForecastingForm";
import {
	BudgetForecastingFormType,
	BudgetForecastingData,
	BudgetForecastingFilters,
	BudgetSummaryRecord,
	ForecastedExpenseData,
	ForecastedIncomeData,
} from "@/types";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

// Displays the user and period selected in the budget forecasting filter.
export default function BudgetForecasting({
	selectedUsers,
	selectedYear,
	selectedMonth,
}: BudgetForecastingFilters) {
	const { data: session } = useSession();
	const accessToken = session?.accessToken;
	const [budgetData, setBudgetData] = useState<BudgetForecastingData>();
	const [isLoadingBudgetData, setIsLoadingBudgetData] = useState(true);
	const [forecastedExpenses, setForecastedExpenses] = useState<
		ForecastedExpenseData[]
	>([]);
	const [forecastedIncomes, setForecastedIncomes] = useState<
		ForecastedIncomeData[]
	>([]);
	const [isLoadingForecastData, setIsLoadingForecastData] = useState(true);
	const [forecastRefreshCount, setForecastRefreshCount] = useState(0);
	const [activeForecastForm, setActiveForecastForm] =
		useState<BudgetForecastingFormType | null>(null);

	// Combines selected user names for display in the forecast summary.
	const userNames = Array.isArray(selectedUsers)
		? selectedUsers.join(", ")
		: selectedUsers;

	// Get the actual number of selected users
	const selectedUserCount = Array.isArray(selectedUsers)
		? selectedUsers.length
		: selectedUsers
			? 1
			: 0;

	// Retrieve fresh budget records whenever the selected users or period changes.
	useEffect(() => {
		if (!accessToken) {
			setIsLoadingBudgetData(false);
			return;
		}

		let isMounted = true;
		setBudgetData(undefined);
		setIsLoadingBudgetData(true);
		const fetchBudgetForecastingData = async () => {
			const retrievedBudgetData = await getBudgetForecastingData(accessToken, {
				selectedUsers,
				selectedYear,
				selectedMonth,
			});

			// Store the response only when it still belongs to the active filter selection.
			if (isMounted) {
				// Keep the fetched response available in the console for inspection.
				console.log("Budget forecasting data:", retrievedBudgetData);
				setBudgetData(retrievedBudgetData);
				setIsLoadingBudgetData(false);
			}
		};

		// Start the request for the current filter selection.
		fetchBudgetForecastingData();

		// Prevent logging a response after the component has unmounted.
		return () => {
			isMounted = false;
		};
	}, [accessToken, selectedUsers, selectedYear, selectedMonth]);

	// Retrieve saved forecasts whenever the active user and period selection changes.
	useEffect(() => {
		if (!accessToken) {
			setForecastedExpenses([]);
			setForecastedIncomes([]);
			setIsLoadingForecastData(false);
			return;
		}

		let isMounted = true;
		setIsLoadingForecastData(true);
		const fetchForecastData = async () => {
			const [retrievedExpenses, retrievedIncomes] = await Promise.all([
				getForecastedExpenses(accessToken),
				getForecastedIncomes(accessToken),
			]);

			if (!isMounted) return;
			setForecastedExpenses(retrievedExpenses ?? []);
			setForecastedIncomes(retrievedIncomes ?? []);
			setIsLoadingForecastData(false);
		};

		fetchForecastData();
		return () => {
			isMounted = false;
		};
	}, [accessToken, forecastRefreshCount]);

	// Combine regular expenses and savings into the expense card's display rows.
	const expenseSummaryRecords: BudgetSummaryRecord[] = [
		...(budgetData?.expensesData ?? []).map((expense) => ({
			description: expense.Expense,
			category: expense.Category,
			importAmount: Number(expense.Import),
			user: expense.User,
		})),
		...(budgetData?.savingsData ?? []).map((saving) => ({
			description: saving.Saving,
			category: saving.Category,
			importAmount: Number(saving.Import),
			user: saving.User,
		})),
	];

	// Prepare income rows from the response without adding display logic to the card.
	const incomeSummaryRecords: BudgetSummaryRecord[] = (
		budgetData?.incomesData ?? []
	).map((income) => ({
		description: income.Income,
		category: income.Category,
		importAmount: Number(income.Import),
		user: income.User,
	}));

	// Keep forecast records limited to the currently selected users and period.
	const selectedUserNames = Array.isArray(selectedUsers)
		? selectedUsers
		: [selectedUsers];
	const matchingForecastedExpenses = forecastedExpenses.filter(
		(expense) =>
			selectedUserNames.includes(expense.for_user) &&
			expense.for_year === selectedYear &&
			expense.for_month === selectedMonth,
	);
	const matchingForecastedIncomes = forecastedIncomes.filter(
		(income) =>
			selectedUserNames.includes(income.for_user) &&
			income.for_year === selectedYear &&
			income.for_month === selectedMonth,
	);

	// Add the forecasted net balance to the actual total shown in the summary card.
	const actualIncomeTotal = incomeSummaryRecords.reduce(
		(total, income) => total + (income.importAmount ?? 0),
		0,
	);
	const actualExpenseTotal = expenseSummaryRecords.reduce(
		(total, expense) => total + (expense.importAmount ?? 0),
		0,
	);
	const forecastedIncomeTotal = matchingForecastedIncomes.reduce(
		(total, income) => total + Number(income.for_import || 0),
		0,
	);
	const forecastedExpenseTotal = matchingForecastedExpenses.reduce(
		(total, expense) => total + Number(expense.for_import || 0),
		0,
	);
	const forecastedBudgetTotal =
		actualIncomeTotal -
		actualExpenseTotal +
		forecastedIncomeTotal -
		forecastedExpenseTotal;

	return (
		<section className="rounded-lg bg-white p-6 shadow-md">
			<h1 className="text-xl font-bold text-gray-800">Budget forecasting</h1>
			<p className="mt-2 text-gray-700">
				{`${selectedUserCount === 1 ? "Selected User:" : "Selected Users:"} ${userNames}`}
			</p>
			<p className="text-gray-700">
				Period: {selectedMonth} {selectedYear}
			</p>
			{isLoadingBudgetData ? (
				<p role="status" className="mt-4 text-sm text-gray-500">
					Loading budget records...
				</p>
			) : (
				<div className="mt-6">
					<BudgetSummaryCard
						expenseRecords={expenseSummaryRecords}
						incomeRecords={incomeSummaryRecords}
					/>
				</div>
			)}

			{/* Opens the matching forecast form from a distinct, card-style action. */}
			<div className="mt-8 grid gap-4 sm:grid-cols-2">
				<button
					type="button"
					onClick={() => setActiveForecastForm("expense")}
					className="rounded-lg border border-cyan-200 bg-cyan-50 p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2"
				>
					<span className="block text-lg font-bold text-cyan-900">
						Forecasted Expenses
					</span>
					<span className="mt-1 block text-sm text-cyan-800">
						Create an expense forecast for the selected period.
					</span>
				</button>
				<button
					type="button"
					onClick={() => setActiveForecastForm("income")}
					className="rounded-lg border border-blue-200 bg-blue-50 p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
				>
					<span className="block text-lg font-bold text-blue-900">
						Forecasted Incomes
					</span>
					<span className="mt-1 block text-sm text-blue-800">
						Create an income forecast for the selected period.
					</span>
				</button>
			</div>

			{/* Displays the selected forecast form below the actions. */}
			{activeForecastForm && (
				<div className="mt-6">
					<BudgetForecastingForm
						formType={activeForecastForm}
						selectedUsers={selectedUsers}
						selectedYear={selectedYear}
						selectedMonth={selectedMonth}
						onClose={() => setActiveForecastForm(null)}
						onForecastSaved={() =>
							setForecastRefreshCount((count) => count + 1)
						}
					/>
				</div>
			)}

			{/* Display the actual budget plus the net forecasted income and expenses. */}
			<section className="mt-8 rounded-lg border border-cyan-100 bg-cyan-50 p-5 text-right shadow-sm">
				<p className="text-sm font-semibold uppercase tracking-wide text-gray-600">
					Forecasted total budget
				</p>
				<p className="mt-1 text-2xl font-bold text-cyan-800">
					{isLoadingBudgetData || isLoadingForecastData
						? "Loading..."
						: `${forecastedBudgetTotal.toFixed(2)}€`}
				</p>
			</section>
		</section>
	);
}
