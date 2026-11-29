import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Send,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  GraduationCap,
  Sparkles,
  User,
  Paperclip,
  FileText,
  Download,
  Share2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { messagesAPI, collegeAPI } from "../services/api";
import { getMediaUrl } from "../utils/media";

export default function ChatModal({ otherUserId, onClose, onOpenProfile }) {
  const { user: currentUser } = useAuth();
  const [threadData, setThreadData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [attachment, setAttachment] = useState(null); // { url, name, type }
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const messagesEndRef = useRef(null);

  const fetchThread = async () => {
    if (!otherUserId) return;
    try {
      const data = await messagesAPI.getThread(otherUserId);
      setThreadData(data);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load chat history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThread();
    const interval = setInterval(fetchThread, 8000); // Polling for incoming messages
    return () => clearInterval(interval);
  }, [otherUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [threadData?.messages]);

  // Upload custom document/resume attachment
  const handleAttachmentUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAttachment(true);
    try {
      const res = await collegeAPI.uploadMedia(file);
      setAttachment({
        url: res.url,
        name: file.name,
        type: file.type || "application/pdf",
      });
    } catch (err) {
      alert("Failed to upload attachment: " + (err.message || "Unknown error"));
    } finally {
      setUploadingAttachment(false);
    }
  };

  // Quick 1-click share of institutional profile resume
  const handleShareProfileResume = () => {
    if (!currentUser?.resume) return;
    setAttachment({
      url: currentUser.resume,
      name: `${currentUser.name || "Student"}_Resume.pdf`,
      type: "application/pdf",
    });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!content.trim() && !attachment) || sending) return;

    setSending(true);
    try {
      await messagesAPI.sendMessage({
        recipientId: otherUserId,
        content: content.trim() || (attachment ? `Shared attachment: ${attachment.name}` : ""),
        attachmentUrl: attachment?.url || "",
        attachmentName: attachment?.name || "",
        attachmentType: attachment?.type || "",
      });
      setContent("");
      setAttachment(null);
      fetchThread();
    } catch (err) {
      alert(err.message || "Could not send message");
    } finally {
      setSending(false);
    }
  };

  if (!otherUserId) return null;

  const otherUser = threadData?.otherUser;
  const isConnected = threadData?.isConnected;
  const remaining = threadData?.introMessagesRemaining;
  const canSend = threadData?.canSendMessage;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl shadow-2xl flex flex-col h-[620px] max-h-[92vh] overflow-hidden text-slate-800">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center overflow-hidden border border-blue-200 flex-shrink-0">
              {otherUser?.profileImage ? (
                <img
                  src={getMediaUrl(otherUser.profileImage)}
                  alt={otherUser.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{otherUser?.name?.[0]?.toUpperCase() || "U"}</span>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  {otherUser?.name || "Member"}
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    otherUser?.role === "alumni"
                      ? "bg-blue-50 text-blue-700 border border-blue-200"
                      : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                  }`}
                >
                  {otherUser?.role === "alumni" ? "Alumni" : "Student"}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate max-w-xs">
                {otherUser?.role === "alumni"
                  ? `${otherUser?.designation || "Graduate"} ${
                      otherUser?.currentCompany ? `@ ${otherUser.currentCompany}` : ""
                    }`
                  : `${otherUser?.department || "Student"}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenProfile && (
              <button
                onClick={() => onOpenProfile(otherUserId)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50 border border-blue-200 transition"
              >
                View Profile
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status / Policy Subheader */}
        <div className="px-5 sm:px-6 py-2.5 bg-slate-50/80 border-b border-slate-200 text-xs flex items-center justify-between">
          {isConnected || remaining === null ? (
            <div className="flex items-center gap-1.5 text-emerald-600 font-semibold text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Full Chat Unlocked • Unlimited Messages Active</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-blue-700 font-semibold text-[11px]">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>
                Initial Limit:{" "}
                <strong className="text-blue-900">{remaining} of 4 messages left</strong> (Unlimited once they reply!)
              </span>
            </div>
          )}

          <span className="text-[10px] text-slate-400 font-medium">Encrypted Institutional Chat</span>
        </div>

        {/* Message Thread Body */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3 bg-slate-50/50">
          {loading ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              Loading conversation...
            </div>
          ) : threadData?.messages?.length > 0 ? (
            threadData.messages.map((m) => {
              const isMe = m.senderId?.toString() !== otherUserId?.toString();
              return (
                <div
                  key={m._id}
                  className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[78%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                      isMe
                        ? "bg-blue-600 text-white font-medium rounded-br-xs"
                        : "bg-white text-slate-800 border border-slate-200 rounded-bl-xs"
                    }`}
                  >
                    {m.content && <p className="whitespace-pre-wrap">{m.content}</p>}

                    {/* Attached Resume / Document */}
                    {m.attachmentUrl && (
                      <a
                        href={getMediaUrl(m.attachmentUrl)}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className={`mt-2 flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold transition ${
                          isMe
                            ? "bg-white/15 hover:bg-white/25 text-white border border-white/20"
                            : "bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
                        }`}
                      >
                        <FileText className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate max-w-[170px] sm:max-w-[200px]">
                          {m.attachmentName || "Attached Document (PDF)"}
                        </span>
                        <Download className="w-3.5 h-3.5 ml-auto flex-shrink-0 opacity-80" />
                      </a>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 px-1">
                    {new Date(m.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <Sparkles className="w-8 h-8 text-blue-500 mb-2" />
              <p className="text-xs font-semibold text-slate-700">Start a conversation</p>
              <p className="text-[11px] text-slate-500 max-w-xs mt-1">
                Say hello, ask about internships, referral opportunities, or share your resume directly!
              </p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quota Exhausted Warning or Message Input */}
        {!isConnected && remaining === 0 ? (
          <div className="p-4 bg-amber-50 border-t border-amber-200 text-xs text-amber-800 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>
              You've sent <strong>4 introductory messages</strong>. Please wait for <strong>{otherUser?.name}</strong> to reply. Once they reply, full two-way chat will be unlocked!
            </span>
          </div>
        ) : (
          <div className="bg-white border-t border-slate-200 p-3 sm:p-4 space-y-2">
            {/* Attachment preview or Quick Resume Share chip */}
            {attachment ? (
              <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <span className="truncate font-semibold">{attachment.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  className="p-1 hover:bg-blue-100 rounded-lg text-blue-600 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : currentUser?.resume ? (
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleShareProfileResume}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 text-[11px] font-semibold border border-slate-200 transition"
                  title="Click to attach your uploaded institutional resume to this message"
                >
                  <Share2 className="w-3 h-3 text-blue-600" />
                  <span>Attach My Verified Resume (PDF)</span>
                </button>
              </div>
            ) : null}

            {!canSend && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>
                  You have sent 4 introductory messages. Waiting for <strong>{otherUser?.name || "the member"}</strong> to reply. Once they reply, unlimited chatting will unlock automatically!
                </span>
              </div>
            )}

            <form onSubmit={handleSend} className="flex items-center gap-2 sm:gap-3">
              {/* Attachment File Input Button */}
              <label
                className={`p-2.5 rounded-xl border border-slate-200 transition flex items-center justify-center flex-shrink-0 ${
                  !canSend
                    ? "opacity-50 cursor-not-allowed bg-slate-100 text-slate-400"
                    : "cursor-pointer bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-blue-600"
                }`}
                title="Attach Document / Resume (PDF, DOC, Images)"
              >
                {uploadingAttachment ? (
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Paperclip className="w-4 h-4" />
                )}
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,image/*"
                  disabled={!canSend}
                  onChange={handleAttachmentUpload}
                  onClick={(e) => {
                    e.target.value = null;
                  }}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                value={content}
                disabled={!canSend}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  isConnected || remaining === null
                    ? "Type your message or attach a resume..."
                    : canSend
                    ? `Type message (${remaining} of 4 left before reply)...`
                    : "Waiting for reply to unlock unlimited chat..."
                }
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white disabled:bg-slate-100 disabled:cursor-not-allowed"
              />

              <button
                type="submit"
                disabled={sending || (!content.trim() && !attachment) || !canSend}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs flex-shrink-0 cursor-pointer"
              >
                {sending ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
