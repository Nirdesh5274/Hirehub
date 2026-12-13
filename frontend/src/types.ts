export type Role='admin'|'recruiter'|'candidate';
export interface AuthUser{id:string;name:string;email:string;role:Role;headline?:string;phone?:string;location?:string;skills?:string[]};
export interface ProfileDraft{ name:string;headline:string;phone:string;location:string;skills:string[] }
export interface Job{_id:string;title:string;company:string;location:string;jobType:string;salary:number;skills:string[];description:string;status:string;recruiter?:{name:string};createdAt:string};
export interface Application{_id:string;candidate:{_id:string;name:string;email:string;headline?:string;location?:string;phone?:string;skills?:string[]};job:Job;stage:string;resumeUrl:string;resumeName:string;reviewNote?:string;rating?:number|null;interview?:{date:string;time:string;meetingLink:string};createdAt:string};
export interface JobOffer{status:'Pending'|'Accepted'|'Declined';amount:number;currency:'INR'|'USD'|'EUR'|'GBP';expiresAt:string;message:string;offeredAt:string;respondedAt?:string};
export interface OfferDraft{amount:number;currency:JobOffer['currency'];expiresAt:string;message:string}
export interface Application{_id:string;candidate:{_id:string;name:string;email:string;headline?:string;location?:string;phone?:string;skills?:string[]};job:Job;stage:string;resumeUrl:string;resumeName:string;offer?:JobOffer;reviewNote?:string;rating?:number|null;interview?:{date:string;time:string;meetingLink:string};createdAt:string};
