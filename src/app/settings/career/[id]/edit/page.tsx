"use client";

import { useParams } from "next/navigation";
import { FormPage } from "@/components/forms/FormPage";
import { CareerProgressionForm } from "@/components/settings/CareerProgressionForm";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyCareerProgressions } from "@/hooks/useCareerProgressions";

export default function EditCareerEntryPage() {
  const { id } = useParams<{ id: string }>();
  const { data: progressions, isLoading } = useMyCareerProgressions();
  const entry = progressions?.find((item) => String(item.id) === id);

  return (
    <FormPage
      backHref="/settings/career"
      backLabel="Career"
      title="Edit entry"
      description="Saving sends this entry back for review."
    >
      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-none" />
      ) : entry ? (
        <CareerProgressionForm key={entry.id} editing={entry} />
      ) : (
        <p className="font-mono text-sm text-red-600">This entry could not be found.</p>
      )}
    </FormPage>
  );
}
