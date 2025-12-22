import { Event } from "@/database";
import { v2 as cloudinary } from "cloudinary";
import connectDB from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";

/**
 * Handle POST requests to create a new event with image upload and persist it to the database.
 *
 * Validates and parses multipart form data, requires an `image` file, parses `tags` and `agenda`
 * fields as JSON, uploads the image to Cloudinary, attaches the uploaded image URL to the event
 * payload, and creates an Event document.
 *
 * @returns A JSON response:
 * - On success: a message "Event Created Successfully" and the created `event`.
 * - On client validation errors: a JSON message explaining the issue (e.g., "Invalid JSON data format" or "Image file is required") with a 400 status.
 * - On server errors: a message "Event Creation Failed" and an `error` string with a 500 status.
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const formData = await req.formData();

    let event;

    try {
      event = Object.fromEntries(formData.entries());
    } catch (error) {
      return NextResponse.json(
        { message: "Invalid JSON data format" },
        { status: 400 }
      );
    }

    const file = formData.get("image") as File;
    if (!file) {
      return NextResponse.json(
        { message: "Image file is required" },
        { status: 400 }
      );
    }

    let tags = JSON.parse(formData.get("tags") as string);
    let agenda = JSON.parse(formData.get("agenda") as string);

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadResult = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { resource_type: "image", folder: "dev-events" },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        )
        .end(buffer);
    });

    event.image = (uploadResult as { secure_url: string }).secure_url;

    const createdEvent = await Event.create({ ...event, tags, agenda });

    return NextResponse.json(
      {
        message: "Event Created Successfully",
        event: createdEvent,
      },
      { status: 201 }
    );
  } catch (e) {
    console.error("Error handling POST request:", e);
    return NextResponse.json(
      {
        message: "Event Creation Failed",
        error: e instanceof Error ? e.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * Retrieve all events from the database, sorted by creation time descending.
 *
 * @returns On success, an object with `message: "Events fetched successfully"` and an `events` array (HTTP 200). If no events exist, an object with `message: "No event found"` (HTTP 404). On failure, an object with `message: "Failed to fetch events"` and an `error` string describing the failure (HTTP 500).
 */
export async function GET() {
  try {
    await connectDB();
    const events = await Event.find().sort({ createdAt: -1 });

    if (!events)
      return NextResponse.json({ message: "No event found" }, { status: 404 });

    return NextResponse.json(
      { message: "Events fetched successfully", events },
      { status: 200 }
    );
  } catch (e) {
    console.error("Error handling GET request:", e);
    return NextResponse.json(
      {
        message: "Failed to fetch events",
        error: e instanceof Error ? e.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}