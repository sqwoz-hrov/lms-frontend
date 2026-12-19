import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type CueChange = { mode: "edit"; content: string } | { mode: "delete" };

type CuePreviewLine = {
	id: number;
	time: string;
	speaker: string;
	text: string;
};

function CuePreview({
	lines,
	highlightId,
	deleting,
}: {
	lines: CuePreviewLine[];
	highlightId?: number;
	deleting?: boolean;
}) {
	const compact =
		lines.reduce((length, line) => length + line.text.length, 0) > 750 ||
		lines.reduce((count, line) => count + line.text.split("\n").length, 0) > 10;

	return (
		<div
			className={cn(
				"max-h-[min(34dvh,20rem)] overflow-auto rounded-md border bg-muted/30 p-2",
				compact ? "text-xs leading-relaxed" : "text-sm leading-relaxed",
			)}
		>
			{lines.length ? (
				<ol className="space-y-0.5">
					{lines.map((line) => (
						<li
							key={line.id}
							className={cn(
								"flex gap-2 rounded-sm px-2 py-1.5",
								line.id === highlightId && (deleting ? "bg-destructive/10" : "bg-accent"),
							)}
						>
							<span className="shrink-0 font-mono tabular-nums text-muted-foreground">({line.time})</span>
							<span className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">
								<strong className="font-medium">{line.speaker}:</strong> {line.text}
							</span>
						</li>
					))}
				</ol>
			) : (
				<p className="px-2 py-1.5 text-muted-foreground">Реплик не останется.</p>
			)}
		</div>
	);
}

export function CueEditDialog({
	cueId,
	context,
	initialText,
	onApply,
	onClose,
	onRestoreFocus,
}: {
	cueId: number;
	context: CuePreviewLine[];
	initialText: string;
	onApply: (change: CueChange) => void;
	onClose: () => void;
	onRestoreFocus: () => void;
}) {
	const [mode, setMode] = useState("edit");
	const [draft, setDraft] = useState(initialText);
	const deleting = mode === "delete";
	const content = draft.trim();
	const invalid = !content || /\r(?!\n)|\n[^\S\r\n]*\r?\n/.test(content);
	const liveContext = deleting ? context : context.map((line) => (line.id === cueId ? { ...line, text: draft } : line));

	return (
		<Dialog
			open
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
		>
			<DialogContent
				showCloseButton={false}
				aria-describedby={undefined}
				className="flex max-h-[calc(100dvh-2rem)] flex-col gap-4 overflow-hidden p-4 sm:max-w-2xl sm:p-6"
				onCloseAutoFocus={(event) => {
					event.preventDefault();
					onRestoreFocus();
				}}
			>
				<DialogTitle className="sr-only">Изменить реплику {cueId}</DialogTitle>
				<Tabs value={mode} onValueChange={setMode} className="min-h-0 gap-3">
					<TabsList aria-label="Действие с репликой" className="h-auto w-full shrink-0 sm:w-fit">
						<TabsTrigger value="edit" className="whitespace-normal">
							Редактировать реплику
						</TabsTrigger>
						<TabsTrigger value="delete" className="whitespace-normal">
							Удалить реплику
						</TabsTrigger>
					</TabsList>
					<div className="min-h-0 space-y-4 overflow-y-auto px-1 pb-1">
						<div className="space-y-2">
							<p className="text-sm font-medium">Реплика в контексте</p>
							<CuePreview lines={liveContext} highlightId={cueId} deleting={deleting} />
						</div>
						<TabsContent value="edit" className="space-y-2">
							<Label htmlFor="transcription-cue-text">Текст реплики</Label>
							<Textarea
								id="transcription-cue-text"
								value={draft}
								onChange={(event) => setDraft(event.target.value)}
								className={cn(
									"max-h-[min(30dvh,16rem)] min-h-24 resize-y overflow-auto [overflow-wrap:anywhere]",
									draft.length > 750 && "md:text-xs",
								)}
								aria-invalid={invalid}
								aria-describedby={invalid ? "transcription-cue-text-error" : undefined}
							/>
							{invalid && (
								<p id="transcription-cue-text-error" className="text-xs text-destructive">
									Текст реплики не может быть пустым или содержать пустые строки.
								</p>
							)}
						</TabsContent>
						<TabsContent value="delete" className="space-y-2">
							<p className="text-sm font-medium">После удаления</p>
							<CuePreview lines={context.filter((line) => line.id !== cueId)} />
						</TabsContent>
					</div>
				</Tabs>
				<DialogFooter className="flex-row justify-end">
					<Button
						type="button"
						variant={deleting ? "destructive" : "default"}
						disabled={!deleting && invalid}
						onClick={() => onApply(deleting ? { mode: "delete" } : { mode: "edit", content })}
					>
						Применить
					</Button>
					<Button type="button" variant="outline" onClick={onClose}>
						Отмена
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
