import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Minimum booking quantity is 1"],
      max: [10, "Maximum booking quantity is 10"],
    },
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price cannot be negative"],
    },
    status: {
      type: String,
      enum: {
        values: ["confirmed", "cancelled"],
        message: "Invalid booking status",
      },
      default: "confirmed",
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ event: 1, user: 1, status: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
