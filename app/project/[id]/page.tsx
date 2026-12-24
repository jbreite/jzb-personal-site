import { notFound } from "next/navigation";
import type { Metadata } from "next";
import EffectPage from "../../site/EffectPage";
import { isProjectId, projectIds, projects } from "@/constants/projects";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projectIds.map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return isProjectId(id) ? { title: `${projects[id].title} · Josh Breite` } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  if (!isProjectId(id)) notFound();
  return <EffectPage name="project" props={{ id }} />;
}
