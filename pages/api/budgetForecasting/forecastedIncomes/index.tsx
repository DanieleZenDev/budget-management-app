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
	if (req.method !== "GET") {
		return res.status(405).json({ message: "Method not allowed" });
	}

	// Use the authenticated token identity to restrict the returned records.
	const userId = req.userId.id;

	try {
		const forecastedIncomes = await prisma.forecastedIncomes.findMany({
			where: { for_userId: userId },
			orderBy: { id: "desc" },
		});

		// Convert database decimal values to numbers for the JSON response.
		const forecastedIncomesData = forecastedIncomes.map((forecastedIncome) => ({
			...forecastedIncome,
			for_import: Number(forecastedIncome.for_import),
		}));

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

export default verifyToken(handler);
