const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface BackendMeeting {
  id: string;
  title: string;
  host_name: string;
  status: "scheduled" | "live" | "ended" | "cancelled";
  report_status: "none" | "uploading" | "processing" | "ready" | "failed";
  is_recording: boolean;
  created_at: string;
  started_at: string | null;
  ended_at: string | null;
  participants: string[];
  report_url: string | null;
  error: string | null;
}

export interface TranscriptItem {
  id?: number;
  meeting_id: string;
  speaker: string;
  start_sec: number;
  end_sec: number;
  text: string;
}

export async function fetchHealth(): Promise<{ status: string }> {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function apiListMeetings(): Promise<BackendMeeting[]> {
  const res = await fetch(`${API_BASE}/api/meetings`);
  if (!res.ok) throw new Error("Failed to list meetings");
  return res.json();
}

export async function apiCreateMeeting(title: string, host_name: string): Promise<BackendMeeting> {
  const res = await fetch(`${API_BASE}/api/meetings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, host_name }),
  });
  if (!res.ok) throw new Error("Failed to create meeting");
  return res.json();
}

export async function apiGetMeeting(id: string): Promise<BackendMeeting> {
  const res = await fetch(`${API_BASE}/api/meetings/${id}`);
  if (!res.ok) throw new Error("Failed to get meeting");
  return res.json();
}

export async function apiJoinMeeting(id: string, name: string): Promise<BackendMeeting> {
  const res = await fetch(`${API_BASE}/api/meetings/${id}/join`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error("Failed to join meeting");
  return res.json();
}

export async function apiUploadChunk(id: string, participant: string, chunk: Blob): Promise<{ ok: boolean; bytes: number }> {
  const fd = new FormData();
  fd.append("participant", participant);
  fd.append("chunk", chunk, "chunk.webm");
  const res = await fetch(`${API_BASE}/api/meetings/${id}/recording`, {
    method: "POST",
    body: fd,
  });
  if (!res.ok) throw new Error("Failed to upload recording chunk");
  return res.json();
}

export async function apiEndMeeting(id: string, finalize = true): Promise<BackendMeeting> {
  const res = await fetch(`${API_BASE}/api/meetings/${id}/end?finalize=${finalize}`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to end meeting");
  return res.json();
}

export async function apiFinalizeMeeting(id: string): Promise<BackendMeeting> {
  const res = await fetch(`${API_BASE}/api/meetings/${id}/finalize`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to finalize meeting");
  return res.json();
}

export async function apiGetTranscript(id: string): Promise<TranscriptItem[]> {
  const res = await fetch(`${API_BASE}/api/meetings/${id}/transcript`);
  if (!res.ok) throw new Error("Failed to fetch transcript");
  return res.json();
}

export function apiReportPdfUrl(id: string): string {
  return `${API_BASE}/api/meetings/${id}/report.pdf`;
}
