import { getBudgetForecastingData } from "@/helpers/auth";
import BudgetSummaryCard from "@/components/budgetSummaryCard";
import {
	BudgetForecastingData,
	BudgetForecastingFilters,
	BudgetSummaryRecord,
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
		</section>
	);
}
