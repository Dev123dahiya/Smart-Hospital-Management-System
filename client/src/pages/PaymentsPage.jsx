import { useContext, useEffect, useState } from "react";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";

const PaymentsPage = () => {
  const { user } = useContext(AuthContext);
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState({ amount: "", method: "upi" });

  const fetchPayments = async () => {
    const { data } = await api.get("/hospital/payments");
    setPayments(data);
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await api.post("/hospital/payments", { ...form, amount: Number(form.amount) });
    setForm({ amount: "", method: "upi" });
    fetchPayments();
  };

  return (
    <section className="two-column">
      {user?.role === "patient" ? (
        <article className="panel">
          <div className="panel-header">
            <h2>Payment Integration Demo</h2>
            <p>This flow stores payment records and can be swapped with Stripe or Razorpay checkout.</p>
          </div>
          <form className="stack-form" onSubmit={handleSubmit}>
            <input
              type="number"
              placeholder="Bill amount"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
            <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="cash">Cash</option>
            </select>
            <button type="submit">Pay Bill</button>
          </form>
        </article>
      ) : (
        <article className="panel">
          <div className="panel-header">
            <h2>Finance Overview</h2>
            <p>Admins and doctors can review recorded settlements from the billing ledger.</p>
          </div>
        </article>
      )}

      <article className="panel">
        <div className="panel-header">
          <h2>Billing History</h2>
          <p>Track transaction references and settlement status.</p>
        </div>
        <div className="card-list">
          {payments.map((payment) => (
            <div className="list-card" key={payment._id}>
              <div>
                <strong>Rs. {payment.amount}</strong>
                <p>
                  {payment.method.toUpperCase()} | {payment.status.toUpperCase()}
                </p>
                <p>{payment.transactionId}</p>
              </div>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
};

export default PaymentsPage;
