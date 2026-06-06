"use server";

import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function createMeetingAction(formData: {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  roomName: string;
}) {
  const session = await auth();
  const user = session?.user as any;

  if (user?.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  const meeting = await db.meeting.create({
    data: {
      title: formData.title,
      description: formData.description,
      startTime: new Date(formData.startTime),
      endTime: new Date(formData.endTime),
      roomName: formData.roomName,
      creatorId: user.id,
    },
  });

  return { success: true, roomName: meeting.roomName };
}
