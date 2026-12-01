import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicProjects } from "@/lib/public-projects";

export const dynamic = "force-dynamic";

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = (await getPublicProjects()).find(item => item.id === id);
  if (!project) notFound();

  const details = [
    ["Problem", project.problem],
    ["Approach", project.approach],
    ["Shipped", project.shipped],
    ["Proof", project.proof],
  ];

  return <main className="story-page">
    <header className="story-nav"><Link href="/projects">Back to all projects</Link><Link href="/#work">Portfolio</Link></header>
    <article>
      <h1 className="project-archive-title">{project.title}</h1>
      {project.tech_stack.length > 0 && <p className="story-tag">{project.tech_stack.join(" · ")}</p>}
      {project.description && <p className="story-lede">{project.description}</p>}
      <div className="project-links">
        {project.repo_url && <a href={project.repo_url} target="_blank" rel="noreferrer">View repository</a>}
        {project.link_url && <a href={project.link_url} target="_blank" rel="noreferrer">Visit website</a>}
      </div>
      {project.image_url && <img className="project-detail-image" src={project.image_url} alt={`${project.title} preview`}/>}
      {details.filter(([, body]) => body).map(([label, body]) => <section className="project-detail-block" key={label}>
        <h2>{label}</h2>
        <p>{body}</p>
      </section>)}
    </article>
  </main>;
}
