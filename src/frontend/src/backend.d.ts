import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type MessageContent = {
    __kind__: "voice";
    voice: Uint8Array;
} | {
    __kind__: "text";
    text: string;
} | {
    __kind__: "photo";
    photo: Uint8Array;
};
export interface Message {
    content: MessageContent;
    sender: Principal;
    timestamp: bigint;
}
export interface UserProfile {
    username: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getConversation(withUser: Principal): Promise<Array<Message>>;
    getUserByUsername(username: string): Promise<Principal | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMessage(to: Principal, content: MessageContent): Promise<void>;
}
