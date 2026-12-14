import { useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, FileText, Sparkles } from "lucide-react";
import FileUpload from "../components/FileUpload";

export default function UploadDocuments() {
  const navigate = useNavigate();

  return (
    <div className="page w-full min-w-0 px-4 py-6 md:px-7 lg:px-9">
      {/* Back Navigation */}
      <button
        className="mb-6 inline-flex items-center gap-2 rounded-xl
        border border-slate-200 bg-white px-4 py-2.5
        text-sm font-semibold text-slate-600 shadow-sm
        transition-all duration-200 hover:border-blue-300
        hover:bg-blue-50 hover:text-blue-700"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={17} />
        Back to dashboard
      </button>

      {/* Heading Section */}
      <section
        className="relative mb-6 flex min-h-[175px] items-center
        justify-between overflow-hidden rounded-2xl
        border border-indigo-100 bg-gradient-to-r
        from-slate-50 via-blue-50 to-indigo-100
        px-6 py-7 md:px-9"
      >
        <div className="relative z-10 max-w-2xl">
          <div
            className="mb-4 inline-flex items-center gap-2
            rounded-full border border-indigo-100
            bg-white/80 px-3.5 py-2 text-xs font-bold
            tracking-wider text-indigo-700 shadow-sm"
          >
            <Sparkles size={14} />
            DOCUMENT INGESTION
          </div>

          <h1
            className="mb-3 text-3xl font-extrabold
            tracking-tight text-slate-900 md:text-4xl"
          >
            Upload documents
          </h1>

          <p className="text-sm leading-6 text-slate-600 md:text-base">
            Add policy documents to your searchable knowledge base.
          </p>
        </div>

        {/* Decorative Illustration */}
        <div
          className="absolute right-8 top-1/2 hidden
          h-32 w-32 -translate-y-1/2 items-center
          justify-center rounded-3xl border border-white/80
          bg-white/50 text-blue-500 shadow-lg
          shadow-blue-900/5 lg:flex"
        >
          <FileText size={65} strokeWidth={1.3} />
        </div>
      </section>

      {/* Upload Form Card */}
      <section
        className="mb-6 overflow-hidden rounded-2xl
        border border-slate-200 bg-white p-5
        shadow-sm md:p-7"
      >
        <div
          className="mb-6 flex items-center
          justify-between gap-4 border-b border-slate-100
          pb-5"
        >
          <div>
            <h2
              className="text-xl font-bold tracking-tight
              text-slate-900 md:text-2xl"
            >
              Upload your policy
            </h2>

            <p className="mt-1.5 text-sm text-slate-500">
              Select a document and provide its details below.
            </p>
          </div>

          <div
            className="flex h-12 w-12 shrink-0
            items-center justify-center rounded-xl
            bg-blue-50 text-blue-600"
          >
            <ShieldCheck size={24} />
          </div>
        </div>

        {/* Existing Upload Component - Unchanged */}
        <div className="w-full min-w-0">
          <FileUpload onUploaded={() => navigate("/documents")} />
        </div>
      </section>

      {/* Security Information */}
      <section
        className="flex items-start gap-4 rounded-xl
        border border-blue-100 bg-gradient-to-r
        from-blue-50 to-indigo-50 p-4 md:p-5"
      >
        <div
          className="flex h-11 w-11 shrink-0
          items-center justify-center rounded-xl
          bg-white text-blue-600 shadow-sm"
        >
          <ShieldCheck size={23} />
        </div>

        <div className="min-w-0">
          <h3 className="mb-1 text-sm font-bold text-slate-800">
            Your documents stay within your workspace
          </h3>

          <p className="text-xs leading-6 text-slate-600 md:text-sm">
            Only documents your selected demo role can access are included in
            retrieval. Do not upload confidential production data to this demo.
          </p>
        </div>
      </section>
    </div>
  );
}
