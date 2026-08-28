import type { NextRequest } from "next/server";
import { currentUser } from "@/lib/auth/backend";
import { authenticated, finalize } from "@/lib/auth/authenticated";
import { json } from "@/lib/auth/responses";

export const runtime = "nodejs";
export async function GET(request:NextRequest) { const result=await authenticated(request,"current-user",currentUser); if(!result.ok) return result.response; return finalize(json({authenticated:true,user:result.data}),result); }
