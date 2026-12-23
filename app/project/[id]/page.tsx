import { notFound } from "next/navigation";
import type { Metadata } from "next";
import EffectPage from "../../site/EffectPage";
import { projects } from "@/constants/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(projects).map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const project = projects[id as keyof typeof projects];
  return project === undefined ? {} : { title: `${project.title} · Josh Breite` };
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(id in projects)) notFound();
  return <EffectPage name="project" props={{ id }} />;
}
