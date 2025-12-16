import { Schema, model, models, Types } from "mongoose";

/**
 * Booking interface
 * Do NOT extend Document (Mongoose v7+ best practice)
 */
export interface IBooking {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Booking Schema
 */
const BookingSchema = new Schema<IBooking>(
  {
    /**
     * Reference to Event
     * Index added for fast lookups
     */
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event ID is required"],
      index: true,
    },

    /**
     * User email making the booking
     */
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
      index: true,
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
 *
 * IMPORTANT:
 * - No `next` callback (Mongoose v7+)
 * - Minimal logic to avoid DB round-trips
 *
 * Event existence should be validated at the SERVICE layer,
 * not inside the model (prevents race conditions).
 */
BookingSchema.pre("save", function () {
  if (!Types.ObjectId.isValid(this.eventId)) {
    throw new Error("Invalid Event ID");
  }
});

/* -------------------------------------------------------------------------- */
/*                                   Indexes                                  */
/* -------------------------------------------------------------------------- */

/**
 * Prevent duplicate bookings:
 * One email can only book an event once
 */
BookingSchema.index(
  { eventId: 1, email: 1 },
  { unique: true, name: "uniq_event_email" }
);

/**
 * Sorting bookings per event by latest
 */
BookingSchema.index({ eventId: 1, createdAt: -1 });

/* -------------------------------------------------------------------------- */
/*                                   Model                                    */
/* -------------------------------------------------------------------------- */

const Booking = models.Booking || model<IBooking>("Booking", BookingSchema);

export default Booking;
