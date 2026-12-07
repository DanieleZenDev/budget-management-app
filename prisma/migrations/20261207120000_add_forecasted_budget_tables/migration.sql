-- Create forecasted expense records with the same user token relation as existing budget tables.
CREATE TABLE "ForecastedExpenses" (
    "id" SERIAL NOT NULL,
    "for_expense" TEXT NOT NULL,
    "for_category" TEXT NOT NULL,
    "for_import" DECIMAL(10,2) NOT NULL,
    "for_user" TEXT NOT NULL,
    "for_year" INTEGER NOT NULL,
    "for_month" TEXT NOT NULL,
    "for_userId" TEXT,
    CONSTRAINT "ForecastedExpenses_pkey" PRIMARY KEY ("id")
);

-- Create forecasted income records with the same user token relation as existing budget tables.
CREATE TABLE "ForecastedIncomes" (
    "id" SERIAL NOT NULL,
    "for_income" TEXT NOT NULL,
    "for_category" TEXT NOT NULL,
    "for_import" DECIMAL(10,2) NOT NULL,
    "for_user" TEXT NOT NULL,
    "for_year" INTEGER NOT NULL,
    "for_month" TEXT NOT NULL,
    "for_userId" TEXT,
    CONSTRAINT "ForecastedIncomes_pkey" PRIMARY KEY ("id")
);

-- Link forecast rows to the user's stable token and clear the relation if that user is deleted.
ALTER TABLE "ForecastedExpenses"
ADD CONSTRAINT "ForecastedExpenses_for_userId_fkey"
FOREIGN KEY ("for_userId") REFERENCES "User"("UserID") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ForecastedIncomes"
ADD CONSTRAINT "ForecastedIncomes_for_userId_fkey"
FOREIGN KEY ("for_userId") REFERENCES "User"("UserID") ON DELETE SET NULL ON UPDATE CASCADE;
