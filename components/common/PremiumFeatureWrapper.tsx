import type { ReactNode } from 'react';
// Compatibility component: access no longer depends on subscription.
export default function PremiumFeatureWrapper({children}:{children:ReactNode;title:string;icon:string}){return <>{children}</>;}
