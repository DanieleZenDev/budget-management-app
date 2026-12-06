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
		//retrieve users from User table
		const users = await prisma.user.findMany({
			where: {
				Name: { not: null },
			},
			select: { Name: true },
			orderBy: { Name: "asc" },
		});

		// Extract names, trim whitespace and remove empty values
		const userNames = users
			.map((user) => user.Name?.trim())
			.filter((name): name is string => Boolean(name));

		// Remove duplicate names
		const uniqueNames = [...new Set(userNames)];

		// Convert names into objects
		const distinctUsers = uniqueNames.map((Name) => ({ Name }));

		return res.status(200).json({ users: distinctUsers });
	} catch (error) {
		console.error("Error retrieving forecasting users:", error);
		return res.status(500).json({ message: "Could not retrieve users" });
	}
}

export default verifyToken(handler);
