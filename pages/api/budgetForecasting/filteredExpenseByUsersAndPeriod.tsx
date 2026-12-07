import verifyToken from "@/pages/middlewares/verifyUserToken";
import { BudgetForecastingData } from "@/types";
import { PrismaClient } from "@prisma/client";
import { NextApiRequest, NextApiResponse } from "next";

const prisma = new PrismaClient();

// Retrieves budget records matching the selected user names, year, and month.
async function handler(
	req: NextApiRequest,
	res: NextApiResponse<BudgetForecastingData | { message: string }>,
) {
	if (req.method !== "GET") {
		return res.status(405).json({ message: "Method not allowed" });
	}

	const userId = req.userId.id;

	// Validate the selected names and period before querying the database.
	const { users, year, month } = req.query;

	const hasInvalidParams =
		typeof users !== "string" ||
		typeof year !== "string" ||
		typeof month !== "string";

	if (hasInvalidParams) {
		return res.status(400).json({
			message: "Users, year, and month are required",
		});
	}

	// Parse and validate the selected users.
	// JSON.parse converts the incoming JSON string into a JavaScript value.
	let selectedUsers: string[];

	try {
		const parsedUsers: unknown = JSON.parse(users);

		// Accept a single non-empty user name and convert it into an array.
		if (typeof parsedUsers === "string" && parsedUsers.trim().length > 0) {
			selectedUsers = [parsedUsers];
		}
		// Accept an array only if it contains non-empty strings exclusively.
		else if (
			Array.isArray(parsedUsers) &&
			parsedUsers.length > 0 &&
			parsedUsers.every(
				(userName): userName is string =>
					typeof userName === "string" && userName.trim().length > 0,
			)
		) {
			selectedUsers = parsedUsers;
		} else {
			// Reject values that are neither a valid name nor a valid list of names.
			return res.status(400).json({
				message: "Users must be a name or list of names",
			});
		}
	} catch {
		// Handle invalid JSON syntax.
		return res.status(400).json({
			message: "Users must be valid JSON",
		});
	}

	// Normalize user names by removing surrounding spaces and duplicate entries.
	// Set ensures that each user name appears only once.
	const normalizedUsers = Array.from(
		new Set(selectedUsers.map((userName) => userName.trim())),
	);

	// Convert the selected year from string to number.
	const selectedYear = Number(year);

	// Validate the selected users and reference period.
	// Reject the request if no users are available, the year is not an integer,
	// or the month is empty or contains only whitespace.
	if (
		normalizedUsers.length === 0 ||
		!Number.isInteger(selectedYear) ||
		!month.trim()
	) {
		return res.status(400).json({
			message: "A valid user and period are required",
		});
	}

	try {
		// Fetch matching records from all three budget tables in parallel.
		// Each query filters records by the authenticated user, selected users,
		// and reference period (year and month).
		const [expenses, incomes, savings] = await Promise.all([
			// Retrieve matching expenses.
			prisma.expenses.findMany({
				where: {
					UserId: userId,
					User: { in: normalizedUsers },
					Year: selectedYear,
					Month: month,
				},
				orderBy: { id: "desc" },
			}),

			// Retrieve matching incomes.
			prisma.incomes.findMany({
				where: {
					UserId: userId,
					User: { in: normalizedUsers },
					Year: selectedYear,
					Month: month,
				},
				orderBy: { id: "desc" },
			}),

			// Retrieve matching savings.
			prisma.savings.findMany({
				where: {
					UserId: userId,
					User: { in: normalizedUsers },
					Year: selectedYear,
					Month: month,
				},
				orderBy: { id: "desc" },
			}),
		]);

		// Convert database decimal amounts to numbers for JSON responses.
		return res.status(200).json({
			message: "Budget forecasting data retrieved correctly",
			expensesData: expenses.map((expense) => ({
				...expense,
				Import: Number(expense.Import),
			})),
			incomesData: incomes.map((income) => ({
				...income,
				Import: Number(income.Import),
			})),
			savingsData: savings.map((saving) => ({
				...saving,
				Import: Number(saving.Import),
			})),
		});
	} catch (error) {
		console.error("Error retrieving filtered budget forecasting data:", error);
		return res.status(500).json({ message: "Could not retrieve budget data" });
	}
}

export default verifyToken(handler);
