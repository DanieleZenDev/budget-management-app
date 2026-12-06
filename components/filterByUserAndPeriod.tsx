import { getBudgetForecastingUsers } from "@/helpers/auth";
import { BudgetForecastingFilters, BudgetForecastingUser } from "@/types";
import BudgetForecasting from "@/pages/budgetForecasting/budgetForecasting";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { months } from "@/helpers/applicationData";
// Lists the calendar month names used by the period selector.
// const months = [
// 	"January",
// 	"February",
// 	"March",
// 	"April",
// 	"May",
// 	"June",
// 	"July",
// 	"August",
// 	"September",
// 	"October",
// 	"November",
// 	"December",
// ];

// Selects users and a calendar period, then passes those choices to the forecast view.
export default function FilterByUserAndPeriod() {
	const { data: session } = useSession();
	const accessToken = session?.accessToken;
	const currentDate = new Date();

	const [users, setUsers] = useState<BudgetForecastingUser[]>([]);
	const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
	const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
	const [selectedMonth, setSelectedMonth] = useState(
		months[currentDate.getMonth()],
	);
	const [loadingUsers, setLoadingUsers] = useState(true);
	const [userLoadError, setUserLoadError] = useState("");

	// Loads the user names from the authenticated backend endpoint when the session is ready.
	useEffect(() => {
		// Stop execution if the access token is not available
		if (!accessToken) return;

		// Track whether the component is still mounted
		let isMounted = true;

		// Define the asynchronous function to retrieve users
		const fetchUsers = async () => {
			try {
				// Start loading and clear previous errors
				setLoadingUsers(true);
				setUserLoadError("");

				// Wait for the API response and retrieve users
				const retrievedUsers = await getBudgetForecastingUsers(accessToken);

				// Stop state updates if the component has been unmounted
				if (!isMounted) return;

				// Handle an empty or missing API response
				if (!retrievedUsers) {
					setUserLoadError("Unable to load users.");
					return;
				}

				// Store retrieved users and select the first user by default
				setUsers(retrievedUsers);
				setSelectedUsers(retrievedUsers[0] ? [retrievedUsers[0].Name] : []);
			} catch (error) {
				// Handle API errors only if the component is still mounted
				if (isMounted) {
					setUserLoadError("Unable to load users.");
				}
			} finally {
				// Stop loading regardless of whether the request succeeded or failed
				if (isMounted) {
					setLoadingUsers(false);
				}
			}
		};

		// Execute the asynchronous function
		fetchUsers();

		// Cleanup: mark the component as unmounted
		return () => {
			isMounted = false;
		};
	}, [accessToken]); // Re-run the effect whenever the access token changes

	// Limits the selectable years to a useful range around the current calendar year ( 5 years and after current year )
	const availableYears = Array.from(
		{ length: 11 },
		(_, yearOffset) => currentDate.getFullYear() - 5 + yearOffset,
	);

	// Converts one selected name to a string and multiple names to an array for the forecast.
	const forecastingFilters: BudgetForecastingFilters | undefined =
		selectedUsers.length > 0
			? {
					selectedUsers:
						selectedUsers.length === 1 ? selectedUsers[0] : selectedUsers,
					selectedYear,
					selectedMonth,
				}
			: undefined;

	// Updates selected users while preserving the order shown in the selector.
	const updateSelectedUsers = (event: React.ChangeEvent<HTMLSelectElement>) => {
		setSelectedUsers(
			Array.from(event.target.selectedOptions, (option) => option.value),
		);
	};

	return (
		<section className="mx-auto max-w-4xl space-y-6 p-6">
			<div className="grid gap-4 rounded-lg bg-white p-6 shadow-md md:grid-cols-3">
				<div>
					<label
						htmlFor="forecast-users"
						className="mb-2 block font-bold text-gray-700"
					>
						User
					</label>
					<select
						id="forecast-users"
						multiple
						value={selectedUsers}
						onChange={updateSelectedUsers}
						disabled={loadingUsers || users.length === 0}
						className="min-h-32 w-full rounded-md border border-gray-300 bg-gray-100 p-2"
					>
						{users.map(({ Name }) => (
							<option key={Name} value={Name}>
								{Name}
							</option>
						))}
					</select>
					<p className="mt-1 text-xs text-gray-500">
						Select one or more users.
					</p>
					{loadingUsers && <p role="status">Loading users...</p>}
					{userLoadError && (
						<p role="alert" className="text-red-600">
							{userLoadError}
						</p>
					)}
				</div>

				<div>
					<label
						htmlFor="forecast-year"
						className="mb-2 block font-bold text-gray-700"
					>
						Year
					</label>
					<select
						id="forecast-year"
						value={selectedYear}
						onChange={(event) => setSelectedYear(Number(event.target.value))}
						className="w-full rounded-md border border-gray-300 bg-gray-100 p-2"
					>
						{availableYears.map((year) => (
							<option key={year} value={year}>
								{year}
							</option>
						))}
					</select>
				</div>

				<div>
					<label
						htmlFor="forecast-month"
						className="mb-2 block font-bold text-gray-700"
					>
						Month
					</label>
					<select
						id="forecast-month"
						value={selectedMonth}
						onChange={(event) => setSelectedMonth(event.target.value)}
						className="w-full rounded-md border border-gray-300 bg-gray-100 p-2"
					>
						{months.map((month) => (
							<option key={month} value={month}>
								{month}
							</option>
						))}
					</select>
				</div>
			</div>

			{forecastingFilters && <BudgetForecasting {...forecastingFilters} />}
		</section>
	);
}
