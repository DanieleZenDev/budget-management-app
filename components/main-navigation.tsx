import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

const MainNavigation = () => {
	const { data: session, status } = useSession();
	if (status === "loading") {
		return <p>Loading...</p>;
	}

	return (
		<header>
			<nav>
				<ul className="flex justify-between p-12 gap-8">
					<li>
						<Link href="/">Home Page</Link>
					</li>
					<li>
						<Link href="/expenses">Expenses</Link>
					</li>
					<li>
						<Link href="/incomes">Incomes</Link>
					</li>
					<li>
						<Link href="/savings">Savings</Link>
					</li>
					<li>
						<Link href="/expensesTrend">Expenses Trend</Link>
					</li>
					<li>
						<Link href="/budgetForecasting">Budget Forecasting</Link>
					</li>
					{session && (
						<div>
							Signed in as {session?.user?.name} <br />
							<button onClick={() => signOut()}>Sign out</button>
						</div>
					)}
					{!session && (
						<li>
							<Link href="/auth">Log in/ Sign up</Link>
						</li>
					)}
				</ul>
			</nav>
		</header>
	);
};

export default MainNavigation;
