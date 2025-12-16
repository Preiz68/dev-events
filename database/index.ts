/**
 * Central export for all database models
 * Import models from here — never directly from individual files
 */

export { default as Event } from "./event.model";
export { default as Booking } from "./booking.model";

/**
 * Export model types (optional but recommended)
 */
export type { IEvent } from "./event.model";
export type { IBooking } from "./booking.model";
