import { Schema, model, models } from "mongoose";

/**
 * TypeScript interface representing the Event document shape
 * (No direct Document extension — recommended for Mongoose v7+)
 */
export interface IEvent {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;

  /**
   * Single source of truth for event date & time.
   * Enables sorting, filtering, and timezone-safe operations.
   */
  startAt: Date;

  mode: "online" | "offline" | "hybrid";
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];

  createdAt: Date;
  updatedAt: Date;
}

/**
 * Event Schema Definition
 */
const EventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    /**
     * Slug is generated automatically from title
     * Used for SEO-friendly URLs
     */
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },

    overview: {
      type: String,
      required: [true, "Overview is required"],
      trim: true,
      maxlength: [500, "Overview cannot exceed 500 characters"],
    },

    image: {
      type: String,
      required: [true, "Image URL is required"],
      trim: true,
    },

    venue: {
      type: String,
      required: [true, "Venue is required"],
      trim: true,
    },

    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },

    /**
     * Combined date & time of the event
     * Store as Date — NEVER as string
     */
    startAt: {
      type: Date,
      required: [true, "Event date and time are required"],
      index: true,
    },

    mode: {
      type: String,
      required: true,
      enum: {
        values: ["online", "offline", "hybrid"],
        message: "Mode must be online, offline, or hybrid",
      },
    },

    audience: {
      type: String,
      required: true,
      trim: true,
    },

    agenda: {
      type: [String],
      required: true,
      validate: {
        validator: (items: string[]) =>
          Array.isArray(items) &&
          items.length > 0 &&
          items.every((item) => item.trim().length > 0),
        message: "Agenda must contain at least one valid item",
      },
    },

    organizer: {
      type: String,
      required: true,
      trim: true,
    },

    tags: {
      type: [String],
      required: true,
      index: true,
      validate: {
        validator: (items: string[]) =>
          Array.isArray(items) &&
          items.length > 0 &&
          items.every((item) => item.trim().length > 0),
        message: "Tags must contain at least one valid tag",
      },
    },
  },
  {
    timestamps: true,
  }
);

/* -------------------------------------------------------------------------- */
/*                               Schema Hooks                                 */
/* -------------------------------------------------------------------------- */

/**
 * Pre-save hook
 * - Generates slug when title changes
 * - Normalizes date values
 *
 * IMPORTANT:
 * Use normal function syntax so `this` refers to the document
 */
EventSchema.pre("save", function () {
  // Generate slug only when necessary
  if (this.isNew || this.isModified("title")) {
    this.slug = generateUniqueSlug(this.title);
  }

  // Ensure startAt is a valid Date
  if (this.isModified("startAt")) {
    this.startAt = normalizeDate(this.startAt);
  }
});

/* -------------------------------------------------------------------------- */
/*                               Helper Functions                              */
/* -------------------------------------------------------------------------- */

/**
 * Converts a title into a URL-safe slug
 */
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Ensures slug uniqueness by appending a short suffix
 * Prevents duplicate key errors in production
 */
function generateUniqueSlug(title: string): string {
  const base = generateSlug(title);
  const suffix = Date.now().toString(36);
  return `${base}-${suffix}`;
}

/**
 * Validates and normalizes Date input
 */
function normalizeDate(value: Date | string): Date {
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    throw new Error("Invalid date provided");
  }
  return date;
}

/* -------------------------------------------------------------------------- */
/*                                   Indexes                                  */
/* -------------------------------------------------------------------------- */

/**
 * Compound index for filtering & sorting
 */
EventSchema.index({ startAt: 1, mode: 1 });

/**
 * Text search index
 */
EventSchema.index({
  title: "text",
  description: "text",
  overview: "text",
});

/* -------------------------------------------------------------------------- */
/*                                   Model                                    */
/* -------------------------------------------------------------------------- */

const Event = models.Event || model<IEvent>("Event", EventSchema);

export default Event;
