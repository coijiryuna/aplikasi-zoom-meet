import { NextRequest, NextResponse } from "next/server";
import { EgressClient, EncodedFileOutput } from "livekit-server-sdk";
import { auth } from "@/auth";
import { db } from "@/lib/db";

const apiKey = process.env.LIVEKIT_API_KEY;
const apiSecret = process.env.LIVEKIT_API_SECRET;
const livekitUrl = process.env.LIVEKIT_URL;

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { roomName, action, meetingId } = await req.json();

    if (!meetingId) {
      return NextResponse.json({ error: "Missing meetingId" }, { status: 400 });
    }

    if (!apiKey || !apiSecret || !livekitUrl) {
      return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
    }

    const egressClient = new EgressClient(livekitUrl, apiKey, apiSecret);

    if (action === "start") {
      const output = new EncodedFileOutput({
        filepath: `recordings/${roomName}-${Date.now()}.mp4`,
      });

      try {
        const info = await egressClient.startRoomCompositeEgress(roomName, {
          file: output,
        });

        await (db.meeting as any).update({
          where: { id: meetingId },
          data: { isRecording: true },
        });

        return NextResponse.json({ success: true, egressId: info.egressId });
      } catch (err: any) {
        console.error("Egress error:", err);
        return NextResponse.json({ error: "Failed to start recording. Ensure LiveKit Egress service is running." }, { status: 500 });
      }
    } else if (action === "stop") {
      const activeEgresses = await egressClient.listEgress({ roomName });
      const egress = activeEgresses.find(e => e.roomName === roomName);

      if (egress) {
        await egressClient.stopEgress(egress.egressId);
      }

      await (db.meeting as any).update({
        where: { id: meetingId },
        data: { isRecording: false },
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Recording API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
