import { FormPage } from "@/components/forms/FormPage";
import { CareerProgressionForm } from "@/components/settings/CareerProgressionForm";

export default function NewCareerEntryPage() {
  return (
    <FormPage
      backHref="/settings/career"
      backLabel="Career"
      title="Add an entry"
      description="A role you've held in the community. It shows on your public profile after review."
    >
      <CareerProgressionForm />
    </FormPage>
  );
}
