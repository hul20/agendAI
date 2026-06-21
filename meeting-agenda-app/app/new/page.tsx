import MeetingForm from "@/components/MeetingForm";

export const metadata = {
  title: "New Agenda — AgendAI",
};

export default function NewPage() {
  return (
    <div className="h-full flex flex-col">
      {/* Minimalist Header */}
      <div className="px-8 pt-8 pb-2 shrink-0">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          New Meeting Agenda
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1.5 font-medium">
          Configure the details below to generate a professional agenda.
        </p>
      </div>

      {/* Scrollable workspace area for the form */}
      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-7xl mx-auto h-full flex flex-col">
          <MeetingForm />
        </div>
      </div>
    </div>
  );
}
