import verifyToken from "@/pages/middlewares/verifyUserToken";
import {
	CreateForecastedExpenseInput,
	ForecastedExpensesResponse,
} from "@/types";
import { PrismaClient } from "@prisma/client";
import { NextApiRequest, NextApiResponse } from "next";

const prisma = new PrismaClient();

// Updates or deletes a forecasted expense only when it belongs to the authenticated user.
async function handler(
	req: NextApiRequest,
	res: NextApiResponse<ForecastedExpensesResponse>,
) {
	if (req.method !== "PUT" && req.method !== "DELETE") {
		return res.status(405).json({ message: "Method not allowed" });
	}

	// Validate the record ID and authenticated user token before the operation.
	const { forecastedExpenseID } = req.query;
	const forecastedExpenseId = Number(forecastedExpenseID);
	const userId = req.userId.id;
	if (
		typeof forecastedExpenseID !== "string" ||
		!Number.isInteger(forecastedExpenseId) ||
		forecastedExpenseId <= 0
	) {
		return res.status(400).json({ message: "Invalid forecasted expense ID" });
	}
	if (!userId) {
		return res.status(401).json({ message: "User token is missing" });
	}

	if (req.method === "DELETE") {
		try {
			// Delete only a forecast that belongs to the authenticated user.
			const deleteResult = await prisma.forecastedExpenses.deleteMany({
				where: {
					id: forecastedExpenseId,
					for_userId: userId,
				},
			});

			if (deleteResult.count === 0) {
				return res.status(404).json({ message: "Forecasted expense not found" });
			}

			return res.status(200).json({
				message: "Forecasted expense deleted correctly",
			});
		} catch (error) {
			console.error("Error deleting forecasted expense:", error);
			return res.status(500).json({
				message: "Could not delete forecasted expense",
			});
		}
	}

	// The method guard leaves PUT as the only remaining supported request here.
	// Ensure the request contains all editable forecast fields in the expected format.
	const requestBody =
		typeof req.body === "object" && req.body !== null ? req.body : {};
	const {
		for_expense,
		for_category,
		for_import,
		for_user,
		for_year,
		for_month,
	} = requestBody;
	const importAmount = Number(for_import);
	const forecastYear = Number(for_year);
	if (
		typeof for_expense !== "string" ||
		!for_expense.trim() ||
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
		return res.status(400).json({ message: "Invalid forecasted expense data" });
	}

	try {
		// Update only a row owned by the authenticated user.
		const updateResult = await prisma.forecastedExpenses.updateMany({
			where: {
				id: forecastedExpenseId,
				for_userId: userId,
			},
			data: {
				for_expense: for_expense.trim(),
				for_category: for_category.trim(),
				for_import: importAmount,
				for_user: for_user.trim(),
				for_year: forecastYear,
				for_month: for_month.trim(),
			},
		});

		if (updateResult.count === 0) {
			return res.status(404).json({ message: "Forecasted expense not found" });
		}

		// Return the updated record with its decimal amount converted for JSON.
		const updatedForecastedExpense =
			await prisma.forecastedExpenses.findUnique({
				where: { id: forecastedExpenseId },
			});
		if (!updatedForecastedExpense) {
			return res.status(404).json({ message: "Forecasted expense not found" });
		}

		return res.status(200).json({
			message: "Forecasted expense updated correctly",
			forecastedExpenseData: {
				...updatedForecastedExpense,
				for_import: Number(updatedForecastedExpense.for_import),
			},
		});
	} catch (error) {
		console.error("Error updating forecasted expense:", error);
		return res.status(500).json({
			message: "Could not update forecasted expense",
		});
	}
	return res.status(405).json({ message: "Method not allowed" });
}

export default verifyToken(handler);
