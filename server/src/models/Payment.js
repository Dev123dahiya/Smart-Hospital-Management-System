import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    amount: { type: Number, required: true },
    method: {
      type: String,
      enum: ["card", "upi", "cash"],
      default: "card"
    },
    status: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending"
    },
    transactionId: String
  },
  { timestamps: true }
);

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
