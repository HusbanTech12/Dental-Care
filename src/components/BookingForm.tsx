"use client";

import { FormEvent, useEffect, useState } from "react";

export type BookingFormValues = {
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
};

export type BookingFormProps = {
  onSubmit?: (values: BookingFormValues) => Promise<void> | void;
};

type FormErrors = Partial<Record<keyof BookingFormValues, string>>;

const INITIAL_VALUES: BookingFormValues = {
  name: "",
  email: "",
  phone: "",
  preferredDate: "",
  preferredTime: "",
};

function todayIsoDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
}

function validate(values: BookingFormValues, minDate: string): FormErrors {
  const errors: FormErrors = {};
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneDigits = values.phone.replace(/\D/g, "");

  if (values.name.trim().length < 2) {
    errors.name = "Please enter your full name.";
  }

  if (!emailPattern.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (phoneDigits.length !== 10) {
    errors.phone = "Please enter a 10-digit phone number.";
  }

  if (!values.preferredDate) {
    errors.preferredDate = "Please choose a preferred date.";
  } else if (values.preferredDate < minDate) {
    errors.preferredDate = "Preferred date cannot be in the past.";
  }

  if (!values.preferredTime) {
    errors.preferredTime = "Please choose a preferred time.";
  } else if (values.preferredTime < "09:00" || values.preferredTime > "18:00") {
    errors.preferredTime = "Please choose a time between 9:00 AM and 6:00 PM.";
  }

  return errors;
}

export default function BookingForm({ onSubmit }: BookingFormProps) {
  const [minDate, setMinDate] = useState("");
  const [values, setValues] = useState<BookingFormValues>(INITIAL_VALUES);

  useEffect(() => {
    setMinDate(todayIsoDate());
  }, []);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof BookingFormValues, boolean>>>(
    {},
  );
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  const updateField = (field: keyof BookingFormValues, value: string) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    setTouched((current) => ({ ...current, [field]: true }));
    const nextErrors = validate(nextValues, minDate || todayIsoDate());
    setErrors((current) => ({ ...current, [field]: nextErrors[field] }));
    if (status !== "idle") {
      setStatus("idle");
      setMessage("");
    }
  };

  const handleBlur = (field: keyof BookingFormValues) => {
    setTouched((current) => ({ ...current, [field]: true }));
    const nextErrors = validate(values, minDate || todayIsoDate());
    setErrors((current) => ({ ...current, [field]: nextErrors[field] }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(values, minDate || todayIsoDate());
    setTouched({
      name: true,
      email: true,
      phone: true,
      preferredDate: true,
      preferredTime: true,
    });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      setMessage("Please fix the highlighted fields and try again.");
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      if (onSubmit) {
        await onSubmit(values);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 600));
      }

      setStatus("success");
      setMessage("Thank you! We'll contact you soon.");
      setValues(INITIAL_VALUES);
      setErrors({});
      setTouched({});
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again in a moment.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-[600px] space-y-4 rounded-2xl bg-[#f0f9ff] p-6 shadow-sm sm:p-8"
      noValidate
    >
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
          Full Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(event) => updateField("name", event.target.value)}
          onBlur={() => handleBlur("name")}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none ring-[#06b6d4] focus:ring-2"
        />
        {touched.name && errors.name && (
          <p className="mt-1 text-sm text-rose-600">{errors.name}</p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(event) => updateField("email", event.target.value)}
          onBlur={() => handleBlur("email")}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none ring-[#06b6d4] focus:ring-2"
        />
        {touched.email && errors.email && (
          <p className="mt-1 text-sm text-rose-600">{errors.email}</p>
        )}
      </div>

      <div>
        <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-slate-700">
          Phone
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={(event) => updateField("phone", event.target.value)}
          onBlur={() => handleBlur("phone")}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none ring-[#06b6d4] focus:ring-2"
        />
        {touched.phone && errors.phone && (
          <p className="mt-1 text-sm text-rose-600">{errors.phone}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="preferredDate"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Preferred Date
          </label>
          <input
            id="preferredDate"
            name="preferredDate"
            type="date"
            min={minDate}
            value={values.preferredDate}
            onChange={(event) => updateField("preferredDate", event.target.value)}
            onBlur={() => handleBlur("preferredDate")}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none ring-[#06b6d4] focus:ring-2"
          />
          {touched.preferredDate && errors.preferredDate && (
            <p className="mt-1 text-sm text-rose-600">{errors.preferredDate}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="preferredTime"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Preferred Time
          </label>
          <input
            id="preferredTime"
            name="preferredTime"
            type="time"
            min="09:00"
            max="18:00"
            value={values.preferredTime}
            onChange={(event) => updateField("preferredTime", event.target.value)}
            onBlur={() => handleBlur("preferredTime")}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none ring-[#06b6d4] focus:ring-2"
          />
          {touched.preferredTime && errors.preferredTime && (
            <p className="mt-1 text-sm text-rose-600">{errors.preferredTime}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={status === "submitting"}
        className="w-full rounded-full bg-[#06b6d4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "submitting" ? "Sending..." : "Book Appointment"}
      </button>

      {message && (
        <p
          className={`text-sm ${status === "success" ? "text-emerald-700" : "text-rose-600"}`}
          role="status"
        >
          {message}
        </p>
      )}
    </form>
  );
}

export { BookingForm };
