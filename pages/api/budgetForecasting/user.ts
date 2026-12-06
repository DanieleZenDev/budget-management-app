import verifyToken from "@/pages/middlewares/verifyUserToken";
import { PrismaClient } from "@prisma/client";
import { NextApiRequest, NextApiResponse } from "next";

const prisma = new PrismaClient();

// Returns the distinct, non-empty user names available for budget forecasting.
async function handler(req: NextApiRequest, res: NextApiResponse) {
	if (req.method !== "GET") {
		return res.status(405).json({ message: "Method not allowed" });
	}

	try {
		const userId = req.userId.id;

		// Retrieve distinct users from all financial tables
		const [expenses, incomes, savings] = await Promise.all([
			prisma.expenses.findMany({
				where: { UserId: userId },
				select: { User: true },
				distinct: ["User"],
			}),

			prisma.incomes.findMany({
				where: { UserId: userId },
				select: { User: true },
				distinct: ["User"],
			}),

			prisma.savings.findMany({
				where: { UserId: userId },
				select: { User: true },
				distinct: ["User"],
			}),
		]);

		// Combine users from all tables
		const allUsers = [
			...expenses.map(({ User }) => User),
			...incomes.map(({ User }) => User),
			...savings.map(({ User }) => User),
		];

		// Remove empty names and duplicates
		const uniqueUsers = [
			...new Set(
				allUsers
					.map((name) => name?.trim())
					.filter((name): name is string => Boolean(name)),
			),
		];

		// Format and sort users
		const distinctUsers = uniqueUsers
			.sort((a, b) => a.localeCompare(b))
			.map((Name) => ({ Name }));

		return res.status(200).json({ users: distinctUsers });
	} catch (error) {
		console.error("Error retrieving forecasting users:", error);
		return res.status(500).json({ message: "Could not retrieve users" });
	}
}

export default verifyToken(handler);
