export type Role = "user" | "admin";
export type PlanId = "free" | "premium";

export interface User { id: string; name: string; email: string; role: Role; plan: PlanId; status: "active" | "suspended"; }
export interface Participant { id: string; name: string; isHost: boolean; micOn: boolean; camOn: boolean; }
export type MeetingStatus = "upcoming" | "live" | "past" | "cancelled";
export interface Meeting {
  id: string; title: string; description: string; startsAt: string; durationMin: number;
  type: "standup" | "review" | "planning" | "interview" | "other"; privacy: "public" | "invite-only";
  aiAssistant: boolean; hostId: string; participantIds: string[]; status: MeetingStatus;
}
export interface TranscriptEntry { id: string; meetingId: string; speaker: string; atSec: number; text: string; source: "live" | "sample"; }
export interface ActionItem { id: string; task: string; assignee: string; done: boolean; sourceEntryId: string; }
export interface Summary {
  meetingId: string; short: string; detailed: string; decisions: string[]; points: string[];
  actionItems: ActionItem[]; generatedAt: string; origin: "demo-local-processing";
}
