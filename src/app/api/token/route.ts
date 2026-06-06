import { NextRequest, NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const room = req.nextUrl.searchParams.get("room");
    const username = req.nextUrl.searchParams.get("username");

    if (!room || !username) {
      return NextResponse.json(
        { error: 'Missing "room" or "username" query parameter' },
        { status: 400 }
      );
    }

    const session = await auth();
    const user = session?.user as any;

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const wsUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;

    if (!apiKey || !apiSecret || !wsUrl) {
      return NextResponse.json(
        { error: "Server misconfigured (missing LiveKit credentials)" },
        { status: 500 }
      );
    }

    // Check if user is creator or admin
    let isModerator = false;
    if (user) {
      if (user.role === "ADMIN") {
        isModerator = true;
      } else {
        const meeting = await db.meeting.findFirst({
          where: { roomName: room, creatorId: user.id }
        });
        if (meeting) isModerator = true;
      }
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity: username,
    });

    at.addGrant({
      roomJoin: true,
      room: room,
      canPublish: true,
      canSubscribe: true,
      roomAdmin: isModerator, // Grant admin rights if moderator
    });

    const meeting = await db.meeting.findFirst({
      where: { roomName: room }
    });

    const token = await at.toJwt();
    return NextResponse.json({ 
      token, 
      isModerator, 
      meetingId: meeting?.id || null 
    });
  } catch (error: any) {
    console.error("Token API Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
