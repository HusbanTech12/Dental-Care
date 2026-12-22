"use client";

import { FormEvent, useEffect, useState } from "react";
import { whatsappUrl } from "@/lib/clinic";

export type BookingFormValues = {
  name: string;
  email: string;
  phone: string;
  service: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
};

export type BookingFormProps = {
  onSubmit?: (values: BookingFormValues) => Promise<void> | void;
};

type FormErrors = Partial<Record<keyof BookingFormValues, string>>;

const SERVICES = [
  "Cleaning",
  "Whitening",
  "Restoration",
  "Consultation",
  "Other",
] as const;

const INITIAL_VALUES: BookingFormValues = {
  name: "",
  email: "",
  phone: "",
  service: "",
  preferredDate: "",
  preferredTime: "",
  message: "",
};

function todayIsoDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
}

function maxIsoDate() {
  const now = new Date();
  now.setDate(now.getDate() + 60);
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
}

function validate(
  values: BookingFormValues,
  minDate: string,
  maxDate: string,
): FormErrors {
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
  if (!values.service) {
    errors.service = "Please choose a preferred service.";
  }
  if (!values.preferredDate) {
    errors.preferredDate = "Please choose a preferred date.";
  } else if (values.preferredDate < minDate) {
    errors.preferredDate = "Preferred date cannot be in the past.";
  } else if (values.preferredDate > maxDate) {
    errors.preferredDate = "Please choose a date within the next 60 days.";
  }
  if (!values.preferredTime) {
    errors.preferredTime = "Please choose a preferred time.";
  } else if (values.preferredTime < "09:00" || values.preferredTime > "18:00") {
    errors.preferredTime = "Please choose a time between 9:00 AM and 6:00 PM.";
  }
  if (values.message.length > 300) {
    errors.message = "Please keep your message under 300 characters.";
  }

  return errors;
}

function buildWhatsAppMessage(values: BookingFormValues) {
  return [
    "Hello Dental Care, I would like to book an appointment.",
    `Name: ${values.name}`,
    `Phone: ${values.phone}`,
    `Email: ${values.email}`,
    `Service: ${values.service}`,
    `Date: ${values.preferredDate}`,
    `Time: ${values.preferredTime}`,
    values.message ? `Message: ${values.message}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export default function BookingForm({ onSubmit }: BookingFormProps) {
  const [minDate, setMinDate] = useState("");
  const [maxDate, setMaxDate] = useState("");
  const [values, setValues] = useState<BookingFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof BookingFormValues, boolean>>
  >({});
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [whatsappHref, setWhatsappHref] = useState("");

  useEffect(() => {
    setMinDate(todayIsoDate());
    setMaxDate(maxIsoDate());
  }, []);

  const updateField = (field: keyof BookingFormValues, value: string) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    setTouched((current) => ({ ...current, [field]: true }));
    const nextErrors = validate(
      nextValues,
      minDate || todayIsoDate(),
      maxDate || maxIsoDate(),
    );
    setErrors((current) => ({ ...current, [field]: nextErrors[field] }));
    if (status !== "idle") {
      setStatus("idle");
      setMessage("");
    }
  };

  const handleBlur = (field: keyof BookingFormValues) => {
    setTouched((current) => ({ ...current, [field]: true }));
    const nextErrors = validate(
      values,
      minDate || todayIsoDate(),
      maxDate || maxIsoDate(),
    );
    setErrors((current) => ({ ...current, [field]: nextErrors[field] }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(
      values,
      minDate || todayIsoDate(),
      maxDate || maxIsoDate(),
    );
    setTouched({
      name: true,
      email: true,
      phone: true,
      service: true,
      preferredDate: true,
      preferredTime: true,
      message: true,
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
        const response = await fetch("/api/appointments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        if (!response.ok) {
          throw new Error("Request failed");
        }
      }

      setWhatsappHref(whatsappUrl(buildWhatsAppMessage(values)));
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

  const fieldClass =
    "w-full rounded-xl border border-[#e0d8cc] bg-white px-3 py-2.5 text-slate-900 outline-none ring-[#0f9bb0] focus:ring-2";

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-[640px] space-y-4 rounded-[1.6rem] border border-[#e6dfd4] bg-white p-6 shadow-sm sm:p-8"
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
          className={fieldClass}
        />
        {touched.name && errors.name && (
          <p className="mt-1 text-sm text-rose-600">{errors.name}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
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
            className={fieldClass}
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
            className={fieldClass}
          />
          {touched.phone && errors.phone && (
            <p className="mt-1 text-sm text-rose-600">{errors.phone}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="service" className="mb-1.5 block text-sm font-medium text-slate-700">
          Preferred Service
        </label>
        <select
          id="service"
          name="service"
          value={values.service}
          onChange={(event) => updateField("service", event.target.value)}
          onBlur={() => handleBlur("service")}
          className={fieldClass}
        >
          <option value="">Select a service</option>
          {SERVICES.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
        {touched.service && errors.service && (
          <p className="mt-1 text-sm text-rose-600">{errors.service}</p>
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
            max={maxDate}
            value={values.preferredDate}
            onChange={(event) => updateField("preferredDate", event.target.value)}
            onBlur={() => handleBlur("preferredDate")}
            className={fieldClass}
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
            className={fieldClass}
          />
          {touched.preferredTime && errors.preferredTime && (
            <p className="mt-1 text-sm text-rose-600">{errors.preferredTime}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-slate-700">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          maxLength={300}
          value={values.message}
          onChange={(event) => updateField("message", event.target.value)}
          onBlur={() => handleBlur("message")}
          className={fieldClass}
        />
        <p className="mt-1 text-xs text-slate-500">{values.message.length}/300</p>
        {touched.message && errors.message && (
          <p className="mt-1 text-sm text-rose-600">{errors.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={status === "submitting"}
        className="w-full rounded-full bg-[#0f9bb0] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0d8799] disabled:cursor-not-allowed disabled:opacity-70"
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

      {status === "success" && whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-full items-center justify-center rounded-full border border-[#128C7E]/30 px-5 py-3 text-sm font-semibold text-[#0f7a6e] transition hover:bg-[#128C7E]/10"
        >
          Send the same request on WhatsApp
        </a>
      )}
    </form>
  );
}

export { BookingForm };
