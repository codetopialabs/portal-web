"use client";

import { getData } from "country-list";
import { Combobox } from "@/components/ui/combobox";

// country-list ships official ISO 3166-1 names, some of which read awkwardly
// in a casual UI (e.g. "United States of America (the)"). Override those with
// the commonly-used short form; everything else uses the package's name as-is.
const COUNTRY_NAME_OVERRIDES: Record<string, string> = {
  AE: "United Arab Emirates",
  BO: "Bolivia",
  CC: "Cocos (Keeling) Islands",
  CD: "Congo (DRC)",
  CF: "Central African Republic",
  CG: "Congo (Republic)",
  CK: "Cook Islands",
  DO: "Dominican Republic",
  FK: "Falkland Islands",
  FM: "Micronesia",
  FO: "Faroe Islands",
  GB: "United Kingdom",
  GM: "Gambia",
  IO: "British Indian Ocean Territory",
  IR: "Iran",
  KM: "Comoros",
  KP: "North Korea",
  KR: "South Korea",
  KY: "Cayman Islands",
  LA: "Laos",
  MD: "Moldova",
  MH: "Marshall Islands",
  MP: "Northern Mariana Islands",
  NE: "Niger",
  PH: "Philippines",
  PS: "Palestine",
  RU: "Russia",
  SD: "Sudan",
  SY: "Syria",
  TC: "Turks and Caicos Islands",
  TF: "French Southern Territories",
  TW: "Taiwan",
  TZ: "Tanzania",
  UM: "United States Minor Outlying Islands",
  US: "United States",
  VA: "Vatican City",
  VE: "Venezuela",
  VN: "Vietnam",
  EH: "Western Sahara",
};

const COUNTRIES: { label: string; value: string }[] = [
  ...getData()
    .map((c) => COUNTRY_NAME_OVERRIDES[c.code] ?? c.name)
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ label: name, value: name })),
  { label: "Prefer not to say", value: "Prefer not to say" },
];

interface NationalitySelectProps {
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
}

export function NationalitySelect({ value, onChange, error }: NationalitySelectProps) {
  return (
    <Combobox
      aria-label="Country"
      size="lg"
      value={value}
      onValueChange={onChange}
      options={COUNTRIES}
      invalid={error}
      placeholder="Select country"
    />
  );
}
