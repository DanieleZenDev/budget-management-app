import verifyToken from "@/pages/middlewares/verifyUserToken";
import { ForecastedExpensesResponse } from "@/types";
import { PrismaClient } from "@prisma/client";
import { NextApiRequest, NextApiResponse } from "next";

const prisma = new PrismaClient();

// Returns forecasted expense records that belong to the authenticated user.
async function handler(
	req: NextApiRequest,
	res: NextApiResponse<ForecastedExpensesResponse>,
) {
	if (req.method !== "GET") {
		return res.status(405).json({ message: "Method not allowed" });
	}

	// Use the authenticated token identity to restrict the returned records.
	const userId = req.userId.id;

	try {
		const forecastedExpenses = await prisma.forecastedExpenses.findMany({
			where: { for_userId: userId },
			orderBy: { id: "desc" },
		});

		// Convert database decimal values to numbers for the JSON response.
		const forecastedExpensesData = forecastedExpenses.map((forecastedExpense) => ({
			...forecastedExpense,
			for_import: Number(forecastedExpense.for_import),
		}));

		return res.status(200).json({
			message: "Forecasted expenses retrieved correctly",
			forecastedExpensesData,
		});
	} catch (error) {
		console.error("Error retrieving forecasted expenses:", error);
		return res.status(500).json({
			message: "Could not retrieve forecasted expenses",
		});
	}
}

export default verifyToken(handler);
