import { getBudgetForecastingData } from "@/helpers/auth";
import { BudgetForecastingFilters } from "@/types";
import { useSession } from "next-auth/react";
import { useEffect } from "react";

// Displays the user and period selected in the budget forecasting filter.
export default function BudgetForecasting({
	selectedUsers,
	selectedYear,
	selectedMonth,
}: BudgetForecastingFilters) {
	const { data: session } = useSession();
	const accessToken = session?.accessToken;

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

	// Retrieve and log the budget records whenever the selected users or period changes.
	useEffect(() => {
		if (!accessToken) return;

		let isMounted = true;
		const fetchBudgetForecastingData = async () => {
			const retrievedBudgetData = await getBudgetForecastingData(accessToken, {
				selectedUsers,
				selectedYear,
				selectedMonth,
			});

			// Log the returned expenses, incomes, and savings while this component is mounted.
			if (isMounted && retrievedBudgetData) {
				console.log("Budget forecasting data:", retrievedBudgetData);
			}
		};

		// Start the request for the current filter selection.
		fetchBudgetForecastingData();

		// Prevent logging a response after the component has unmounted.
		return () => {
			isMounted = false;
		};
	}, [accessToken, selectedUsers, selectedYear, selectedMonth]);

	return (
		<section className="rounded-lg bg-white p-6 shadow-md">
			<h1 className="text-xl font-bold text-gray-800">Budget forecasting</h1>
			<p className="mt-2 text-gray-700">
				{`${selectedUserCount === 1 ? "Selected User:" : "Selected Users:"} ${userNames}`}
			</p>
			<p className="text-gray-700">
				Period: {selectedMonth} {selectedYear}
			</p>
		</section>
	);
}
