"use client";

import { ExternalLink, FileText, PhoneCall, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

const IMAGE_MARKDOWN = /^!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)$/i;
const CALL_INVITE = /^\[VIDEO_CALL_INVITE\]:(https:\/\/meet\.jit\.si\/[^\s]+)$/i;
const FILE_MARKDOWN = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/i;

export function getImageAttachment(content: string) {
  return content.match(IMAGE_MARKDOWN)?.[1] ?? null;
}

export function getVideoInvite(content: string) {
  return content.match(CALL_INVITE)?.[1] ?? null;
}

export function RichMessageContent({ content, onImageClick, onJoinCall }: { content: string; onImageClick: (url: string) => void; onJoinCall: (url: string) => void }) {
  const imageUrl = getImageAttachment(content);
  if (imageUrl) return <button type="button" className="block" onClick={() => onImageClick(imageUrl)}><img src={imageUrl} alt="Chat attachment" className="max-h-72 max-w-sm rounded-xl object-contain bg-slate-200 animate-in fade-in duration-200" /></button>;
  const callUrl = getVideoInvite(content);
  if (callUrl) return <div className="min-w-60 rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-3 text-slate-900"><div className="flex items-center gap-2 text-blue-700"><span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /><span className="text-[11px] font-bold uppercase tracking-wide">Active Video &amp; Voice Room</span></div><div className="mt-2 flex items-center gap-2"><Video size={20} className="text-[#0B3F8C]" /><p className="font-semibold text-sm">Cortex meeting invite</p></div><div className="mt-3 flex gap-2"><Button size="sm" className="bg-[#0B3F8C] hover:bg-[#082B63]" onClick={() => onJoinCall(callUrl)}><PhoneCall size={14} className="mr-1" />Join Meeting</Button><Button size="sm" variant="outline" onClick={() => window.open(callUrl, "_blank", "noopener,noreferrer")}><ExternalLink size={14} className="mr-1" />Open</Button></div></div>;
  const file = content.match(FILE_MARKDOWN);
  if (file) return <a href={file[2]} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 p-2.5 text-slate-800 hover:bg-slate-50"><FileText size={20} className="text-blue-600" /><span className="max-w-52 truncate font-medium">{file[1]}</span><ExternalLink size={14} className="text-slate-400" /></a>;
  return <p className="whitespace-pre-wrap break-words">{content}</p>;
}
