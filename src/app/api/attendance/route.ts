import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const { meetingId, userName, userEmail } = await req.json();

    if (!meetingId) {
      return NextResponse.json({ error: "Missing meetingId" }, { status: 400 });
    }

    const attendance = await (db as any).attendance.create({
      data: {
        meetingId,
        userId: session?.user?.id || null,
        userName: userName || session?.user?.name || "Unknown",
        userEmail: userEmail || session?.user?.email || null,
        joinTime: new Date(),
      },
    });

    return NextResponse.json({ attendanceId: attendance.id });
  } catch (error) {
    console.error("Attendance Join Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { attendanceId } = await req.json();

    if (!attendanceId) {
      return NextResponse.json({ error: "Missing attendanceId" }, { status: 400 });
    }

    await (db as any).attendance.update({
      where: { id: attendanceId },
      data: {
        leaveTime: new Date(),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Attendance Leave Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const meetingId = req.nextUrl.searchParams.get("meetingId");
    if (!meetingId) {
      return NextResponse.json({ error: "Missing meetingId" }, { status: 400 });
    }

    const attendances = await (db as any).attendance.findMany({
      where: { meetingId },
      orderBy: { joinTime: "asc" },
    });

    return NextResponse.json({ attendances });
  } catch (error) {
    console.error("Attendance Fetch Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
