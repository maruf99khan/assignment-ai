import mongoose from "mongoose";

export const EVENT_CATEGORIES = [
  "Music",
  "Conference",
  "Workshop",
  "Tech",
  "Food & Drink",
  "Sports & Fitness",
  "Art & Culture",
  "Community",
  "Networking",
  "Entertainment",
];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: EVENT_CATEGORIES,
        message: "Invalid category",
      },
    },
    venue: {
      type: String,
      required: [true, "Venue is required"],
      trim: true,
      maxlength: [120, "Venue name cannot exceed 120 characters"],
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
      maxlength: [80, "City name cannot exceed 80 characters"],
    },
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },
    time: {
      type: String,
      trim: true,
      maxlength: [30, "Time string is too long"],
    },
    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: [1, "Capacity must be at least 1"],
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ["published", "draft", "cancelled"],
        message: "Invalid event status",
      },
      default: "published",
    },
    highlights: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ title: "text", description: "text", city: "text", venue: "text" });
eventSchema.index({ category: 1, date: 1 });

const Event = mongoose.model("Event", eventSchema);

export default Event;
