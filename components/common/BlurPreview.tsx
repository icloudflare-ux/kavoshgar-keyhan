import type { ReactNode } from 'react';
// Compatibility component: paid content locks have been retired.
export default function BlurPreview({children}:{isLocked:boolean;children:ReactNode}){return <>{children}</>;}
