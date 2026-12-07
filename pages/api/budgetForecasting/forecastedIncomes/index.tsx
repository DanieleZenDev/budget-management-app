import verifyToken from "@/pages/middlewares/verifyUserToken";
import { ForecastedIncomesResponse } from "@/types";
import { PrismaClient } from "@prisma/client";
import { NextApiRequest, NextApiResponse } from "next";

const prisma = new PrismaClient();

// Returns forecasted income records that belong to the authenticated user.
async function handler(
	req: NextApiRequest,
	res: NextApiResponse<ForecastedIncomesResponse>,
) {
	if (req.method !== "GET" && req.method !== "POST") {
		return res.status(405).json({ message: "Method not allowed" });
	}

	// Use the authenticated token identity to restrict the returned records.
	const userId = req.userId.id;
	if (!userId) {
		return res.status(401).json({ message: "User token is missing" });
	}

	if (req.method === "POST") {
		// Validate all required income fields before inserting the forecast.
		const requestBody =
			typeof req.body === "object" && req.body !== null ? req.body : {};
		const { for_income, for_category, for_import, for_user, for_year, for_month } =
			requestBody;
		const importAmount = Number(for_import);
		const forecastYear = Number(for_year);
		if (
			typeof for_income !== "string" ||
			!for_income.trim() ||
			typeof for_category !== "string" ||
			!for_category.trim() ||
			!Number.isFinite(importAmount) ||
			importAmount < 0 ||
			typeof for_user !== "string" ||
			!for_user.trim() ||
			!Number.isInteger(forecastYear) ||
			typeof for_month !== "string" ||
			!for_month.trim()
		) {
			return res.status(400).json({ message: "Invalid forecasted income data" });
		}

		try {
			// Confirm the token maps to a valid database user before creating the row.
			const authenticatedUser = await prisma.user.findUnique({
				where: { UserID: userId },
				select: { UserID: true },
			});
			if (!authenticatedUser) {
				return res.status(401).json({ message: "Authenticated user was not found" });
			}

			// Save the forecast with its owner ID taken only from the verified token.
			const forecastedIncome = await prisma.forecastedIncomes.create({
				data: {
					for_income: for_income.trim(),
					for_category: for_category.trim(),
					for_import: importAmount,
					for_user: for_user.trim(),
					for_year: forecastYear,
					for_month: for_month.trim(),
					for_userId: authenticatedUser.UserID,
				},
			});

			return res.status(201).json({
				message: "Forecasted income created correctly",
				forecastedIncomeData: {
					...forecastedIncome,
					for_import: Number(forecastedIncome.for_import),
				},
			});
		} catch (error) {
			console.error("Error creating forecasted income:", error);
			return res.status(500).json({
				message: "Could not create forecasted income",
			});
		}
	}

	if (req.method === "GET") {
		try {
			const forecastedIncomes = await prisma.forecastedIncomes.findMany({
				where: { for_userId: userId },
				orderBy: { id: "desc" },
			});

			// Convert database decimal values to numbers for the JSON response.
			const forecastedIncomesData = forecastedIncomes.map(
				(forecastedIncome) => ({
					...forecastedIncome,
					for_import: Number(forecastedIncome.for_import),
				}),
			);

			return res.status(200).json({
				message: "Forecasted incomes retrieved correctly",
				forecastedIncomesData,
			});
		} catch (error) {
			console.error("Error retrieving forecasted incomes:", error);
			return res.status(500).json({
				message: "Could not retrieve forecasted incomes",
			});
		}
	}

	return res.status(405).json({ message: "Method not allowed" });
}

export default verifyToken(handler);
