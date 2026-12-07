import { Prisma } from "@prisma/client";

export interface HashedPassword {
	enteredPassword: string;
	hashedPassword: string;
}
export interface UserData {
	Email: string;
	Password: string;
	Name: string | null;
	UserId?: number | null;
}

export interface CustomUser {
	id: number;
	Email: string;
	Password: string;
}

export interface ExpensesData {
	id?: number;
	Category: string;
	Expense: string;
	Import: Prisma.Decimal | number;
	Month: string;
	Year: number;
	User: string;
	UserId?: string | null;
}

export interface IncomesData {
	id?: number;
	Category: string;
	Income: string;
	Import: Prisma.Decimal | number;
	Month: string;
	Year: number;
	User: string;
}

export interface SavingsData {
	id?: number;
	Category: string;
	Saving: string;
	Import: Prisma.Decimal | number;
	Month: string;
	Year: number;
	User: string;
}

export interface BudgetFormData {
	dataEntryType: string;
	category: string;
	operationType: string;
	importAmount: string;
	formTitle: string;
	dynamicId?: number;
	selectedExpenseById?: ExpensesData;
	selectedincomesById?: IncomesData;
	selectedSavingsById?: SavingsData;
}

export interface BudgetPanelData {
	budgetCategory: string;
	user: string;
	budgetImport: Prisma.Decimal | number;
	budgetOperation: string;
}

// Adds the database record ID to forecast summary fields for edit and delete actions.
export interface ForecastedBudgetPanelData extends BudgetPanelData {
	id: number;
	forecastYear: number;
	forecastMonth: string;
}

// Supplies the forecast record fields and forecast kind to its reusable card.
export interface BudgetForecastingCardProps extends BudgetPanelData {
	id: number;
	forecastType: BudgetForecastingFormType;
	forecastYear: number;
	forecastMonth: string;
	onForecastChanged: () => void;
}

// Shares the available user names returned by the budget forecasting endpoint.
export interface BudgetForecastingUser {
	Name: string;
}

// Describes the selected user or users and period sent to the forecast view.
export interface BudgetForecastingFilters {
	selectedUsers: string | string[];
	selectedYear: number;
	selectedMonth: string;
}

// Defines the filter state and loading callbacks used by the user and period selector.
export interface FilterByUserAndPeriodProps {
	users: BudgetForecastingUser[];
	selectedUsers: string[];
	selectedYear: number;
	selectedMonth: string;
	onUsersChange: (selectedUsers: string[]) => void;
	onYearChange: (selectedYear: number) => void;
	onMonthChange: (selectedMonth: string) => void;
}

// Defines the filters required to retrieve budget records for selected users and period.
export interface BudgetForecastingQuery extends BudgetForecastingFilters {}

// Groups the matching expense, income, and saving records returned by the forecasting API.
export interface BudgetForecastingData {
	message: string;
	expensesData: ExpensesData[];
	incomesData: IncomesData[];
	savingsData: SavingsData[];
}

// Defines the display fields prepared by BudgetForecasting for the summary cards.
export interface BudgetSummaryRecord {
	description?: string | null;
	category?: string | null;
	importAmount?: number | null;
	user?: string | null;
}

// Supplies one prepared record to the card's reusable row renderer.
export interface BudgetSummaryRecordProps {
	record: BudgetSummaryRecord;
}

// Supplies prepared expense and income records to the presentational summary card.
export interface BudgetSummaryCardProps {
	expenseRecords: BudgetSummaryRecord[];
	incomeRecords: BudgetSummaryRecord[];
}

// Represents a forecasted expense returned by the authenticated forecasting API.
export interface ForecastedExpenseData {
	id: number;
	for_expense: string;
	for_category: string;
	for_import: number;
	for_user: string;
	for_year: number;
	for_month: string;
	for_userId: string | null;
}

// Defines the response structure returned when forecasted expenses are retrieved.
export interface ForecastedExpensesResponse {
	message: string;
	forecastedExpensesData?: ForecastedExpenseData[];
	forecastedExpenseData?: ForecastedExpenseData;
}

// Contains the user-editable fields required to create a forecasted expense.
export type CreateForecastedExpenseInput = Omit<
	ForecastedExpenseData,
	"id" | "for_userId"
>;

// Represents a forecasted income returned by the authenticated forecasting API.
export interface ForecastedIncomeData {
	id: number;
	for_income: string;
	for_category: string;
	for_import: number;
	for_user: string;
	for_year: number;
	for_month: string;
	for_userId: string | null;
}

// Defines the response structure returned when forecasted incomes are retrieved.
export interface ForecastedIncomesResponse {
	message: string;
	forecastedIncomesData?: ForecastedIncomeData[];
	forecastedIncomeData?: ForecastedIncomeData;
}

// Contains the user-editable fields required to create a forecasted income.
export type CreateForecastedIncomeInput = Omit<
	ForecastedIncomeData,
	"id" | "for_userId"
>;

// Selects which forecast type the reusable budget forecasting form displays.
export type BudgetForecastingFormType = "expense" | "income";

// Provides the selected filters and close action to the dynamic forecast form.
export interface BudgetForecastingFormProps extends BudgetForecastingFilters {
	formType: BudgetForecastingFormType;
	onClose: () => void;
	onForecastSaved: () => void;
}
