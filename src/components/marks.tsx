import Link from "next/link";
import { store } from "@/lib/store";

export function Lotus({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 66 54" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M33 43C16 32 26 17 33 9c7 8 17 23 0 34Z" />
      <path d="M33 43C20 43 12 33 11 14c8 3 11 7 13 10m9 19C14 46 7 38 2 25c4 .3 8 1.1 11 3M33 43c13 0 21-10 22-29-8 3-11 7-13 10m-9 19c19 3 26-5 31-18-4 .3-8 1.1-11 3" />
      <path d="M10 45c7 4 15 5 23 0 8 5 16 4 23 0M18 21c-1.8-4.7-1-9-.7-11.6 4 1.4 7.5 4.1 9.8 7.3m20.9 4.3c1.8-4.7 1-9 .7-11.6-4 1.4-7.5 4.1-9.8 7.3" strokeWidth="1.4" />
      <path fill="currentColor" stroke="none" d="M33 19c4 6 6 12 0 19-6-7-4-13 0-19ZM33 .2l2.2 4L33 7.8l-2.2-3.6zM28 50q5-3 10 0l-5 3Z" />
      <g fill="currentColor" stroke="none"><circle cx="23" cy="6.5" r="1.3"/><circle cx="43" cy="6.5" r="1.3"/><circle cx="6" cy="20" r="1.25"/><circle cx="60" cy="20" r="1.25"/></g>
    </svg>
  );
}

export function Brand() {
  return <Link aria-label="Radha Store home" className="brand" href="/"><Lotus /><span>{store.name}</span></Link>;
}

export function WhatsAppIcon({ size = 23 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.37c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.76.97-.94 1.17-.17.2-.34.22-.64.07a8.12 8.12 0 0 1-2.38-1.47 8.9 8.9 0 0 1-1.64-2.05c-.18-.3-.02-.46.13-.6.13-.14.29-.35.44-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.66-1.62-.91-2.22-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49 0 1.46 1.07 2.88 1.22 3.08.15.2 2.09 3.19 5.06 4.47.71.31 1.26.49 1.69.62.71.23 1.36.19 1.86.12.57-.09 1.76-.72 2-1.42.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35Z" />
      <path fillRule="evenodd" d="M12.04 1a10.94 10.94 0 0 0-9.46 16.46L1 23.1l5.79-1.51A10.96 10.96 0 1 0 12.04 1Zm0 1.96a9.01 9.01 0 1 1-.01 18.02c-1.6 0-3.17-.42-4.55-1.23l-.32-.18-3.44.9.92-3.36-.21-.34a9 9 0 0 1 7.61-13.81Z"/>
    </svg>
  );
}

export function Flourish() {
  return <span className="flourish" aria-hidden="true"><i /><b /><i /></span>;
}
