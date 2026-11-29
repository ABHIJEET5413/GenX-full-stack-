'use client';

import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { Image as ImageIcon, Mic, Smile, Trash2, X } from 'lucide-react';
import type { DmGifItem, DmMediaAttachment, DmMessageType } from '../lib/dm-types';
import { socialApi } from '../lib/social-api';
import { useLocale } from './app-providers';
import { DmEmojiPopover, DmGifPopover } from './dm-pickers';
import s from './dm-composer.module.css';

const MAX_ATTACHMENTS = 10;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const MAX_VOICE_MS = 5 * 60 * 1_000;
const ACCEPTED_TYPES = 'image/jpeg,image/png,image/webp,image/gif,video/mp4';

type StagedFile = { id: string; file: File; previewUrl: string; isVideo: boolean };

export type ComposedDmPayload = {
  type: DmMessageType;
  text?: string;
  mediaUrls?: DmMediaAttachment[];
  replyToMessageId?: string;
};

const uploadWithProgress = (
  url: string,
  file: Blob,
  contentType: string,
  extraHeaders: Record<string, string> | undefined,
  onProgress: (pct: number) => void,
): Promise<void> =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url, true);
    xhr.setRequestHeader('content-type', contentType);
    if (extraHeaders) {
      for (const [k, v] of Object.entries(extraHeaders)) {
        if (k.toLowerCase() !== 'content-type' && k.toLowerCase() !== 'host') xhr.setRequestHeader(k, v);
      }
    }
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) onProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) { onProgress(100); resolve(); }
      else reject(new Error(`UPLOAD_FAILED_${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error('UPLOAD_NETWORK_ERROR'));
    xhr.send(file);
  });

export function DmComposer({
  disabled,
  externalFiles,
  replyTarget,
  vanishMode = false,
  onCancelReply,
  onClearExternalFiles,
  onTyping,
  onStopTyping,
  onSend,
}: {
  disabled?: boolean;
  externalFiles?: File[];
  replyTarget?: { id: string; senderName: string; preview: string } | null;
  vanishMode?: boolean;
  onCancelReply?: () => void;
  onClearExternalFiles?: () => void;
  onTyping: () => void;
  onStopTyping: () => void;
  onSend: (payload: ComposedDmPayload) => Promise<void>;
}) {
  const { tr } = useLocale();
  const [text, setText] = useState('');
  const [staged, setStaged] = useState<StagedFile[]>([]);
  const [picker, setPicker] = useState<'emoji' | 'gif' | null>(null);
  const [uploadingPct, setUploadingPct] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [recordingMs, setRecordingMs] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const recordStartRef = useRef<number>(0);

  const stageFiles = (files: FileList | File[]) => {
    setErrorMsg(null);
    const next: StagedFile[] = [];
    for (const file of Array.from(files)) {
      if (staged.length + next.length >= MAX_ATTACHMENTS) break;
      const isVideo = file.type === 'video/mp4';
      const isImage = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type);
      if (!isVideo && !isImage) { setErrorMsg('Only JPG, PNG, WebP, GIF, and MP4 files are supported.'); continue; }
      if ((isVideo && file.size > MAX_VIDEO_BYTES) || (!isVideo && file.size > MAX_IMAGE_BYTES)) {
        setErrorMsg(isVideo ? 'Videos must be 100MB or smaller.' : 'Images must be 25MB or smaller.');
        continue;
      }
      next.push({ id: crypto.randomUUID(), file, previewUrl: URL.createObjectURL(file), isVideo });
    }
    if (next.length > 0) setStaged((prev) => [...prev, ...next]);
  };

  useEffect(() => {
    if (externalFiles && externalFiles.length > 0) {
      stageFiles(externalFiles);
      onClearExternalFiles?.();
    }
  }, [externalFiles]);

  const removeStaged = (id: string) => {
    setStaged((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const stopRecordingInternal = () => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    setRecordingMs(null);
  };

  useEffect(() => () => stopRecordingInternal(), []);

  const uploadAndSendAudio = async (blob: Blob, durationMs: number) => {
    const contentType = blob.type.startsWith('audio/') ? blob.type.split(';')[0]! : 'audio/webm';
    setUploadingPct(10);
    setErrorMsg(null);
    try {
      const init = await socialApi.dmInitUpload({ filename: `voice-${Date.now()}.webm`, contentType, contentLength: blob.size, durationMs });
      await uploadWithProgress(init.uploadUrl, blob, contentType, init.headers, setUploadingPct);
      await onSend({
        type: 'AUDIO',
        mediaUrls: [{ mediaId: init.mediaId, objectKey: init.objectKey, ...(init.downloadUrl ? { url: init.downloadUrl } : {}), contentType, durationMs }],
      });
    } catch {
      setErrorMsg('Could not upload voice message.');
    } finally {
      setUploadingPct(null);
    }
  };

  const startVoiceRecord = async () => {
    if (disabled || typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(tr('messages.micPermissionDenied'));
      return;
    }
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recordChunksRef.current = [];
      recordStartRef.current = Date.now();
      setRecordingMs(0);
      recorder.ondataavailable = (ev) => { if (ev.data.size > 0) recordChunksRef.current.push(ev.data); };
      recorder.start(250);
      recordTimerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - recordStartRef.current;
        setRecordingMs(elapsed);
        if (elapsed >= MAX_VOICE_MS && recorderRef.current?.state === 'recording') finishVoiceRecord();
      }, 250);
    } catch {
      setErrorMsg(tr('messages.micPermissionDenied'));
    }
  };

  const cancelVoiceRecord = () => {
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.onstop = () => { rec.stream.getTracks().forEach((t) => t.stop()); };
      rec.stop();
    }
    recorderRef.current = null;
    stopRecordingInternal();
  };

  const finishVoiceRecord = () => {
    const rec = recorderRef.current;
    const elapsed = Math.max(500, Math.min(MAX_VOICE_MS, Date.now() - recordStartRef.current));
    if (!rec) return;
    rec.onstop = () => {
      rec.stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(recordChunksRef.current, { type: rec.mimeType || 'audio/webm' });
      if (blob.size > 0) void uploadAndSendAudio(blob, elapsed);
    };
    rec.stop();
    recorderRef.current = null;
    stopRecordingInternal();
  };

  const handleSubmit = async () => {
    if (disabled || uploadingPct !== null) return;
    const trimmed = text.trim();
    if (!trimmed && staged.length === 0) return;
    onStopTyping();
    setErrorMsg(null);
    const replyId = replyTarget?.id;

    if (staged.length > 0) {
      setUploadingPct(5);
      try {
        const uploadedAttachments: DmMediaAttachment[] = [];
        for (let i = 0; i < staged.length; i += 1) {
          const item = staged[i]!;
          const init = await socialApi.dmInitUpload({ filename: item.file.name, contentType: item.file.type, contentLength: item.file.size });
          await uploadWithProgress(init.uploadUrl, item.file, item.file.type, init.headers, (pct) => {
            setUploadingPct(Math.round(((i + pct / 100) / staged.length) * 100));
          });
          uploadedAttachments.push({ mediaId: init.mediaId, objectKey: init.objectKey, ...(init.downloadUrl ? { url: init.downloadUrl } : {}), contentType: item.file.type });
        }
        const msgType: DmMessageType = staged.some((item) => item.isVideo) ? 'VIDEO' : 'IMAGE';
        const copyText = trimmed || undefined;
        staged.forEach((item) => URL.revokeObjectURL(item.previewUrl));
        setStaged([]);
        setText('');
        onCancelReply?.();
        await onSend({ type: msgType, ...(copyText ? { text: copyText } : {}), mediaUrls: uploadedAttachments, ...(replyId ? { replyToMessageId: replyId } : {}) });
      } catch {
        setErrorMsg('Upload failed. Please try again.');
      } finally {
        setUploadingPct(null);
      }
      return;
    }

    setText('');
    onCancelReply?.();
    await onSend({ type: 'TEXT', text: trimmed, ...(replyId ? { replyToMessageId: replyId } : {}) });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  const handleGifPick = async (gif: DmGifItem) => {
    await onSend({ type: 'GIF', mediaUrls: [{ url: gif.gifUrl, contentType: 'image/gif', width: gif.width, height: gif.height }] });
  };

  const formattedTime = recordingMs !== null
    ? `${Math.floor(recordingMs / 60_000)}:${String(Math.floor((recordingMs % 60_000) / 1_000)).padStart(2, '0')}`
    : '';
  const hasContent = text.trim().length > 0 || staged.length > 0;

  return (
    <div className={s.wrap}>
      {picker === 'emoji' && (
        <DmEmojiPopover onSelectEmoji={(em) => setText((prev) => `${prev}${em}`)} onSendSticker={(sticker) => void onSend({ type: 'TEXT', text: sticker })} onClose={() => setPicker(null)} />
      )}
      {picker === 'gif' && (
        <DmGifPopover onSelectGif={(gif) => void handleGifPick(gif)} onClose={() => setPicker(null)} />
      )}

      {errorMsg && <p className={s.errorNote} role="alert">{errorMsg}</p>}

      {replyTarget && (
        <div className={s.replyBar}>
          <div className={s.replyTextWrap}>
            <span>{tr('messages.replyingToMessage', { name: replyTarget.senderName })}</span>
            <span className={s.replyPreview}>{replyTarget.preview}</span>
          </div>
          <button type="button" className={s.toolBtn} aria-label="Cancel reply" onClick={onCancelReply}>
            <X size={14} strokeWidth={2} />
          </button>
        </div>
      )}

      {uploadingPct !== null && (
        <div className={s.progressRow}>
          <span>{uploadingPct}%</span>
          <div className={s.progressTrack}><div className={s.progressFill} style={{ width: `${uploadingPct}%` }} /></div>
        </div>
      )}

      {staged.length > 0 && (
        <div className={s.tray}>
          {staged.map((item) => (
            <div key={item.id} className={s.stagedItem}>
              {item.isVideo ? <video src={item.previewUrl} className={s.stagedThumb} muted /> : <img src={item.previewUrl} alt="Attachment preview" className={s.stagedThumb} />}
              <button type="button" className={s.removeStaged} onClick={() => removeStaged(item.id)} aria-label="Remove attachment">
                <X size={12} strokeWidth={2} />
              </button>
            </div>
          ))}
        </div>
      )}

      {recordingMs !== null ? (
        <div className={s.recordingBar}>
          <button type="button" className={s.toolBtn} onClick={cancelVoiceRecord} aria-label="Cancel voice recording">
            <Trash2 size={16} strokeWidth={1.8} />
          </button>
          <div className={s.waveDots}>
            <span className={s.waveBar} /><span className={s.waveBar} /><span className={s.waveBar} /><span className={s.waveBar} />
            <span style={{ marginLeft: 8, fontSize: '0.88rem', fontWeight: 600 }}>{formattedTime}</span>
          </div>
          <button type="button" className={s.sendBtn} onClick={finishVoiceRecord}>{tr('messages.send')}</button>
        </div>
      ) : (
        <div className={`${s.pill} ${vanishMode ? s.vanishPill : ''}`}>
          <button type="button" className={s.toolBtn} disabled={disabled} aria-label="Emoji and stickers" onClick={() => setPicker((p) => (p === 'emoji' ? null : 'emoji'))}>
            <Smile size={18} strokeWidth={1.85} />
          </button>
          <textarea
            className={s.textarea}
            rows={1}
            disabled={disabled}
            value={text}
            placeholder={vanishMode ? tr('messages.vanishModeOn') : tr('messages.messageInputPlaceholder')}
            aria-label={tr('messages.messageInputPlaceholder')}
            onChange={(e) => { setText(e.target.value); onTyping(); }}
            onKeyDown={handleKeyDown}
          />
          <input
            ref={fileInputRef}
            type="file"
            hidden
            multiple
            accept={ACCEPTED_TYPES}
            onChange={(e: ChangeEvent<HTMLInputElement>) => { if (e.target.files) stageFiles(e.target.files); e.target.value = ''; }}
          />
          {hasContent ? (
            <button type="button" className={s.sendBtn} disabled={disabled || uploadingPct !== null} onClick={() => void handleSubmit()}>
              {tr('messages.send')}
            </button>
          ) : (
            <>
              <button type="button" className={s.toolBtn} disabled={disabled} onClick={() => void startVoiceRecord()} aria-label="Voice message">
                <Mic size={18} strokeWidth={1.85} />
              </button>
              <button type="button" className={s.toolBtn} disabled={disabled} onClick={() => fileInputRef.current?.click()} aria-label="Attach photos or videos">
                <ImageIcon size={18} strokeWidth={1.85} />
              </button>
              <button type="button" className={s.toolBtn} disabled={disabled} onClick={() => setPicker((p) => (p === 'gif' ? null : 'gif'))} aria-label="GIF">
                <span style={{ fontSize: '0.72rem', fontWeight: 800 }}>GIF</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
