"use client";

import { useParams } from "next/navigation";
import { DepartmentForm } from "@/components/admin/DepartmentForm";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { FormPage } from "@/components/forms/FormPage";
import { Skeleton } from "@/components/ui/skeleton";
import { useDepartments } from "@/hooks/useDepartments";
import { useFeature } from "@/hooks/useFeatures";

function EditDepartment() {
  const { slug } = useParams<{ slug: string }>();
  const teamsV2 = useFeature("teamsV2");
  const { data: departments, isLoading } = useDepartments();
  const department = departments?.find((d) => d.slug === slug);
  const backHref = teamsV2 ? `/admin/departments/${slug}` : "/admin/departments";

  return (
    <FormPage
      backHref={backHref}
      backLabel={teamsV2 ? (department?.name ?? "Team") : "Departments"}
      title={teamsV2 ? "Edit team" : "Edit department"}
    >
      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-none" />
      ) : department ? (
        <DepartmentForm key={department.id} department={department} cancelHref={backHref} />
      ) : (
        <p className="font-mono text-sm text-red-600">
          This {teamsV2 ? "team" : "department"} could not be found.
        </p>
      )}
    </FormPage>
  );
}

export default function EditDepartmentPage() {
  return (
    <RouteGuard permission="admin.panel.access">
      <EditDepartment />
    </RouteGuard>
  );
}
