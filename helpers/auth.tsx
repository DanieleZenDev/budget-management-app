import {
	BudgetForecastingUser,
	BudgetForecastingData,
	BudgetForecastingQuery,
	CreateForecastedExpenseInput,
	CreateForecastedIncomeInput,
	ExpensesData,
	ForecastedExpenseData,
	ForecastedExpensesResponse,
	ForecastedIncomeData,
	ForecastedIncomesResponse,
	HashedPassword,
	IncomesData,
	SavingsData,
	UserData,
} from "@/types";
import { hash, compare } from "bcryptjs";

import { createHash } from "crypto";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function generateUniqueId(userId: number, email: string) {
	const hash = createHash("sha256");
	hash.update(`${userId}-${email}`);
	return hash.digest("hex");
}

export async function hashPassword(enteredPassword: string) {
	const hashedPassword = await hash(enteredPassword, 12);
	return hashedPassword;
}

export async function verifyPassword({
	enteredPassword,
	hashedPassword,
}: HashedPassword) {
	const isValidPsw = await compare(enteredPassword, hashedPassword);
	return isValidPsw;
}

export async function postUserData(enteredSignupData: UserData) {
	try {
		const response = await fetch("/api/auth/signup", {
			method: "POST",
			body: JSON.stringify(enteredSignupData),
			headers: {
				"Content-type": "application/json",
			},
		});
		console.log("res", response);
		if (!response.ok) {
			const errorData = await response.json();
			if (Array.isArray(errorData.message)) {
				return { error: errorData.message };
			}

			return { error: [errorData.message] };
		}
		const data = await response.json();
		return { data };
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : String(error);
		return { error: [errorMessage] };
	}
}

export async function postExpensesData(
	enteredExpensesData: ExpensesData,
	userToken: string | undefined,
) {
	if (!userToken) {
		console.error("Access token is missing or invalid.");
	}

	try {
		const response = await fetch("/api/budget/expenses", {
			method: "POST",
			headers: {
				"Content-type": "application/json",
				Authorization: `Bearer ${userToken}`,
			},
			body: JSON.stringify(enteredExpensesData),
		});
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem while passing the expenses data:",
			error,
		);
	}
}

export async function postIncomesData(
	enteredIncomesData: IncomesData,
	userToken: string | undefined,
) {
	if (!userToken) {
		console.error("Access token is missing or invalid.");
	}

	try {
		const response = await fetch("/api/budget/incomes", {
			method: "POST",
			headers: {
				"Content-type": "application/json",
				Authorization: `Bearer ${userToken}`,
			},
			body: JSON.stringify(enteredIncomesData),
		});
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = response.json();
		return data;
	} catch (error) {
		console.error("There was a problem while passing the incomes data:", error);
	}
}

export async function postSavingsData(
	enteredSavingsData: SavingsData,
	userToken: string | undefined,
) {
	if (!userToken) {
		console.error("Access token is missing or invalid.");
	}
	const headersToPass = {
		method: "POST",
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${userToken}`,
		},
		body: JSON.stringify(enteredSavingsData),
	};

	try {
		const response = await fetch("/api/budget/savings", headersToPass);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error("There was a problem while passing the savings data:", error);
	}
}

export async function getExpensesData(accessToken: string | undefined) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(
			`${baseUrl}/api/budget/expenses`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem in retrieving the expenses data:",
			error,
		);
	}
}

export async function getAllExpensesData(accessToken: string | undefined) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(
			`${baseUrl}/api/budget/allexpenses`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem in retrieving the expenses data:",
			error,
		);
	}
}

export async function getIncomesData(accessToken: string | undefined) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(
			`${baseUrl}/api/budget/incomes`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error("There was a problem in retrieving the incomes data:", error);
	}
}

export async function getAllIncomesData(accessToken: string | undefined) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(
			`${baseUrl}/api/budget/allincomes`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error("There was a problem in retrieving the incomes data:", error);
	}
}

export async function getSavingsData(accessToken: string | undefined) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(
			`${baseUrl}/api/budget/savings`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error("There was a problem in retrieving the savings data:", error);
	}
}

export async function getAllSavingsData(accessToken: string | undefined) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(
			`${baseUrl}/api/budget/allsavings`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error("There was a problem in retrieving the savings data:", error);
	}
}

export async function getExpenseById(
	id: number,
	accessToken: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};
	try {
		const response = await fetch(
			`${baseUrl}/api/budget/expenses/${id}`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem in retrieving the expenses data by its id:",
			error,
		);
	}
}

export async function getIncomeById(
	id: number,
	accessToken: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}
	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};
	try {
		const response = await fetch(
			`${baseUrl}/api/budget/incomes/${id}`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem in retrieving the expenses data by its id:",
			error,
		);
	}
}

export async function getSavingById(
	id: number,
	accessToken: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}
	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(
			`${baseUrl}/api/budget/savings/${id}`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem in retrieving the savings data by its id:",
			error,
		);
	}
}

export async function updateExpenseById(
	enteredExpensesData: ExpensesData,
	id: number,
	accessToken: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		method: "PUT",
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
		body: JSON.stringify(enteredExpensesData),
	};

	try {
		const response = await fetch(`/api/budget/expenses/${id}`, headersToPass);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem while updating the expenses data:",
			error,
		);
	}
}

export async function updateIncomeById(
	enteredIncomesData: IncomesData,
	id: number,
	accessToken: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		method: "PUT",
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
		body: JSON.stringify(enteredIncomesData),
	};

	try {
		const response = await fetch(`/api/budget/incomes/${id}`, headersToPass);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem while updating the incomes data:",
			error,
		);
	}
}

export async function updateSavingById(
	enteredSavingsData: SavingsData,
	id: number,
	accessToken: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		method: "PUT",
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
		body: JSON.stringify(enteredSavingsData),
	};

	try {
		const response = await fetch(`/api/budget/savings/${id}`, headersToPass);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem while updating the savings data:",
			error,
		);
	}
}

export async function deleteExpenseById(
	id: number,
	accessToken: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		method: "DELETE",
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(`/api/budget/expenses/${id}`, headersToPass);

		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem while deleting the expense data:",
			error,
		);
	}
}

export async function deleteIncomeById(
	id: number,
	accessToken: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		method: "DELETE",
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(`/api/budget/incomes/${id}`, headersToPass);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error("There was a problem while deleting the income data:", error);
	}
}

export async function deleteSavingById(
	id: number,
	accessToken: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		method: "DELETE",
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(`/api/budget/savings/${id}`, headersToPass);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error("There was a problem while deleting the saving data:", error);
	}
}

export async function getExpensesTrendPerYearAndCategory(
	accessToken: string | undefined,
	year: number | undefined,
	category: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(
			`${baseUrl}/api/budget/filteredexpenses?category=${category}&year=${year}`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem in retrieving the expenses data:",
			error,
		);
	}
}

export async function getExpensesTrendPerYearAndMonthGroupByCategory(
	accessToken: string | undefined,
	year: number | undefined,
	month: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(
			`${baseUrl}/api/budget/pietrendexpenses?year=${year}&month=${month}`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem in retrieving the expenses data:",
			error,
		);
	}
}

export async function getExpensesIncidence(
	accessToken: string | undefined,
	year: number | undefined,
	month: string | undefined,
	category: string | undefined,
) {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
	}

	const headersToPass = {
		headers: {
			"Content-type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
	};

	try {
		const response = await fetch(
			`${baseUrl}/api/budget/expensesincidences?year=${year}&month=${month}&category=${category}`,
			headersToPass,
		);
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data = await response.json();
		return data;
	} catch (error) {
		console.error(
			"There was a problem in retrieving the incidence data:",
			error,
		);
	}
}

// Retrieves user names for the budget forecasting filter using the signed-in session token.
export async function getBudgetForecastingUsers(
	accessToken: string | undefined,
): Promise<BudgetForecastingUser[] | undefined> {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
		return;
	}

	try {
		const response = await fetch(`${baseUrl}/api/budgetForecasting/user`, {
			headers: {
				"Content-type": "application/json",
				Authorization: `Bearer ${accessToken}`,
			},
		});
		if (!response.ok) {
			throw new Error("Network response was not ok");
		}
		const data: { users: BudgetForecastingUser[] } = await response.json();
		return data.users;
	} catch (error) {
		console.error(
			"There was a problem retrieving the forecasting users:",
			error,
		);
	}
}

// Retrieves filtered expenses, incomes, and savings for the selected users and period.
export async function getBudgetForecastingData(
	accessToken: string | undefined,
	filters: BudgetForecastingQuery,
): Promise<BudgetForecastingData | undefined> {
	// Check if the access token is available
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
		return;
	}

	try {
		// Build URL query parameters
		const queryParams = new URLSearchParams({
			users: JSON.stringify(filters.selectedUsers),
			year: String(filters.selectedYear),
			month: filters.selectedMonth,
		});

		// Send authenticated request to retrieve forecast data
		const response = await fetch(
			`${baseUrl}/api/budgetForecasting/filteredExpenseByUsersAndPeriod?${queryParams}`,
			{
				headers: {
					"Content-type": "application/json",
					Authorization: `Bearer ${accessToken}`,
				},
			},
		);
		// Handle unsuccessful HTTP responses
		if (!response.ok) {
			throw new Error(
				`Failed to retrieve budget forecasting data: ${response.status}`,
			);
		}
		// Return the retrieved forecasting data
		const forecastingData: BudgetForecastingData = await response.json();
		return forecastingData;
	} catch (error) {
		console.error("There was a problem retrieving the forecast data:", error);
	}
}

// Retrieves forecasted expense records associated with the signed-in user's token.
export async function getForecastedExpenses(
	accessToken: string | undefined,
): Promise<ForecastedExpenseData[] | undefined> {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
		return;
	}

	try {
		const response = await fetch(
			`${baseUrl}/api/budgetForecasting/forecastedExpenses`,
			{
				headers: {
					"Content-type": "application/json",
					Authorization: `Bearer ${accessToken}`,
				},
			},
		);
		if (!response.ok) {
			throw new Error(
				`Failed to retrieve forecasted expenses: ${response.status}`,
			);
		}

		const forecastedExpenses: ForecastedExpensesResponse =
			await response.json();
		return forecastedExpenses.forecastedExpensesData;
	} catch (error) {
		console.error("There was a problem retrieving forecasted expenses:", error);
	}
}

// Retrieves forecasted income records associated with the signed-in user's token.
export async function getForecastedIncomes(
	accessToken: string | undefined,
): Promise<ForecastedIncomeData[] | undefined> {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
		return;
	}

	try {
		const response = await fetch(
			`${baseUrl}/api/budgetForecasting/forecastedIncomes`,
			{
				headers: {
					"Content-type": "application/json",
					Authorization: `Bearer ${accessToken}`,
				},
			},
		);
		if (!response.ok) {
			throw new Error(
				`Failed to retrieve forecasted incomes: ${response.status}`,
			);
		}

		const forecastedIncomes: ForecastedIncomesResponse = await response.json();
		return forecastedIncomes.forecastedIncomesData;
	} catch (error) {
		console.error("There was a problem retrieving forecasted incomes:", error);
	}
}

// Creates a forecasted expense using the authenticated user's token.
export async function postForecastedExpenseData(
	accessToken: string | undefined,
	forecastedExpenseData: CreateForecastedExpenseInput,
): Promise<ForecastedExpensesResponse | undefined> {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
		return;
	}

	try {
		const response = await fetch(
			`${baseUrl}/api/budgetForecasting/forecastedExpenses`,
			{
				method: "POST",
				headers: {
					"Content-type": "application/json",
					Authorization: `Bearer ${accessToken}`,
				},
				body: JSON.stringify(forecastedExpenseData),
			},
		);
		if (!response.ok) {
			throw new Error(`Failed to create forecasted expense: ${response.status}`);
		}
		return (await response.json()) as ForecastedExpensesResponse;
	} catch (error) {
		console.error("There was a problem creating the forecasted expense:", error);
	}
}

// Updates an existing forecasted expense through the authenticated API.
export async function updateForecastedExpenseById(
	forecastedExpenseData: CreateForecastedExpenseInput,
	forecastedExpenseId: number,
	accessToken: string | undefined,
): Promise<ForecastedExpensesResponse | undefined> {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
		return;
	}

	try {
		const response = await fetch(
			`${baseUrl}/api/budgetForecasting/forecastedExpenses/${forecastedExpenseId}`,
			{
				method: "PUT",
				headers: {
					"Content-type": "application/json",
					Authorization: `Bearer ${accessToken}`,
				},
				body: JSON.stringify(forecastedExpenseData),
			},
		);
		if (!response.ok) {
			throw new Error(`Failed to update forecasted expense: ${response.status}`);
		}
		return (await response.json()) as ForecastedExpensesResponse;
	} catch (error) {
		console.error("There was a problem updating the forecasted expense:", error);
	}
}

// Updates an existing forecasted income through the authenticated API.
export async function updateForecastedIncomeById(
	forecastedIncomeData: CreateForecastedIncomeInput,
	forecastedIncomeId: number,
	accessToken: string | undefined,
): Promise<ForecastedIncomesResponse | undefined> {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
		return;
	}

	try {
		const response = await fetch(
			`${baseUrl}/api/budgetForecasting/forecastedIncomes/${forecastedIncomeId}`,
			{
				method: "PUT",
				headers: {
					"Content-type": "application/json",
					Authorization: `Bearer ${accessToken}`,
				},
				body: JSON.stringify(forecastedIncomeData),
			},
		);
		if (!response.ok) {
			throw new Error(`Failed to update forecasted income: ${response.status}`);
		}
		return (await response.json()) as ForecastedIncomesResponse;
	} catch (error) {
		console.error("There was a problem updating the forecasted income:", error);
	}
}

// Deletes a forecasted expense by ID through the authenticated API.
export async function deleteForecastedExpenseById(
	forecastedExpenseId: number,
	accessToken: string | undefined,
): Promise<{ message: string } | undefined> {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
		return;
	}

	try {
		const response = await fetch(
			`${baseUrl}/api/budgetForecasting/forecastedExpenses/${forecastedExpenseId}`,
			{
				method: "DELETE",
				headers: {
					"Content-type": "application/json",
					Authorization: `Bearer ${accessToken}`,
				},
			},
		);
		if (!response.ok) {
			throw new Error(`Failed to delete forecasted expense: ${response.status}`);
		}
		return (await response.json()) as { message: string };
	} catch (error) {
		console.error("There was a problem deleting the forecasted expense:", error);
	}
}

// Deletes a forecasted income by ID through the authenticated API.
export async function deleteForecastedIncomeById(
	forecastedIncomeId: number,
	accessToken: string | undefined,
): Promise<{ message: string } | undefined> {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
		return;
	}

	try {
		const response = await fetch(
			`${baseUrl}/api/budgetForecasting/forecastedIncomes/${forecastedIncomeId}`,
			{
				method: "DELETE",
				headers: {
					"Content-type": "application/json",
					Authorization: `Bearer ${accessToken}`,
				},
			},
		);
		if (!response.ok) {
			throw new Error(`Failed to delete forecasted income: ${response.status}`);
		}
		return (await response.json()) as { message: string };
	} catch (error) {
		console.error("There was a problem deleting the forecasted income:", error);
	}
}

// Creates a forecasted income using the authenticated user's token.
export async function postForecastedIncomeData(
	accessToken: string | undefined,
	forecastedIncomeData: CreateForecastedIncomeInput,
): Promise<ForecastedIncomesResponse | undefined> {
	if (!accessToken) {
		console.error("Access token is missing or invalid.");
		return;
	}

	try {
		const response = await fetch(
			`${baseUrl}/api/budgetForecasting/forecastedIncomes`,
			{
				method: "POST",
				headers: {
					"Content-type": "application/json",
					Authorization: `Bearer ${accessToken}`,
				},
				body: JSON.stringify(forecastedIncomeData),
			},
		);
		if (!response.ok) {
			throw new Error(`Failed to create forecasted income: ${response.status}`);
		}
		return (await response.json()) as ForecastedIncomesResponse;
	} catch (error) {
		console.error("There was a problem creating the forecasted income:", error);
	}
}
