import { EducationInput, type Education } from "@shared/index";
import { TextField, TextareaField, type AnyForm } from "../form/FormField";
import { MonthYearField } from "../form/MonthYearField";
import type { CollectionConfig } from "../list/types";
import { dateRange } from "./format";

function EducationFormBody({ form }: { form: AnyForm; item: Education | null }) {
  return (
    <>
      <TextField form={form} name="degree" label="Degree" required maxLength={100} />
      <TextField form={form} name="school" label="School" required maxLength={100} />
      <TextField form={form} name="location" label="Location" />
      <MonthYearField form={form} name="startDate" label="Start" />
      <MonthYearField form={form} name="endDate" label="End" />
      <TextareaField form={form} name="description" label="Description" rows={4} />
    </>
  );
}

export const educationConfig: CollectionConfig<Education, EducationInput> = {
  collection: "education",
  title: "Education",
  singular: "education",
  schema: EducationInput,
  knownFields: ["degree", "school", "location", "startDate", "endDate", "description", "isVisible", "sortOrder"],
  toInput: ({ id: _id, ...rest }) => rest,
  emptyInput: (sortOrder) => ({
    degree: "",
    school: "",
    location: null,
    startDate: null,
    endDate: null,
    description: null,
    isVisible: false,
    sortOrder,
  }),
  duplicateInput: (item, _all, sortOrder) => {
    const { id: _id, ...rest } = item;
    return { ...rest, degree: `${item.degree} (copy)`, isVisible: false, sortOrder };
  },
  rowTitle: (e) => e.degree,
  rowSubtitle: (e) => {
    const parts = [e.school, dateRange(e.startDate, e.endDate)].filter(Boolean);
    return parts.length ? parts.join(" \u00b7 ") : null;
  },
  FormBody: EducationFormBody,
};
