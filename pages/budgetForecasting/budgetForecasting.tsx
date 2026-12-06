import { BudgetForecastingFilters } from "@/types";

// Displays the user and period selected in the budget forecasting filter.
export default function BudgetForecasting({
	selectedUsers,
	selectedYear,
	selectedMonth,
}: BudgetForecastingFilters) {
	const userNames = Array.isArray(selectedUsers)
		? selectedUsers.join(", ")
		: selectedUsers;
	// Get the actual number of selected users
	const selectedUserCount = Array.isArray(selectedUsers)
		? selectedUsers.length
		: selectedUsers
			? 1
			: 0;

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
