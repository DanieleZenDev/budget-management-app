import FilterByUserAndPeriod from "@/components/filterByUserAndPeriod";
import { GetSessionParams, getSession } from "next-auth/react";

// Provides the budget forecasting page with its user and period filters.
export default function BudgetForecastingPage() {
	return <FilterByUserAndPeriod />;
}

export async function getServerSideProps(
	context: GetSessionParams | undefined,
) {
	const session = await getSession(context);

	//Redirect to home if not logged in (optional - you can also allow public access)
	if (!session) {
		return {
			redirect: {
				destination: "/auth",
				permanent: false,
			},
		};
	}

	return {
		props: {},
	};
}
