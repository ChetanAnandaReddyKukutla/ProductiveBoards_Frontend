import { useEffect, useState } from "react";
import API from "../api/axios";

export default function TaskCard({ task, dark, children }) {
  const statusColor = {
    "To-do": dark ? "bg-white/10 text-white" : "bg-gray-200",
    "In-progress": dark ? "bg-blue-500/20 text-blue-200" : "bg-yellow-200",
    "Done": dark ? "bg-emerald-500/20 text-emerald-200" : "bg-green-200",
  };

  const priorityColor = {
    Low: dark ? "text-blue-300" : "text-blue-600",
    Medium: dark ? "text-yellow-300" : "text-yellow-600",
    High: dark ? "text-red-300" : "text-red-600",
  };

  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (showComments) {
      (async () => {
        setLoading(true);
        try {
          const res = await API.get(`/comments/task/${task.id}`);
          setComments(res.data);
        } catch (e) {
          // noop; optionally show toast
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [showComments, task.id]);

  const handlePost = async () => {
    if (!newComment.trim()) return;
    setPosting(true);
    try {
      const res = await API.post(`/comments/task/${task.id}`, { content: newComment.trim() });
      setComments((prev) => [...prev, res.data]);
      setNewComment("");
    } catch (e) {
      // optionally show toast
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className={dark ? "bg-white/5 p-4 rounded-xl shadow mb-3 border border-white/10" : "bg-white p-6 rounded-xl shadow-lg mb-4 border border-gray-200"}>
      <div className="flex justify-between items-start gap-3">
        <div>
          <h4 className={dark ? "font-semibold text-white" : "font-bold text-lg text-blue-700"}>{task.title}</h4>
          {task.description && (
            <p className={dark ? "text-white/70 text-sm" : "text-gray-500 text-base"}>{task.description}</p>
          )}
          <div className="flex gap-2 mt-2">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[task.status]}`}>{task.status}</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${priorityColor[task.priority]}`}>{task.priority}</span>
          </div>
        </div>
        {task.assignee_id && (
          <span className={dark ? "text-xs text-white/70 bg-white/10 px-2 py-1 rounded" : "text-sm text-gray-700 bg-gray-100 px-2 py-1 rounded"}>User ID: {task.assignee_id}</span>
        )}
      </div>

      {/* Inline actions footer (from parent) */}
      {children && (
        <div className="mt-2 flex gap-3 justify-end text-xs">
          {children}
        </div>
      )}

  {/* Comments toggle */}
      <div className="mt-3">
        <button
          onClick={() => setShowComments((s) => !s)}
          className={dark ? "text-xs text-white/80 hover:underline" : "text-sm text-blue-600 hover:underline"}
        >
          {showComments ? "Hide comments" : "Show comments"}
        </button>
      </div>

      {showComments && (
        <div className="mt-3">
          {loading ? (
            <p className={dark ? "text-white/60 text-sm" : "text-gray-500 text-sm"}>Loading comments…</p>
          ) : (
            <div className="space-y-2">
              {comments.length === 0 && (
                <p className={dark ? "text-white/60 text-sm" : "text-gray-500 text-sm"}>No comments yet.</p>
              )}
              {comments.map((c) => (
                <div key={c.id} className={dark ? "bg-white/5 border border-white/10 rounded p-2" : "bg-gray-50 border border-gray-200 rounded p-2"}>
                  <p className={dark ? "text-white text-sm" : "text-gray-800 text-sm"}>{c.content}</p>
                  <div className={dark ? "text-[11px] text-white/50 mt-1" : "text-[11px] text-gray-500 mt-1"}>
                    by User {c.user_id} · {new Date(c.created_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add comment */}
          <div className="mt-2 flex gap-2">
            <input
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment…"
              className={dark ? "flex-1 bg-black/50 border border-white/10 text-white placeholder-white/50 rounded px-2 py-2 text-sm" : "flex-1 bg-white border border-gray-300 rounded px-2 py-2 text-sm"}
            />
            <button
              onClick={handlePost}
              disabled={posting}
              className={dark ? "px-3 py-2 text-sm bg-sky-600 hover:bg-sky-700 disabled:opacity-50 rounded text-white" : "px-3 py-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded text-white"}
            >
              {posting ? "Posting…" : "Post"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
