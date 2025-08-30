import { useForm } from "react-hook-form";
import { useState } from "react";

export default function AddSchool() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();
  const [serverMsg, setServerMsg] = useState("");

  async function onSubmit(values) {
    setServerMsg("");
    const fd = new FormData();
    for (const [k, v] of Object.entries(values)) {
      if (k === "image") {
        if (v && v[0]) fd.append("image", v[0]);
      } else {
        fd.append(k, v);
      }
    }

    const res = await fetch("/api/schools", { method: "POST", body: fd });
    const data = await res.json();
    if (data.ok) {
      setServerMsg("✅ School added successfully!");
      reset();
    } else {
      setServerMsg(`❌ ${data.message || "Something went wrong"}`);
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "20px auto", padding: 16 }}>
      <h1 style={{ fontSize: 28, marginBottom: 12 }}>Add School</h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        encType="multipart/form-data"
        style={formStyle}
      >
        <Field label="Name" error={errors.name}>
          <input
            {...register("name", {
              required: "Name is required",
              minLength: { value: 2, message: "Min 2 chars" },
            })}
            type="text"
            placeholder="ABC Public School"
            style={inputStyle}
          />
        </Field>

        <Field label="Address" error={errors.address}>
          <input
            {...register("address", { required: "Address is required" })}
            type="text"
            placeholder="123 MG Road"
            style={inputStyle}
          />
        </Field>

        <Field label="City" error={errors.city}>
          <input
            {...register("city", { required: "City is required" })}
            type="text"
            placeholder="Kolkata"
            style={inputStyle}
          />
        </Field>

        <Field label="State" error={errors.state}>
          <input
            {...register("state", { required: "State is required" })}
            type="text"
            placeholder="West Bengal"
            style={inputStyle}
          />
        </Field>

        <Field label="Contact" error={errors.contact}>
          <input
            {...register("contact", {
              required: "Contact is required",
              pattern: { value: /^\d{7,15}$/, message: "Digits only (7–15)" },
            })}
            type="tel"
            placeholder="9876543210"
            style={inputStyle}
          />
        </Field>

        <Field label="Email" error={errors.email_id}>
          <input
            {...register("email_id", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Invalid email",
              },
            })}
            type="email"
            placeholder="info@school.edu"
            style={inputStyle}
          />
        </Field>

        <Field label="Image" error={errors.image}>
          <input
            {...register("image", { required: "Image is required" })}
            type="file"
            accept="image/*"
            style={inputStyle}
          />
        </Field>

        <button disabled={isSubmitting} type="submit" style={buttonStyle}>
          {isSubmitting ? "Saving..." : "Save"}
        </button>
      </form>

      {serverMsg && <p style={{ marginTop: 12 }}>{serverMsg}</p>}

      <p style={{ marginTop: 24 }}>
        View all schools →{" "}
        <a href="/showSchools" style={{ color: "#2563eb" }}>
          Show Schools
        </a>
      </p>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <div style={{ marginBottom: 6, fontWeight: 600 }}>{label}</div>
      {children}
      {error && (
        <div style={{ color: "#dc2626", marginTop: 6, fontSize: 14 }}>
          {error.message}
        </div>
      )}
    </label>
  );
}

const formStyle = { display: "grid", gridTemplateColumns: "1fr", gap: 12 };
const inputStyle = {
  width: "100%",
  padding: 10,
  border: "1px solid #d1d5db",
  borderRadius: 8,
};
const buttonStyle = {
  marginTop: 8,
  padding: "10px 16px",
  borderRadius: 8,
  border: "none",
  background: "black",
  color: "white",
  cursor: "pointer",
};
