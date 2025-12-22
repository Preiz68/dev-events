"use server";

import Event from "@/database/event.model";
import connectDB from "../mongodb";

export const getSimilarEventBySlug = async (slug: string) => {
  try {
    await connectDB();

    const event = await Event.findOne({ slug }).lean();
    if (!event || !event.tags?.length) return [];

    return Event.find(
      {
        _id: { $ne: event._id },
        tags: { $in: event.tags },
      },
      {
        _id: 0,
        title: 1,
        slug: 1,
        description: 1,
        image: 1,
        date: 1,
        time: 1,
        location: 1,
        mode: 1,
        tags: 1,
      }
    )
      .limit(3)
      .lean();
  } catch (error) {
    console.error("getSimilarEventBySlug error:", error);
    return [];
  }
};
