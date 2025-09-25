export default function ProjectCard({ project, onClick, selected }) {
  return (
    <button
      type="button"
      onClick={() => onClick(project.id)}
      className={[
        "w-full text-left rounded-xl p-4 transition border",
        selected
          ? "bg-gradient-to-r from-sky-600/15 to-indigo-600/10 border-sky-400/40 shadow-inner"
          : "bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/20",
      ].join(" ")}
    >
      <div className="text-sky-300 font-semibold text-lg">{project.title}</div>
      {project.description ? (
        <div className="mt-1 text-sm text-white/70">{project.description}</div>
      ) : (
        <div className="mt-1 text-sm text-white/50 italic">No description</div>
      )}
    </button>
  );
}
