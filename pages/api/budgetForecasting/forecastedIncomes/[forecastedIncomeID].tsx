import verifyToken from "@/pages/middlewares/verifyUserToken";
import {
	CreateForecastedIncomeInput,
	ForecastedIncomesResponse,
} from "@/types";
import { PrismaClient } from "@prisma/client";
import { NextApiRequest, NextApiResponse } from "next";

const prisma = new PrismaClient();

// Updates or deletes a forecasted income only when it belongs to the authenticated user.
async function handler(
	req: NextApiRequest,
	res: NextApiResponse<ForecastedIncomesResponse>,
) {
	if (req.method !== "PUT" && req.method !== "DELETE") {
		return res.status(405).json({ message: "Method not allowed" });
	}

	// Validate the record ID and authenticated user token before the operation.
	const { forecastedIncomeID } = req.query;
	const forecastedIncomeId = Number(forecastedIncomeID);
	const userId = req.userId.id;
	if (
		typeof forecastedIncomeID !== "string" ||
		!Number.isInteger(forecastedIncomeId) ||
		forecastedIncomeId <= 0
	) {
		return res.status(400).json({ message: "Invalid forecasted income ID" });
	}
	if (!userId) {
		return res.status(401).json({ message: "User token is missing" });
	}

	if (req.method === "DELETE") {
		try {
			// Delete only a forecasted income owned by the authenticated user.
			const deleteResult = await prisma.forecastedIncomes.deleteMany({
				where: {
					id: forecastedIncomeId,
					for_userId: userId,
				},
			});

			if (deleteResult.count === 0) {
				return res.status(404).json({ message: "Forecasted income not found" });
			}

			return res.status(200).json({
				message: "Forecasted income deleted correctly",
			});
		} catch (error) {
			console.error("Error deleting forecasted income:", error);
			return res.status(500).json({
				message: "Could not delete forecasted income",
			});
		}
	}

	// Validate the editable income fields before updating the database record.
	const requestBody =
		typeof req.body === "object" && req.body !== null ? req.body : {};
	const {
		for_income,
		for_category,
		for_import,
		for_user,
		for_year,
		for_month,
	} = requestBody;
	const importAmount = Number(for_import);
	const forecastYear = Number(for_year);
	if (
		typeof for_income !== "string" ||
		!for_income.trim() ||
		typeof for_category !== "string" ||
		!for_category.trim() ||
		for_import === "" ||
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
		// Update only a forecasted income that belongs to the authenticated user.
		const updateResult = await prisma.forecastedIncomes.updateMany({
			where: {
				id: forecastedIncomeId,
				for_userId: userId,
			},
			data: {
				for_income: for_income.trim(),
				for_category: for_category.trim(),
				for_import: importAmount,
				for_user: for_user.trim(),
				for_year: forecastYear,
				for_month: for_month.trim(),
			},
		});

		if (updateResult.count === 0) {
			return res.status(404).json({ message: "Forecasted income not found" });
		}

		// Return the updated record with its decimal amount converted for JSON.
		const updatedForecastedIncome = await prisma.forecastedIncomes.findUnique({
			where: { id: forecastedIncomeId },
		});
		if (!updatedForecastedIncome) {
			return res.status(404).json({ message: "Forecasted income not found" });
		}

		return res.status(200).json({
			message: "Forecasted income updated correctly",
			forecastedIncomeData: {
				...updatedForecastedIncome,
				for_import: Number(updatedForecastedIncome.for_import),
			},
		});
	} catch (error) {
		console.error("Error updating forecasted income:", error);
		return res.status(500).json({
			message: "Could not update forecasted income",
		});
	}
}

export default verifyToken(handler);
