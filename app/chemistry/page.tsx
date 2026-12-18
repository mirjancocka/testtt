import type { Metadata } from "next";
import { SubjectPage } from "@/components/landing/SubjectPage";
import { SUBJECTS } from "@/lib/subjects";

const s = SUBJECTS.chemistry;
export const metadata: Metadata = {
  title: { absolute: s.metaTitle },
  description: s.metaDescription,
  alternates: { canonical: "/chemistry" },
  openGraph: { title: s.metaTitle, description: s.metaDescription, url: "/chemistry" },
};

export default function Page() {
  return <SubjectPage id="chemistry" />;
}
