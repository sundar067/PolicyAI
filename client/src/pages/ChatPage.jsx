import { MessageSquareText } from "lucide-react";
import ChatWindow from "../components/ChatWindow";

export default function ChatPage() {
  return (
    <div className="w-full min-w-0 p-4 sm:p-6 lg:p-8">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
        <div>
          <div className="text-[11px] font-bold tracking-[2px] text-blue-600 mb-2">
            DOCUMENT-GROUNDED ASSISTANT
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            AI Policy Chat
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Ask questions and get answers with traceable policy evidence.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start sm:self-center px-4 py-2 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-semibold">
          <MessageSquareText size={16} />
          Grounded answers
        </div>
      </div>

      {/* Chat Window */}
      <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <ChatWindow />
      </div>
    </div>
  );
}
