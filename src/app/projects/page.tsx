import Link from "next/link";
import { getPublicProjects } from "@/lib/public-projects";

export const metadata = { title: "Project archive | Pratham Sarawad" };
export const dynamic = "force-dynamic";

export default async function ProjectArchive() {
  const projects = await getPublicProjects();

  return <main className="story-page">
    <header className="story-nav"><Link href="/#work">Back to selected work</Link></header>
    <h1 className="project-archive-title">Project archive</h1>
    <p>{projects.length} published projects</p>
    <ul className="project-archive-grid">
      {projects.map(project => <li key={project.id}>
        <Link href={`/projects/${project.id}`}>
          <h2>{project.title}</h2>
          {project.tech_stack.length > 0 && <small>{project.tech_stack.join(" · ")}</small>}
          {project.description && <p>{project.description}</p>}
          <span>View project</span>
        </Link>
      </li>)}
    </ul>
  </main>;
}
