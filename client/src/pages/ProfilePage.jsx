import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";

const ProfilePage = () => {
  const { profile, refresh } = useContext(AuthContext);
  const [form, setForm] = useState({
    age: profile?.age || "",
    bloodGroup: profile?.bloodGroup || "",
    gender: profile?.gender || "",
    allergies: profile?.allergies?.join(", ") || "",
    chronicConditions: profile?.chronicConditions?.join(", ") || "",
    emergencyContactName: profile?.emergencyContact?.name || "",
    emergencyContactPhone: profile?.emergencyContact?.phone || "",
    emergencyContactRelation: profile?.emergencyContact?.relation || ""
  });

  useEffect(() => {
    setForm({
      age: profile?.age || "",
      bloodGroup: profile?.bloodGroup || "",
      gender: profile?.gender || "",
      allergies: profile?.allergies?.join(", ") || "",
      chronicConditions: profile?.chronicConditions?.join(", ") || "",
      emergencyContactName: profile?.emergencyContact?.name || "",
      emergencyContactPhone: profile?.emergencyContact?.phone || "",
      emergencyContactRelation: profile?.emergencyContact?.relation || ""
    });
  }, [profile]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await api.put("/hospital/patient-profile", form);
    await refresh();
  };

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Medical Profile</h2>
        <p>Keep allergies, chronic conditions, and emergency contact details current.</p>
      </div>
      <form className="stack-form" onSubmit={handleSubmit}>
        <div className="inline-fields">
          <input
            placeholder="Age"
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
          />
          <input
            placeholder="Blood group"
            value={form.bloodGroup}
            onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
          />
          <input
            placeholder="Gender"
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
          />
        </div>
        <input
          placeholder="Allergies (comma separated)"
          value={form.allergies}
          onChange={(e) => setForm({ ...form, allergies: e.target.value })}
        />
        <input
          placeholder="Chronic conditions (comma separated)"
          value={form.chronicConditions}
          onChange={(e) => setForm({ ...form, chronicConditions: e.target.value })}
        />
        <div className="inline-fields">
          <input
            placeholder="Emergency contact name"
            value={form.emergencyContactName}
            onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })}
          />
          <input
            placeholder="Emergency contact phone"
            value={form.emergencyContactPhone}
            onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })}
          />
          <input
            placeholder="Relation"
            value={form.emergencyContactRelation}
            onChange={(e) => setForm({ ...form, emergencyContactRelation: e.target.value })}
          />
        </div>
        <button type="submit">Update Profile</button>
      </form>
    </section>
  );
};

export default ProfilePage;
