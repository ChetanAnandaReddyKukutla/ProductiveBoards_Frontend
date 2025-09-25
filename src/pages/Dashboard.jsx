import { useEffect, useState } from "react";
import { Folder, ClipboardList, Timer, CheckSquare, Plus, X } from "lucide-react";
import { createPortal } from "react-dom";
import API from "../api/axios";
import ProjectCard from "../components/ProjectCard";
import TaskCard from "../components/TaskCard";
import Navbar from "../components/Navbar";

export default function DashboardWrapper() {
  return (
    <>
      <Navbar />
      <Dashboard />
    </>
  );
}

function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null); // id
  const [selectedProjectObj, setSelectedProjectObj] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [memberUserId, setMemberUserId] = useState("");
  const [members, setMembers] = useState([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberBusy, setMemberBusy] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);

  // Sidebar create project form
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [newProjectDescription, setNewProjectDescription] = useState("");

  // Task modal state
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState("Medium");
  const [newTaskStatus, setNewTaskStatus] = useState("To-do");
  const [newTaskAssignee, setNewTaskAssignee] = useState("");

  // Edit task state (optional quick inline editing)
  const [editTaskId, setEditTaskId] = useState(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [editTaskDesc, setEditTaskDesc] = useState("");
  const [editTaskPriority, setEditTaskPriority] = useState("Medium");
  const [editTaskStatus, setEditTaskStatus] = useState("To-do");
  const [editTaskAssignee, setEditTaskAssignee] = useState("");

  // Fetch projects
  const fetchProjects = async () => {
    try {
      const res = await API.get("/projects");
      setProjects(res.data);
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error fetching projects";
      alert(msg);
    }
  };

  // Fetch tasks by project
  const fetchTasks = async (projectId) => {
    try {
      const res = await API.get(`/tasks/project/${projectId}`);
      setTasks(res.data);
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error fetching tasks";
      alert(msg);
    }
  };

  useEffect(() => {
    fetchProjects();
    (async () => {
      try {
        const res = await API.get("/users");
        setUsers(res.data);
      } catch {}
    })();
  }, []);

  // Select project (called with projectId from ProjectCard)
  const handleProjectClick = (projectId) => {
    setSelectedProject(projectId);
    const obj = projects.find((p) => p.id === projectId) || null;
    setSelectedProjectObj(obj);
    fetchTasks(projectId);
    fetchMembers(projectId);
  };

  // Create project from sidebar form
  const handleCreateProject = async () => {
    if (!newProjectTitle.trim()) return;
    try {
      const res = await API.post("/projects", {
        title: newProjectTitle.trim(),
        description: newProjectDescription.trim() || undefined,
      });
      setProjects([...projects, res.data]);
      setNewProjectTitle("");
      setNewProjectDescription("");
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error creating project";
      alert(msg);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!confirm("Delete this project?")) return;
    try {
      await API.delete(`/projects/${projectId}`);
      setProjects(projects.filter((p) => p.id !== projectId));
      if (selectedProject === projectId) {
        setSelectedProject(null);
        setSelectedProjectObj(null);
        setTasks([]);
      }
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error deleting project, first delete tasks";
      alert(msg);
    }
  };

  // Create task from modal
  const handleCreateTask = async () => {
    if (!selectedProject) {
      alert("Select a project first");
      return;
    }
    if (!newTaskTitle.trim()) return;
    try {
      const res = await API.post(`/tasks/project/${selectedProject}`,
        {
          title: newTaskTitle.trim(),
          description: newTaskDesc.trim() || undefined,
          priority: newTaskPriority,
          status: newTaskStatus,
          assignee_id: newTaskAssignee ? Number(newTaskAssignee) : undefined,
        }
      );
      setTasks([...tasks, res.data]);
      setShowTaskModal(false);
      setNewTaskTitle("");
      setNewTaskDesc("");
      setNewTaskPriority("Medium");
      setNewTaskStatus("To-do");
      setNewTaskAssignee("");
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error creating task";
      alert(msg);
    }
  };

  // Update task (optional quick editing via state we kept)
  const handleUpdateTask = async (taskId) => {
    if (!editTaskTitle.trim()) return;
    try {
      const res = await API.put(`/tasks/${taskId}`, {
        title: editTaskTitle.trim(),
        description: editTaskDesc.trim(),
        priority: editTaskPriority,
        status: editTaskStatus,
        assignee_id: editTaskAssignee ? Number(editTaskAssignee) : null,
      });
      setTasks(tasks.map((t) => (t.id === taskId ? res.data : t)));
      setEditTaskId(null);
      setEditTaskTitle("");
      setEditTaskDesc("");
      setEditTaskPriority("Medium");
      setEditTaskStatus("To-do");
      setEditTaskAssignee("");
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error updating task";
      alert(msg);
    }
  };

  // Delete task
  const handleDeleteTask = async (taskId) => {
    if (!confirm("Delete this task?")) return;
    try {
      await API.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter((t) => t.id !== taskId));
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error deleting task";
      alert(msg);
    }
  };

  // Quick status actions
  const handleMarkInProgress = async (taskId) => {
    try {
      const res = await API.patch(`/tasks/${taskId}/in-progress`);
      setTasks(tasks.map((t) => (t.id === taskId ? res.data : t)));
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error marking in-progress";
      alert(msg);
    }
  };
  const handleMarkDone = async (taskId) => {
    try {
      const res = await API.patch(`/tasks/${taskId}/done`);
      setTasks(tasks.map((t) => (t.id === taskId ? res.data : t)));
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error marking done";
      alert(msg);
    }
  };
  const handleMarkTodo = async (taskId) => {
    try {
      const res = await API.patch(`/tasks/${taskId}/todo`);
      setTasks(tasks.map((t) => (t.id === taskId ? res.data : t)));
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error marking to-do";
      alert(msg);
    }
  };

  // Add member to selected project (owner only)
  const handleAddMember = async () => {
    if (!selectedProject || !memberUserId) return;
    setMemberBusy(true);
    try {
      const res = await API.post(`/projects/${selectedProject}/members/${memberUserId}`);
      // refresh members list
      await fetchMembers(selectedProject);
      setMemberUserId("");
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error adding member";
      alert(msg);
    } finally {
      setMemberBusy(false);
    }
  };

  const fetchMembers = async (projectId) => {
    try {
      const res = await API.get(`/projects/${projectId}/members`);
      setMembers(res.data);
    } catch (e) {
      // ignore silently for non-members; UI will still show add form for owner
      setMembers([]);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!selectedProject) return;
    setMemberBusy(true);
    try {
      await API.delete(`/projects/${selectedProject}/members/${userId}`);
      await fetchMembers(selectedProject);
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Error removing member";
      alert(msg);
    } finally {
      setMemberBusy(false);
    }
  };

  const todoTasks = tasks.filter((t) => t.status === "To-do");
  const inProgressTasks = tasks.filter((t) => t.status === "In-progress");
  const doneTasks = tasks.filter((t) => t.status === "Done");

  // Helper: users available to add (exclude existing members and owner)
  const memberIds = new Set(members.map((m) => m.id));
  const filteredUsers = users
    .filter((u) => !memberIds.has(u.id) && u.id !== (selectedProjectObj?.owner_id ?? -1))
    .filter((u) => {
      const q = memberSearch.toLowerCase();
      return !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    });

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#0b1220] text-white">
      <div className="flex">
        {/* Sidebar: clean + scrollable list; NO inline member UI */}
        <aside className="w-[260px] bg-[#0c1322] border-r border-white/10 p-4 flex flex-col h-[calc(100vh-64px)]">
          <div className="flex items-center gap-2 text-white/90 mb-3">
            <Folder className="w-4 h-4 text-amber-400" />
            <span className="font-semibold">Projects</span>
          </div>

          {/* Create project form (fixed at top) */}
          <div className="space-y-2 mb-3">
            <input
              placeholder="Project Title"
              value={newProjectTitle}
              onChange={(e) => setNewProjectTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 text-white placeholder-white/40 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <input
              placeholder="Description"
              value={newProjectDescription}
              onChange={(e) => setNewProjectDescription(e.target.value)}
              className="w-full bg-white/5 border border-white/10 text-white placeholder-white/40 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              onClick={handleCreateProject}
              className="w-full bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white font-semibold rounded-md py-2 shadow"
            >
              + Create Project
            </button>
          </div>

          {/* Projects list (scrolls) */}
          <div className="space-y-3 mt-4 overflow-y-auto pr-2 flex-1">
            {projects.map((p) => (
              <div key={p.id} className="group relative">
                <ProjectCard
                  project={p}
                  onClick={handleProjectClick}
                  selected={selectedProject === p.id}
                />
                {selectedProject === p.id && (
                  <button
                    onClick={() => handleDeleteProject(p.id)}
                    className="absolute right-2 top-2 text-white/70 hover:text-red-400 text-xs"
                    title="Delete project"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </aside>

        {/* Main area */}
        <main className="flex-1 p-6">
          {/* Top bar inside main */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold text-white/90">
              {selectedProjectObj ? selectedProjectObj.title : "Select a project"}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowMembersModal(true)}
                disabled={!selectedProject}
                className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-md shadow"
                title="Add/remove members"
              >
                Manage Members
              </button>
              <button
                onClick={() => setShowTaskModal(true)}
                disabled={!selectedProject}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-md shadow"
              >
                <Plus className="w-4 h-4" /> Add Task
              </button>
            </div>
          </div>

          {/* Board */}
          <div className="rounded-xl p-[2px] bg-gradient-to-br from-purple-700 via-fuchsia-700 to-pink-700">
            <div className="rounded-xl bg-[#121a2b] p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* To-do */}
                <div className="rounded-lg bg-[#1b2437] border border-white/10 overflow-hidden min-h-[60vh]">
                  <div className="px-4 py-3 bg-white/5 flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-white/80" />
                    <span className="font-semibold text-white/90">To-Do</span>
                    <span className="ml-2 w-2 h-2 rounded-full bg-white/80 inline-block" />
                  </div>
                  <div className="p-3 space-y-3">
                    {todoTasks.map((task) => (
                      <TaskCard key={task.id} task={task} dark>
                        <button onClick={() => handleMarkInProgress(task.id)} className="text-sky-400 hover:underline">▶ In-progress</button>
                        <button onClick={() => handleMarkDone(task.id)} className="text-emerald-400 hover:underline">✔ Done</button>
                      </TaskCard>
                    ))}
                  </div>
                </div>

                {/* In Progress */}
                <div className="rounded-lg bg-[#1b2437] border border-white/10 overflow-hidden min-h-[60vh]">
                  <div className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600/80 flex items-center gap-2">
                    <Timer className="w-4 h-4 text-white" />
                    <span className="font-semibold">In Progress</span>
                    <span className="ml-2 w-2 h-2 rounded-full bg-white inline-block" />
                  </div>
                  <div className="p-3 space-y-3">
                    {inProgressTasks.map((task) => (
                      <TaskCard key={task.id} task={task} dark>
                        <button onClick={() => handleMarkTodo(task.id)} className="text-gray-300 hover:underline">↺ To-do</button>
                        <button onClick={() => handleMarkDone(task.id)} className="text-emerald-400 hover:underline">✔ Done</button>
                      </TaskCard>
                    ))}
                  </div>
                </div>

                {/* Done */}
                <div className="rounded-lg bg-[#1b2437] border border-white/10 overflow-hidden min-h-[60vh]">
                  <div className="px-4 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700/80 flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-white" />
                    <span className="font-semibold">Done</span>
                    <span className="ml-2 w-2 h-2 rounded-full bg-white inline-block" />
                  </div>
                  <div className="p-3 space-y-3">
                    {doneTasks.map((task) => (
                      <TaskCard key={task.id} task={task} dark>
                        <button onClick={() => handleMarkTodo(task.id)} className="text-gray-300 hover:underline">↺ To-do</button>
                      </TaskCard>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Add Task Modal */}
      {showTaskModal && createPortal(
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[1000]">
          <div className="w-full max-w-lg rounded-xl bg-[#121a2b] border border-white/10 p-6 max-h-[85vh] overflow-auto dark-modal">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Add Task</h3>
              <button className="text-white/70 hover:text-white" onClick={() => setShowTaskModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                placeholder="Title"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="w-full bg-black/70 border border-white/10 text-white placeholder-white/60 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <input
                placeholder="Description"
                value={newTaskDesc}
                onChange={(e) => setNewTaskDesc(e.target.value)}
                className="w-full bg-black/70 border border-white/10 text-white placeholder-white/60 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <select
                value={newTaskPriority}
                onChange={(e) => setNewTaskPriority(e.target.value)}
                className="w-full bg-black/80 border border-white/10 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option className="bg-black text-white" value="Low">Low</option>
                <option className="bg-black text-white" value="Medium">Medium</option>
                <option className="bg-black text-white" value="High">High</option>
              </select>
              <select
                value={newTaskStatus}
                onChange={(e) => setNewTaskStatus(e.target.value)}
                className="w-full bg-black/80 border border-white/10 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option className="bg-black text-white" value="To-do">To-do</option>
                <option className="bg-black text-white" value="In-progress">In-progress</option>
                <option className="bg-black text-white" value="Done">Done</option>
              </select>
              <select
                value={newTaskAssignee}
                onChange={(e) => setNewTaskAssignee(e.target.value)}
                className="w-full bg-black/80 border border-white/10 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 md:col-span-2"
              >
                <option className="bg-black text-white" value="">Unassigned</option>
                {users.map((u) => (
                  <option className="bg-black text-white" key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setShowTaskModal(false)} className="px-4 py-2 rounded-md bg-white/10 hover:bg-white/15 text-white">Cancel</button>
              <button onClick={handleCreateTask} className="px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white">Add Task</button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Manage Members Modal */}
      {showMembersModal && createPortal(
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[1000]">
          <div className="w-full max-w-xl rounded-xl bg-[#121a2b] border border-white/10 p-6 max-h-[85vh] overflow-auto dark-modal">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Manage Members</h3>
              <button className="text-white/70 hover:text-white" onClick={() => setShowMembersModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current members */}
            <div className="mb-4">
              <div className="text-white/80 font-medium mb-2">Current Members</div>
              <div className="space-y-2 max-h-52 overflow-auto pr-1">
                {members.length === 0 && (
                  <div className="text-white/50 text-sm">No members yet.</div>
                )}
                {members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-sm bg-white/5 border border-white/10 rounded px-2 py-2">
                    <div className="text-white/80">{m.name} <span className="text-white/40">({m.email})</span></div>
                    <button
                      onClick={() => handleRemoveMember(m.id)}
                      className="text-red-400 hover:text-red-300 text-xs"
                    >Remove</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Add member */}
            <div className="space-y-2">
              <div className="text-white/80 font-medium">Add Member</div>
              <input
                placeholder="Search users by name/email"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                className="w-full bg-black/70 border border-white/10 text-white placeholder-white/50 rounded-md px-3 py-2"
              />
              <div className="flex gap-2 items-center">
                <select
                  value={memberUserId}
                  onChange={(e) => setMemberUserId(e.target.value)}
                  className="flex-1 bg-black/70 border border-white/10 text-white rounded-md px-3 py-2"
                >
                  <option className="bg-black text-white" value="">Choose user</option>
                  {filteredUsers.map((u) => (
                    <option className="bg-black text-white" key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleAddMember}
                  disabled={!memberUserId || memberBusy}
                  className="px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white"
                >
                  {memberBusy ? "Adding..." : "Add"}
                </button>
              </div>
              {filteredUsers.length === 0 && (
                <div className="text-[11px] text-white/50">No users to add (or filter hides them).</div>
              )}
              <div className="text-[11px] text-white/50">Only the project owner can manage members.</div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
