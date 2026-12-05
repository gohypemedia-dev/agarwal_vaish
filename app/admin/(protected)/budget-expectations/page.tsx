import { requireAdminPage } from "@/lib/server/auth";
import BudgetExpectationsManager from "@/components/admin/budget/BudgetExpectationsManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Union Budget Expectations | AVVS Haryana Admin",
};

export default async function AdminBudgetExpectationsPage() {
  await requireAdminPage();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <BudgetExpectationsManager />
    </div>
  );
}
