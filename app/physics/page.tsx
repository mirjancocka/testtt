import type { Metadata } from "next";
import { SubjectPage } from "@/components/landing/SubjectPage";
import { SUBJECTS } from "@/lib/subjects";

const s = SUBJECTS.physics;
export const metadata: Metadata = {
  title: { absolute: s.metaTitle },
  description: s.metaDescription,
  alternates: { canonical: "/physics" },
  openGraph: { title: s.metaTitle, description: s.metaDescription, url: "/physics" },
};

export default function Page() {
  return <SubjectPage id="physics" />;
}
