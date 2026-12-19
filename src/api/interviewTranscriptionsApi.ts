import apiClient from "./client";
import type { VideoResponseDto } from "./videosApi";

export type StartInterviewTranscriptionDto = {
	video_id: string;
	name?: string;
};

export type InterviewTranscriptionStatus =
	| "created"
	| "processing"
	| "restarted"
	| "done"
	| "failed"
	| "cancelled";

export type InterviewTranscriptionResponseDto = {
	id: string;
	video_id?: string;
	name?: string | null;
	status: InterviewTranscriptionStatus;
	s3_transcription_key: string | null;
	transcription_url?: string | null;
	created_at: string;
	video?: VideoResponseDto | null;
};

export type ListInterviewTranscriptionsParams = {
	user_id?: string;
};

export type RestartInterviewTranscriptionDto = {
	interview_transcription_id: string;
};

export type UpdateInterviewTranscriptionDto = {
	line_id: number;
	content: string;
};

async function start(payload: StartInterviewTranscriptionDto) {
	const { data } = await apiClient.post<InterviewTranscriptionResponseDto>("/interview-transcriptions", payload);
	return data;
}

async function list(params?: ListInterviewTranscriptionsParams) {
	const { data } = await apiClient.get<InterviewTranscriptionResponseDto[]>("/interview-transcriptions", { params });
	return data;
}

async function getById(id: string) {
	const { data } = await apiClient.get<InterviewTranscriptionResponseDto>(
		`/interview-transcriptions/${encodeURIComponent(id)}`,
	);
	return data;
}

async function getByVideoId(videoId: string) {
	const { data } = await apiClient.get<InterviewTranscriptionResponseDto>(
		`/interview-transcriptions/by-video-id/${encodeURIComponent(videoId)}`,
	);
	return data;
}

async function restart(payload: RestartInterviewTranscriptionDto) {
	const { data } = await apiClient.post<InterviewTranscriptionResponseDto>(
		"/interview-transcriptions/restart",
		payload,
	);
	return data;
}

async function update(id: string, payload: UpdateInterviewTranscriptionDto) {
	const { data } = await apiClient.put<InterviewTranscriptionResponseDto>(
		`/interview-transcriptions/${encodeURIComponent(id)}`,
		payload,
	);
	return data;
}

async function deleteCue(id: string, lineId: number) {
	const { data } = await apiClient.delete<InterviewTranscriptionResponseDto>(
		`/interview-transcriptions/${encodeURIComponent(id)}/cues/${lineId}`,
	);
	return data;
}

async function rename(id: string, name: string) {
	await apiClient.patch(`/interview-transcriptions/${encodeURIComponent(id)}/name`, { name });
}

export const InterviewTranscriptionsApi = {
	start,
	list,
	getById,
	getByVideoId,
	restart,
	update,
	deleteCue,
	rename,
};
