"use client";

import { DepartmentForm } from "@/components/admin/DepartmentForm";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { FormPage } from "@/components/forms/FormPage";
import { useFeature } from "@/hooks/useFeatures";

function NewDepartment() {
  const teamsV2 = useFeature("teamsV2");
  return (
    <FormPage
      backHref="/admin/departments"
      backLabel={teamsV2 ? "Teams" : "Departments"}
      title={teamsV2 ? "New team" : "New department"}
    >
      {teamsV2 ? (
        <p className="font-mono text-sm leading-6 text-zinc-500">
          The community&apos;s teams are fixed by the operating plan, so new ones are not added
          here.
        </p>
      ) : (
        <DepartmentForm cancelHref="/admin/departments" />
      )}
    </FormPage>
  );
}

export default function NewDepartmentPage() {
  return (
    <RouteGuard permission="admin.panel.access">
      <NewDepartment />
    </RouteGuard>
  );
}
